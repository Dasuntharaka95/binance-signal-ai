import numpy as np
import pandas as pd
from typing import Dict, List, Any

class IndicatorEngine:
    """Calculates technical analysis indicators for cryptocurrency candlestick datasets."""

    @staticmethod
    def calculate_all(klines: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Calculate complete technical indicator suite from raw Binance klines.
        Returns latest values and indicator series for charting.
        """
        if not klines or len(klines) < 30:
            return {}

        df = pd.DataFrame(klines)
        for col in ['open', 'high', 'low', 'close', 'volume']:
            df[col] = df[col].astype(float)

        close = df['close']
        high = df['high']
        low = df['low']
        volume = df['volume']

        # 1. RSI (14)
        delta = close.diff()
        gain = (delta.where(delta > 0, 0)).rolling(window=14).mean()
        loss = (-delta.where(delta < 0, 0)).rolling(window=14).mean()
        rs = gain / (loss.replace(0, 1e-9))
        df['rsi'] = 100 - (100 / (1 + rs))

        # 2. MACD (12, 26, 9)
        ema12 = close.ewm(span=12, adjust=False).mean()
        ema26 = close.ewm(span=26, adjust=False).mean()
        df['macd'] = ema12 - ema26
        df['macd_signal'] = df['macd'].ewm(span=9, adjust=False).mean()
        df['macd_hist'] = df['macd'] - df['macd_signal']

        # 3. Moving Averages (EMA 9, 21, 50, 200)
        df['ema9'] = close.ewm(span=9, adjust=False).mean()
        df['ema21'] = close.ewm(span=21, adjust=False).mean()
        df['ema50'] = close.ewm(span=50, adjust=False).mean()
        df['ema200'] = close.ewm(span=200, adjust=False).mean()

        # 4. Bollinger Bands (20, 2)
        df['bb_middle'] = close.rolling(window=20).mean()
        std20 = close.rolling(window=20).std()
        df['bb_upper'] = df['bb_middle'] + (std20 * 2)
        df['bb_lower'] = df['bb_middle'] - (std20 * 2)
        df['bb_pct_b'] = (close - df['bb_lower']) / (df['bb_upper'] - df['bb_lower'] + 1e-9)

        # 5. ATR (14) - Average True Range
        tr1 = high - low
        tr2 = (high - close.shift(1)).abs()
        tr3 = (low - close.shift(1)).abs()
        tr = pd.concat([tr1, tr2, tr3], axis=1).max(axis=1)
        df['atr'] = tr.rolling(window=14).mean()

        # 6. Volume Average (20)
        df['vol_sma20'] = volume.rolling(window=20).mean()
        df['vol_ratio'] = volume / (df['vol_sma20'] + 1e-9)

        # Latest values dictionary
        latest = df.iloc[-1]
        prev = df.iloc[-2]

        return {
            "currentPrice": float(latest['close']),
            "openPrice": float(latest['open']),
            "highPrice": float(latest['high']),
            "lowPrice": float(latest['low']),
            "rsi": round(float(latest['rsi']), 2) if not np.isnan(latest['rsi']) else 50.0,
            "prevRsi": round(float(prev['rsi']), 2) if not np.isnan(prev['rsi']) else 50.0,
            "macd": round(float(latest['macd']), 4),
            "macdSignal": round(float(latest['macd_signal']), 4),
            "macdHist": round(float(latest['macd_hist']), 4),
            "prevMacdHist": round(float(prev['macd_hist']), 4),
            "ema9": round(float(latest['ema9']), 4),
            "ema21": round(float(latest['ema21']), 4),
            "ema50": round(float(latest['ema50']), 4),
            "ema200": round(float(latest['ema200']), 4),
            "bbUpper": round(float(latest['bb_upper']), 4),
            "bbMiddle": round(float(latest['bb_middle']), 4),
            "bbLower": round(float(latest['bb_lower']), 4),
            "bbPctB": round(float(latest['bb_pct_b']), 3) if not np.isnan(latest['bb_pct_b']) else 0.5,
            "atr": round(float(latest['atr']), 4) if not np.isnan(latest['atr']) else float(latest['close']) * 0.02,
            "volumeRatio": round(float(latest['vol_ratio']), 2) if not np.isnan(latest['vol_ratio']) else 1.0,
            "history": df[['timestamp', 'close', 'ema9', 'ema21', 'rsi', 'macd', 'macd_signal', 'bb_upper', 'bb_lower']].to_dict(orient='records')
        }
