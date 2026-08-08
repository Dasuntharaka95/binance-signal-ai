import React from 'react';
import { TrendingUp, TrendingDown, Filter } from 'lucide-react';

export default function PriceTicker({ tickers, activeSymbol, onSelectSymbol, minConfidence }) {
  if (!tickers || tickers.length === 0) return null;

  // Filter top tickers matching global min confidence
  const filteredTickers = tickers.filter(t => (t.confidence || 50) >= (minConfidence || 50));
  const displayList = filteredTickers.length > 0 ? filteredTickers : tickers;

  return (
    <div className="glass-panel mb-6 py-3 px-4 overflow-hidden border border-slate-800">
      <div className="flex items-center gap-3 overflow-x-auto no-scrollbar scroll-smooth">
        <span className="text-xs font-bold text-gray-400 uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1.5">
          <Filter className="w-3.5 h-3.5 text-cyan-400" />
          <span>Filtered Pairs <b className="text-cyan-300 font-mono">(≥{minConfidence || 50}%)</b>:</span>
        </span>

        {displayList.map((t) => {
          const isSelected = activeSymbol === t.symbol;
          const isPositive = t.priceChangePercent >= 0;

          return (
            <button
              key={t.symbol}
              onClick={() => onSelectSymbol(t.symbol)}
              className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs whitespace-nowrap transition-all border shrink-0 ${
                isSelected
                  ? 'bg-gradient-to-r from-cyan-500/25 to-blue-500/25 border-cyan-400 text-white font-bold shadow-lg shadow-cyan-500/10 scale-105'
                  : 'bg-slate-900/60 border-slate-800 text-gray-300 hover:border-slate-700 hover:bg-slate-800/80'
              }`}
            >
              <span className="font-extrabold text-white">{t.symbol.replace('USDT', '')}</span>
              <span className="font-mono font-semibold">${t.lastPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              <span className={`flex items-center font-mono font-extrabold ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
                {isPositive ? <TrendingUp className="w-3 h-3 mr-0.5" /> : <TrendingDown className="w-3 h-3 mr-0.5" />}
                {isPositive ? '+' : ''}{t.priceChangePercent.toFixed(2)}%
              </span>
              {t.confidence && (
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-950 text-cyan-300 font-bold">
                  {t.confidence}%
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
