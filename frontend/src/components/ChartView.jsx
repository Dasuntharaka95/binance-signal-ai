import React, { useEffect, useRef, useState } from 'react';
import { BarChart2, Zap, Layers } from 'lucide-react';

export default function ChartView({ symbol, timeframe, onTimeframeChange }) {
  const containerRef = useRef(null);
  const [chartType, setChartType] = useState('TRADINGVIEW'); // TRADINGVIEW or INDICATOR

  const timeframes = ['5m', '15m', '1h', '4h', '1d'];

  // Map timeframe string to TradingView widget format
  const intervalMap = {
    '5m': '5',
    '15m': '15',
    '1h': '60',
    '4h': '240',
    '1d': 'D'
  };

  useEffect(() => {
    if (!containerRef.current) return;
    containerRef.current.innerHTML = ''; // Clear previous widget script

    const script = document.createElement('script');
    script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js';
    script.type = 'text/javascript';
    script.async = true;

    const tvInterval = intervalMap[timeframe] || '15';
    const tvSymbol = `BINANCE:${symbol.toUpperCase()}`;

    script.innerHTML = JSON.stringify({
      "autosize": true,
      "symbol": tvSymbol,
      "interval": tvInterval,
      "timezone": "Etc/UTC",
      "theme": "dark",
      "style": "1",
      "locale": "en",
      "enable_publishing": false,
      "backgroundColor": "#0b0f19",
      "gridColor": "rgba(255, 255, 255, 0.05)",
      "hide_top_toolbar": false,
      "hide_legend": false,
      "save_image": false,
      "calendar": false,
      "hide_volume": false,
      "support_host": "https://www.tradingview.com"
    });

    containerRef.current.appendChild(script);
  }, [symbol, timeframe]);

  return (
    <div className="glass-panel p-5 border border-slate-800">
      {/* Chart Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <BarChart2 className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-black text-white uppercase tracking-wider">{symbol} Price Action Chart</h3>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-mono font-bold border border-emerald-500/40">
            Binance Live Feed
          </span>
        </div>

        {/* Timeframe Selector Buttons */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
          {timeframes.map((tf) => (
            <button
              key={tf}
              onClick={() => onTimeframeChange(tf)}
              className={`px-3 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                timeframe === tf
                  ? 'bg-cyan-400 text-black shadow-md shadow-cyan-500/20 scale-105'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* TradingView Live Binance Candlestick Chart Widget Container */}
      <div className="relative w-full rounded-2xl overflow-hidden bg-[#0b0f19] border border-slate-800 min-h-[440px]">
        <div
          ref={containerRef}
          className="tradingview-widget-container w-full h-[440px]"
        >
          <div className="tradingview-widget-container__widget w-full h-full"></div>
        </div>
      </div>
    </div>
  );
}
