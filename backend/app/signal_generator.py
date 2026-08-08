from typing import Dict, Any, List
import math
from app.learning_engine import learning_engine

class SignalGenerator:
    """Generates realistic trading recommendations and future price predictions auto-tuned by AI."""

    @staticmethod
    def generate_signal(symbol: str, timeframe: str, ind: Dict[str, Any]) -> Dict[str, Any]:
        if not ind or "currentPrice" not in ind:
            return {
                "symbol": symbol,
                "action": "NEUTRAL",
                "score": 0,
                "confidence": 50,
                "estimatedDuration": "15 - 45 mins",
                "reasons": ["Insufficient data to generate signal."],
                "entryPrice": 0.0,
                "suggestedLimitPrice": 0.0,
                "suggestedEntryZone": "0.0 - 0.0",
                "predictedPrice": 0.0,
                "predictedDirection": "RANGE-BOUND",
                "bullishProbability": 50,
                "bearishProbability": 50,
                "forecastScenario": "Price expected to consolidate range-bound.",
                "tp1": 0.0,
                "tp2": 0.0,
                "stopLoss": 0.0,
                "profitPct": 0.5,
                "profitUsdt": 0.5,
                "withdrawalUsdt": 100.5,
                "riskRewardRatio": "1:1",
                "isSelfLearned": True
            }

        weights = learning_engine.get_adaptive_weights()
        rsi_w = weights["rsiWeight"]
        macd_w = weights["macdWeight"]
        ema_w = weights["emaWeight"]
        vol_w = weights["volumeWeight"]

        price = ind["currentPrice"]
        rsi = ind.get("rsi", 50.0)
        prev_rsi = ind.get("prevRsi", 50.0)
        macd = ind.get("macd", 0.0)
        macd_sig = ind.get("macdSignal", 0.0)
        macd_hist = ind.get("macdHist", 0.0)
        prev_macd_hist = ind.get("prevMacdHist", 0.0)
        ema9 = ind.get("ema9", price)
        ema21 = ind.get("ema21", price)
        ema50 = ind.get("ema50", price)
        bb_upper = ind.get("bbUpper", price * 1.01)
        bb_lower = ind.get("bbLower", price * 0.99)
        atr = ind.get("atr", price * 0.008)
        vol_ratio = ind.get("volumeRatio", 1.0)

        score = 0
        reasons = []

        # --- 1. RSI Logic (Self-Learned Weight Applied) ---
        if rsi < 30:
            pts = 30 * rsi_w
            score += pts
            reasons.append(f"RSI is heavily Oversold ({rsi}), AI auto-boosted bounce score (+{round(pts, 1)} pts).")
        elif rsi < 40:
            score += (15 * rsi_w)
            reasons.append(f"RSI is low ({rsi}), favoring buy momentum.")
        elif rsi > 70:
            pts = 30 * rsi_w
            score -= pts
            reasons.append(f"RSI is heavily Overbought ({rsi}), high risk of downward pullback (-{round(pts, 1)} pts).")
        elif rsi > 60:
            score -= (15 * rsi_w)
            reasons.append(f"RSI is high ({rsi}), approaching resistance zone.")
        
        if rsi > prev_rsi and rsi < 60:
            score += (10 * rsi_w)
            reasons.append("RSI slope is turning upward.")

        # --- 2. MACD Logic ---
        if macd_hist > 0 and prev_macd_hist <= 0:
            pts = 25 * macd_w
            score += pts
            reasons.append(f"Fresh Bullish MACD Crossover confirmed (Learned High Win-Rate Pattern, +{round(pts, 1)} pts).")
        elif macd_hist > 0 and macd_hist > prev_macd_hist:
            score += (15 * macd_w)
            reasons.append("MACD bullish momentum expanding.")
        elif macd_hist < 0 and prev_macd_hist >= 0:
            pts = 25 * macd_w
            score -= pts
            reasons.append(f"Fresh Bearish MACD Crossover confirmed (-{round(pts, 1)} pts).")
        elif macd_hist < 0 and macd_hist < prev_macd_hist:
            score -= (15 * macd_w)
            reasons.append("MACD bearish pressure expanding.")

        # --- 3. EMA Trend Logic ---
        if price > ema9 and ema9 > ema21:
            score += (20 * ema_w)
            reasons.append("Price is in short-term uptrend (Price > EMA9 > EMA21).")
        elif price < ema9 and ema9 < ema21:
            score -= (20 * ema_w)
            reasons.append("Price is in short-term downtrend (Price < EMA9 < EMA21).")

        if ema9 > ema50:
            score += (10 * ema_w)
            reasons.append("EMA9 is above EMA50 medium-term support.")
        elif ema9 < ema50:
            score -= (10 * ema_w)
            reasons.append("EMA9 is below EMA50 medium-term resistance.")

        # --- 4. Bollinger Bands Logic ---
        if price <= bb_lower * 1.001:
            score += 25
            reasons.append("Price touched lower Bollinger Band - high statistical probability of reversal UP.")
        elif price >= bb_upper * 0.999:
            score -= 25
            reasons.append("Price touched upper Bollinger Band - high statistical probability of reversal DOWN.")

        # --- 5. Volume Spike Logic ---
        if vol_ratio >= 1.5:
            pts = 15 * vol_w
            if score > 0:
                score += pts
                reasons.append(f"High buying volume spike detected ({vol_ratio}x 20-period volume).")
            else:
                score -= pts
                reasons.append(f"High selling volume pressure detected ({vol_ratio}x 20-period volume).")

        score = max(-100, min(100, round(score, 1)))

        if score >= 55:
            action = "STRONG BUY"
            action_code = "BUY"
        elif score >= 20:
            action = "BUY"
            action_code = "BUY"
        elif score <= -55:
            action = "STRONG SELL"
            action_code = "SELL"
        elif score <= -20:
            action = "SELL"
            action_code = "SELL"
        else:
            action = "NEUTRAL / HOLD"
            action_code = "HOLD"

        base_confidence = 50 + (abs(score) / 100.0) * 44
        ai_boost = (weights["overallAccuracy"] - 75) * 0.1
        confidence = min(98, max(52, int(base_confidence + ai_boost)))

        # REALISTIC TIMEFRAME PROFIT TARGET SCALING
        tf_lower = timeframe.lower()
        if '5m' in tf_lower:
            estimated_duration = "10 - 30 Mins (Scalp Hit)"
            short_duration = "10-30m"
            base_target_pct = 0.35
        elif '15m' in tf_lower:
            estimated_duration = "15 - 45 Mins (Quick Hit)"
            short_duration = "15-45m"
            base_target_pct = 0.65
        elif '1h' in tf_lower:
            estimated_duration = "2 - 8 Hours (Intraday Hit)"
            short_duration = "2-8h"
            base_target_pct = 1.45
        elif '4h' in tf_lower:
            estimated_duration = "1 - 3 Days (Swing Hit)"
            short_duration = "1-3d"
            base_target_pct = 3.20
        elif '1d' in tf_lower:
            estimated_duration = "3 - 7 Days (Position Hit)"
            short_duration = "3-7d"
            base_target_pct = 5.80
        else:
            estimated_duration = "15 - 45 Mins"
            short_duration = "15-45m"
            base_target_pct = 0.65

        conf_mult = 0.8 + ((confidence - 50) / 50.0) * 0.5
        profit_pct = round(base_target_pct * conf_mult, 2)
        profit_usdt = round(100 * (profit_pct / 100.0), 2)
        withdrawal_usdt = round(100 + profit_usdt, 2)

        def round_price(val: float) -> float:
            if price > 1000:
                return round(val, 2)
            elif price > 1:
                return round(val, 4)
            else:
                return round(val, 6)

        entry_price = round_price(price)

        # AI FUTURE PRICE PREDICTION & PROBABILITY CALCULATION
        bullish_prob = min(96, max(12, int(50 + (score * 0.44))))
        bearish_prob = 100 - bullish_prob

        if action_code == "BUY":
            predicted_direction = "↗ UPWARD EXPANSION"
            predicted_price = round_price(entry_price * (1 + (profit_pct / 100)))
            forecast_scenario = f"Price is predicted to expand UPWARD to ${predicted_price:.2f} (+{profit_pct}%) within {short_duration} driven by bullish indicator confluence."
            suggested_limit = round_price(entry_price * (1 - (profit_pct * 0.1 / 100)))
            entry_zone_min = round_price(suggested_limit * 0.999)
            entry_zone_max = round_price(suggested_limit * 1.001)
            tp1 = predicted_price
            tp2 = round_price(entry_price * (1 + ((profit_pct * 1.8) / 100)))
            stop_loss = round_price(entry_price * (1 - ((profit_pct * 0.6) / 100)))
        elif action_code == "SELL":
            predicted_direction = "↘ DOWNWARD PULLBACK"
            predicted_price = round_price(entry_price * (1 - (profit_pct / 100)))
            forecast_scenario = f"Price is predicted to pull back DOWNWARD to ${predicted_price:.2f} (-{profit_pct}%) within {short_duration} due to selling pressure."
            suggested_limit = round_price(entry_price * (1 + (profit_pct * 0.1 / 100)))
            entry_zone_min = round_price(suggested_limit * 0.999)
            entry_zone_max = round_price(suggested_limit * 1.001)
            tp1 = predicted_price
            tp2 = round_price(entry_price * (1 - ((profit_pct * 1.8) / 100)))
            stop_loss = round_price(entry_price * (1 + ((profit_pct * 0.6) / 100)))
        else:
            predicted_direction = "↔ RANGE-BOUND CONSOLIDATION"
            predicted_price = entry_price
            forecast_scenario = f"Price is predicted to remain RANGE-BOUND near ${entry_price:.2f} with low directional momentum."
            suggested_limit = entry_price
            entry_zone_min = round_price(price * 0.999)
            entry_zone_max = round_price(price * 1.001)
            tp1 = round_price(price * 1.005)
            tp2 = round_price(price * 1.010)
            stop_loss = round_price(price * 0.995)

        suggested_entry_zone = f"${entry_zone_min:.2f} - ${entry_zone_max:.2f}" if price > 1 else f"${entry_zone_min} - ${entry_zone_max}"

        return {
            "symbol": symbol.upper(),
            "timeframe": timeframe,
            "action": action,
            "actionCode": action_code,
            "score": score,
            "confidence": confidence,
            "estimatedDuration": estimated_duration,
            "shortDuration": short_duration,
            "reasons": reasons,
            "entryPrice": entry_price,
            "suggestedLimitPrice": suggested_limit,
            "suggestedEntryZone": suggested_entry_zone,
            "predictedPrice": predicted_price,
            "predictedDirection": predicted_direction,
            "bullishProbability": bullish_prob,
            "bearishProbability": bearish_prob,
            "forecastScenario": forecast_scenario,
            "tp1": tp1,
            "tp2": tp2,
            "stopLoss": stop_loss,
            "profitPct": profit_pct,
            "profitUsdt": profit_usdt,
            "withdrawalUsdt": withdrawal_usdt,
            "riskRewardRatio": "1 : 1.6",
            "isSelfLearned": True,
            "aiWeights": weights
        }
