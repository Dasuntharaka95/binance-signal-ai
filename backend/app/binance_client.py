import requests
import time
from typing import Dict, List, Any, Optional
from app.security import generate_binance_signature, timestamp_ms

BASE_URL = "https://api.binance.com"

class BinanceClient:
    """Wrapper for Binance REST API public and private endpoints."""
    
    @staticmethod
    def get_24h_tickers(symbols: Optional[List[str]] = None) -> List[Dict[str, Any]]:
        """Fetch 24-hour ticker price change statistics for all or specified symbols."""
        url = f"{BASE_URL}/api/v3/ticker/24hr"
        try:
            resp = requests.get(url, timeout=10)
            resp.raise_for_status()
            data = resp.json()
            if symbols:
                symbols_set = set(symbols)
                data = [item for item in data if item['symbol'] in symbols_set]
            return data
        except Exception as e:
            print(f"Error fetching 24h tickers: {e}")
            return []

    @staticmethod
    def get_klines(symbol: str, interval: str = "15m", limit: int = 100) -> List[Dict[str, Any]]:
        """
        Fetch Kline/candlestick data for a symbol.
        Intervals: 1m, 3m, 5m, 15m, 30m, 1h, 2h, 4h, 6h, 8h, 12h, 1d, 1w
        Returns list of candlestick objects: timestamp, open, high, low, close, volume.
        """
        url = f"{BASE_URL}/api/v3/klines"
        params = {
            "symbol": symbol.upper(),
            "interval": interval,
            "limit": limit
        }
        try:
            resp = requests.get(url, params=params, timeout=10)
            resp.raise_for_status()
            raw_klines = resp.json()
            formatted = []
            for item in raw_klines:
                formatted.append({
                    "timestamp": int(item[0]),
                    "open": float(item[1]),
                    "high": float(item[2]),
                    "low": float(item[3]),
                    "close": float(item[4]),
                    "volume": float(item[5]),
                    "closeTime": int(item[6]),
                    "quoteVolume": float(item[7]),
                    "trades": int(item[8])
                })
            return formatted
        except Exception as e:
            print(f"Error fetching klines for {symbol}: {e}")
            return []

    @staticmethod
    def get_order_book(symbol: str, limit: int = 20) -> Dict[str, Any]:
        """Fetch bids and asks for depth visualization."""
        url = f"{BASE_URL}/api/v3/depth"
        params = {"symbol": symbol.upper(), "limit": limit}
        try:
            resp = requests.get(url, params=params, timeout=10)
            resp.raise_for_status()
            return resp.json()
        except Exception as e:
            print(f"Error fetching order book for {symbol}: {e}")
            return {"bids": [], "asks": []}

    @staticmethod
    def get_account_info(api_key: str, api_secret: str) -> Dict[str, Any]:
        """Fetch user account information including non-zero balances."""
        url = f"{BASE_URL}/api/v3/account"
        params = {
            "timestamp": timestamp_ms(),
            "recvWindow": 5000
        }
        query_string = "&".join([f"{k}={v}" for k, v in params.items()])
        signature = generate_binance_signature(query_string, api_secret)
        
        headers = {
            "X-MBX-APIKEY": api_key
        }
        
        full_url = f"{url}?{query_string}&signature={signature}"
        
        try:
            resp = requests.get(full_url, headers=headers, timeout=10)
            if resp.status_code == 200:
                data = resp.json()
                balances = [b for b in data.get("balances", []) if float(b["free"]) > 0 or float(b["locked"]) > 0]
                return {
                    "success": True,
                    "accountType": data.get("accountType", "SPOT"),
                    "canTrade": data.get("canTrade", False),
                    "canWithdraw": data.get("canWithdraw", False),
                    "canDeposit": data.get("canDeposit", False),
                    "balances": balances
                }
            else:
                error_msg = resp.json().get("msg", resp.text)
                return {"success": False, "error": error_msg, "statusCode": resp.status_code}
        except Exception as e:
            return {"success": False, "error": str(e)}

    @staticmethod
    def place_spot_order(
        api_key: str,
        api_secret: str,
        symbol: str,
        side: str,         # BUY or SELL
        order_type: str,   # LIMIT or MARKET
        quantity: float,
        price: Optional[float] = None
    ) -> Dict[str, Any]:
        """Place spot order on Binance."""
        url = f"{BASE_URL}/api/v3/order"
        params = {
            "symbol": symbol.upper(),
            "side": side.upper(),
            "type": order_type.upper(),
            "quantity": f"{quantity:.6f}",
            "timestamp": timestamp_ms(),
            "recvWindow": 5000
        }
        
        if order_type.upper() == "LIMIT":
            if not price or price <= 0:
                return {"success": False, "error": "Price is required for LIMIT orders."}
            params["price"] = f"{price:.4f}"
            params["timeInForce"] = "GTC"

        query_string = "&".join([f"{k}={v}" for k, v in params.items()])
        signature = generate_binance_signature(query_string, api_secret)
        
        headers = {
            "X-MBX-APIKEY": api_key
        }
        
        try:
            resp = requests.post(url, headers=headers, data=f"{query_string}&signature={signature}", timeout=10)
            if resp.status_code == 200:
                return {"success": True, "order": resp.json()}
            else:
                error_data = resp.json()
                return {"success": False, "error": error_data.get("msg", "Failed to place order.")}
        except Exception as e:
            return {"success": False, "error": str(e)}
