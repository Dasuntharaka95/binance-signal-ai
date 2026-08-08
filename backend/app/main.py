import asyncio
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any, Optional

from app.binance_client import BinanceClient
from app.indicator_engine import IndicatorEngine
from app.signal_generator import SignalGenerator
from app.trader import paper_wallet

app = FastAPI(
    title="Binance Price Analyzer & Signal Assistant",
    description="Real-time Binance cryptocurrency technical analyzer, signal generator, and order execution API.",
    version="1.0.0"
)

# Enable CORS for frontend web application
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

TOP_SYMBOLS = [
    "BTCUSDT", "ETHUSDT", "SOLUSDT", "BNBUSDT", "XRPUSDT",
    "ADAUSDT", "DOGEUSDT", "AVAXUSDT", "NEARUSDT", "LINKUSDT",
    "DOTUSDT", "LTCUSDT", "UNIUSDT", "SHIBUSDT"
]

# Request Models
class AccountVerifyRequest(BaseModel):
    apiKey: str
    apiSecret: str

class PaperTradeRequest(BaseModel):
    symbol: str
    side: str
    price: float
    usdtAmount: float

class RealTradeRequest(BaseModel):
    apiKey: str
    apiSecret: str
    symbol: str
    side: str
    orderType: str = "MARKET"
    quantity: float
    price: Optional[float] = None

@app.get("/")
def read_root():
    return {
        "status": "online",
        "service": "Binance Price Analyzer & Signal Assistant API",
        "version": "1.0.0"
    }

@app.get("/api/market/ticker")
def get_tickers():
    """Fetch 24h ticker info for top Binance crypto trading pairs."""
    data = BinanceClient.get_24h_tickers(TOP_SYMBOLS)
    results = []
    for item in data:
        results.append({
            "symbol": item["symbol"],
            "lastPrice": float(item["lastPrice"]),
            "priceChangePercent": float(item["priceChangePercent"]),
            "highPrice": float(item["highPrice"]),
            "lowPrice": float(item["lowPrice"]),
            "volume": float(item["volume"]),
            "quoteVolume": float(item["quoteVolume"])
        })
    return results

@app.get("/api/market/analysis/{symbol}")
def analyze_symbol(symbol: str, interval: str = "15m"):
    """Get full technical indicators, signal score, and risk targets for a pair."""
    klines = BinanceClient.get_klines(symbol=symbol, interval=interval, limit=120)
    if not klines:
        raise HTTPException(status_code=404, detail=f"Failed to fetch market data for {symbol}")

    indicators = IndicatorEngine.calculate_all(klines)
    signal = SignalGenerator.generate_signal(symbol, interval, indicators)
    order_book = BinanceClient.get_order_book(symbol, limit=10)

    return {
        "symbol": symbol.upper(),
        "timeframe": interval,
        "signal": signal,
        "indicators": indicators,
        "orderBook": order_book
    }

@app.get("/api/market/screener")
def market_screener(interval: str = "15m"):
    """Scan top crypto pairs and return ranked trading signals."""
    tickers = BinanceClient.get_24h_tickers(TOP_SYMBOLS)
    ticker_map = {t["symbol"]: float(t["priceChangePercent"]) for t in tickers}

    results = []
    for sym in TOP_SYMBOLS:
        klines = BinanceClient.get_klines(symbol=sym, interval=interval, limit=100)
        if klines:
            ind = IndicatorEngine.calculate_all(klines)
            sig = SignalGenerator.generate_signal(sym, interval, ind)
            results.append({
                "symbol": sym,
                "price": ind.get("currentPrice", 0.0),
                "change24h": ticker_map.get(sym, 0.0),
                "action": sig["action"],
                "actionCode": sig["actionCode"],
                "score": sig["score"],
                "confidence": sig["confidence"],
                "rsi": ind.get("rsi", 50.0),
                "macdHist": ind.get("macdHist", 0.0),
                "entryPrice": sig["entryPrice"],
                "tp1": sig["tp1"],
                "stopLoss": sig["stopLoss"]
            })

    # Sort by absolute score (highest opportunity signals first)
    results.sort(key=lambda x: abs(x["score"]), reverse=True)
    return results

@app.get("/api/paper/summary")
def get_paper_summary():
    """Return simulated paper wallet state."""
    return paper_wallet.get_summary()

@app.post("/api/paper/trade")
def execute_paper_trade(req: PaperTradeRequest):
    """Execute simulated trade on paper wallet."""
    res = paper_wallet.execute_order(req.symbol, req.side, req.price, req.usdtAmount)
    if not res["success"]:
        raise HTTPException(status_code=400, detail=res["error"])
    return res

@app.post("/api/account/verify")
def verify_binance_account(req: AccountVerifyRequest):
    """Validate Binance API Key & Secret and return non-zero balances."""
    if not req.apiKey or not req.apiSecret:
        raise HTTPException(status_code=400, detail="API Key and API Secret are required.")
    
    res = BinanceClient.get_account_info(req.apiKey, req.apiSecret)
    if not res.get("success"):
        raise HTTPException(status_code=401, detail=res.get("error", "Invalid API Credentials"))
    return res

@app.post("/api/trade/binance")
def execute_real_binance_trade(req: RealTradeRequest):
    """Submit real spot order to Binance exchange."""
    res = BinanceClient.place_spot_order(
        api_key=req.apiKey,
        api_secret=req.apiSecret,
        symbol=req.symbol,
        side=req.side,
        order_type=req.orderType,
        quantity=req.quantity,
        price=req.price
    )
    if not res.get("success"):
        raise HTTPException(status_code=400, detail=res.get("error", "Order failed"))
    return res

@app.websocket("/ws/live")
async def websocket_live_feed(websocket: WebSocket):
    """WebSocket stream emitting live price ticker and updates every 3 seconds."""
    await websocket.accept()
    try:
        while True:
            tickers = BinanceClient.get_24h_tickers(TOP_SYMBOLS[:6])
            live_data = []
            for t in tickers:
                live_data.append({
                    "symbol": t["symbol"],
                    "price": float(t["lastPrice"]),
                    "change": float(t["priceChangePercent"])
                })
            await websocket.send_json({"type": "TICKER_UPDATE", "data": live_data})
            await asyncio.sleep(3)
    except WebSocketDisconnect:
        pass
    except Exception as e:
        print(f"WebSocket error: {e}")
