import time
from typing import Dict, List, Any, Optional
from app.binance_client import BinanceClient

class PaperTrader:
    """Simulated trading wallet for risk-free signal testing."""
    def __init__(self, initial_usdt: float = 10000.0):
        self.usdt_balance = initial_usdt
        self.positions: Dict[str, Dict[str, Any]] = {}
        self.trade_history: List[Dict[str, Any]] = []

    def execute_order(self, symbol: str, side: str, price: float, usdt_amount: float) -> Dict[str, Any]:
        side = side.upper()
        symbol = symbol.upper()
        
        if side == "BUY":
            if usdt_amount > self.usdt_balance:
                return {"success": False, "error": f"Insufficient USDT balance in Paper Wallet. Available: ${self.usdt_balance:.2f}"}
            
            coin_quantity = usdt_amount / price
            self.usdt_balance -= usdt_amount
            
            if symbol in self.positions:
                prev_qty = self.positions[symbol]["quantity"]
                prev_cost = self.positions[symbol]["totalCost"]
                new_qty = prev_qty + coin_quantity
                new_cost = prev_cost + usdt_amount
                self.positions[symbol] = {
                    "symbol": symbol,
                    "quantity": new_qty,
                    "avgPrice": new_cost / new_qty,
                    "totalCost": new_cost
                }
            else:
                self.positions[symbol] = {
                    "symbol": symbol,
                    "quantity": coin_quantity,
                    "avgPrice": price,
                    "totalCost": usdt_amount
                }

            trade_record = {
                "id": f"PAPER-{int(time.time() * 1000)}",
                "symbol": symbol,
                "side": "BUY",
                "type": "PAPER",
                "price": price,
                "quantity": coin_quantity,
                "totalUsdt": usdt_amount,
                "timestamp": int(time.time() * 1000)
            }
            self.trade_history.insert(0, trade_record)
            return {"success": True, "trade": trade_record, "usdtBalance": self.usdt_balance}

        elif side == "SELL":
            if symbol not in self.positions or self.positions[symbol]["quantity"] <= 0:
                return {"success": False, "error": f"No open position in {symbol} to sell."}

            pos = self.positions[symbol]
            sell_usdt = pos["quantity"] * price
            pnl = sell_usdt - pos["totalCost"]
            pnl_pct = (pnl / pos["totalCost"]) * 100

            self.usdt_balance += sell_usdt
            trade_record = {
                "id": f"PAPER-{int(time.time() * 1000)}",
                "symbol": symbol,
                "side": "SELL",
                "type": "PAPER",
                "price": price,
                "quantity": pos["quantity"],
                "totalUsdt": sell_usdt,
                "pnlUsdt": round(pnl, 2),
                "pnlPercent": round(pnl_pct, 2),
                "timestamp": int(time.time() * 1000)
            }
            del self.positions[symbol]
            self.trade_history.insert(0, trade_record)
            return {"success": True, "trade": trade_record, "usdtBalance": self.usdt_balance}

        return {"success": False, "error": "Invalid side"}

    def get_summary(self) -> Dict[str, Any]:
        return {
            "usdtBalance": round(self.usdt_balance, 2),
            "positions": list(self.positions.values()),
            "tradeHistory": self.trade_history[:20]
        }

# Global in-memory paper trader instance
paper_wallet = PaperTrader()
