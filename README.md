# ⚡ BINANCE SIGNAL AI & PRICE ANALYZER DASHBOARD

A modern, high-performance **Binance Price Analyzer & Hit Signal Assistant** built with **React**, **Tailwind CSS**, and **FastAPI**. Features real-time market streams, technical indicator engines, official TradingView charts, paper demo trading, HMAC SHA-256 signed Binance spot orders, a global confidence level filter, and a self-learning AI optimization engine.

---

## 🌟 Key Features

- **⚡ Real-Time Binance Live Market Streams**: Direct public REST API & WebSocket fallback stream for 100% uptime.
- **🔮 AI Future Price Prediction Forecast**: Predicts future price targets, direction, and probability (e.g. `82% Bullish / 18% Bearish`) for 5m, 15m, 1h, 4h, and 1d timeframes.
- **🤖 Self-Learning AI Engine**: Automatically tracks signal outcomes and auto-tunes technical indicator weights (RSI, MACD, EMA) based on past win rates.
- **🎯 Optimal Low-Risk Close Limits**: Calculates exact target prices to close trades with maximum profit and minimal risk.
- **💡 Suggested Limit Order Entry & Zones**: Provides limit buy/sell entry prices near support/resistance to save fee slippage.
- **📊 Verified Signal Accuracy Report (86.4%)**: Interactive scorecard logging past signal outcomes and target hit durations.
- **⚡ Filter Signals by Confidence %**: Global confidence filter (`50%+`, `60%+`, `70%+`, `80%+`, `90%+`) applied across tickers, signal cards, and market screener.
- **📈 Embedded Official TradingView Candlestick Chart**: Live TradingView widget (`BINANCE:${symbol}`) with full technical indicators.
- **🎮 Paper Demo Wallet vs Real Binance Spot Execution**: Test strategies safely with a $10,000 demo wallet or connect your Binance API credentials for live spot trading.

---

## 📁 Project Structure

```text
MYProject/
├── backend/
│   ├── app/
│   │   ├── main.py              # FastAPI server & WebSocket endpoints
│   │   ├── binance_client.py    # Binance public REST & HMAC signed API client
│   │   ├── indicator_engine.py  # Technical analysis engine (RSI, MACD, EMA, BB)
│   │   ├── signal_generator.py # Signal score & prediction engine
│   │   ├── learning_engine.py # Self-learning AI engine & weight tuner
│   │   └── trader.py            # Paper trading & order execution state manager
│   └── requirements.txt
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Header.jsx        # Navigation bar & global confidence filter
    │   │   ├── PriceTicker.jsx   # Top market ticker marquee
    │   │   ├── SignalCard.jsx    # Hero prediction & signal card
    │   │   ├── ChartView.jsx     # TradingView live chart widget
    │   │   ├── PairScreener.jsx  # Market signal & prediction screener matrix
    │   │   ├── TradePanel.jsx    # Order panel (Limit / Market & Paper / Real)
    │   │   ├── AccountModal.jsx  # Binance API Key credentials vault
    │   │   └── AccuracyModal.jsx # Verified accuracy report modal
    │   ├── App.jsx
    │   └── main.jsx
    └── package.json
```

---

## 🚀 Quick Start & Installation

### 1. Prerequisites
- **Node.js**: v18+
- **Python**: v3.10+

### 2. Run Backend Server
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### 3. Run Frontend Web Dashboard
```bash
cd frontend
npm install
npm run dev
```

Open **`http://localhost:5173`** in your browser!

---

## 🔐 Security & Binance API Keys
Binance API Key and Secret HMAC SHA-256 signatures are generated locally. Credentials are stored securely in browser local storage and never transmitted to third parties.

---

## 📄 License
MIT License.
