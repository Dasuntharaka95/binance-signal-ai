import React, { useState } from 'react';
import { Search, SlidersHorizontal, ChevronRight, Filter, Clock, Tag, Target, Eye } from 'lucide-react';

export default function PairScreener({ screenerData, activeSymbol, onSelectSymbol, minConfidence, onMinConfidenceChange }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAction, setFilterAction] = useState('ALL');

  if (!screenerData || screenerData.length === 0) {
    return (
      <div className="glass-panel p-8 text-center text-gray-400 text-sm border border-slate-800">
        Scanning top Binance coins for trading opportunities...
      </div>
    );
  }

  // Filter pairs based on search term, action type, and minimum confidence level
  const filtered = screenerData.filter((coin) => {
    const matchesSearch = coin.symbol.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesAction =
      filterAction === 'ALL'
        ? true
        : filterAction === 'BUY'
        ? coin.actionCode === 'BUY'
        : filterAction === 'SELL'
        ? coin.actionCode === 'SELL'
        : coin.actionCode === 'HOLD';
    const matchesConfidence = (coin.confidence || 50) >= minConfidence;

    return matchesSearch && matchesAction && matchesConfidence;
  });

  return (
    <div className="glass-panel p-6 border border-slate-800">
      {/* Screener Controls Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-5 border-b border-slate-800/80 pb-4">
        <div>
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-cyan-400" /> Market Signal & AI Price Prediction Screener
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">
            Predict what will happen to coin prices with AI forecast targets, confidence scores & hit durations
          </p>
        </div>

        {/* Filter Controls Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full lg:w-auto">
          {/* 1. Search Coin */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search pair..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="glass-input pl-9 py-2 text-xs w-full font-bold"
            />
          </div>

          {/* 2. Action Filter */}
          <select
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
            className="glass-input py-2 px-3 text-xs rounded-xl bg-slate-900 border border-slate-800 text-gray-200 font-bold"
          >
            <option value="ALL">All Signals</option>
            <option value="BUY">🟢 BUY Hits Only</option>
            <option value="SELL">🔴 SELL Hits Only</option>
            <option value="HOLD">🟡 HOLD Only</option>
          </select>

          {/* 3. Global Confidence Level Filter Dropdown */}
          <select
            value={minConfidence}
            onChange={(e) => onMinConfidenceChange(Number(e.target.value))}
            className="glass-input py-2 px-3 text-xs rounded-xl bg-slate-900 border border-slate-800 text-cyan-300 font-bold"
          >
            <option value={50}>⚡ All Confidence (50%+)</option>
            <option value={60}>🔥 60%+ Confidence</option>
            <option value={70}>🎯 70%+ High Match</option>
            <option value={80}>💎 80%+ Premium Hits</option>
            <option value={90}>🚀 90%+ Ultra Hits</option>
          </select>
        </div>
      </div>

      {/* Interactive Confidence Level Slider & Active Count Pill */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-3 rounded-2xl bg-slate-950 border border-slate-800/80 mb-4 text-xs">
        <div className="flex items-center gap-3 w-full sm:w-auto flex-1">
          <span className="font-extrabold text-gray-300 flex items-center gap-1.5 shrink-0">
            <Filter className="w-3.5 h-3.5 text-cyan-400" /> Global Min Confidence Filter:
          </span>
          <input
            type="range"
            min="50"
            max="95"
            step="5"
            value={minConfidence}
            onChange={(e) => onMinConfidenceChange(Number(e.target.value))}
            className="w-full max-w-xs accent-cyan-400 cursor-pointer"
          />
          <span className="font-mono font-black text-cyan-300 bg-cyan-950/60 px-2.5 py-1 rounded-lg border border-cyan-500/30">
            ≥ {minConfidence}%
          </span>
        </div>

        <div className="text-gray-400 font-mono text-[11px] flex items-center gap-2">
          <span>Showing <b className="text-white font-bold">{filtered.length}</b> of {screenerData.length} pairs</span>
          {minConfidence > 50 && (
            <button
              onClick={() => onMinConfidenceChange(50)}
              className="text-rose-400 hover:underline font-bold"
            >
              Reset Filter
            </button>
          )}
        </div>
      </div>

      {/* Screener Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-[11px] font-extrabold text-gray-400 uppercase tracking-wider">
              <th className="py-3 px-3">Trading Pair</th>
              <th className="py-3 px-3">Market Price</th>
              <th className="py-3 px-3">💡 Suggested Entry</th>
              <th className="py-3 px-3">🔮 Predicted Future Price</th>
              <th className="py-3 px-3">📈 Est. Net Profit</th>
              <th className="py-3 px-3">AI Signal</th>
              <th className="py-3 px-3">Confidence</th>
              <th className="py-3 px-3">Target Time</th>
              <th className="py-3 px-3 text-right">Inspect Hit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-mono text-xs">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan="9" className="py-8 text-center text-gray-400 font-sans text-xs">
                  No coins found matching confidence level ≥ {minConfidence}%. Try lowering the filter!
                </td>
              </tr>
            ) : (
              filtered.map((coin) => {
                const isSelected = activeSymbol === coin.symbol;
                const limitPrice = coin.suggestedLimitPrice || coin.price;
                const profitUsdt = coin.profitUsdt ?? 0.65;
                const profitPct = coin.profitPct ?? 0.65;

                const predictedP = coin.tp1 || coin.price * (1 + (profitPct / 100));

                return (
                  <tr
                    key={coin.symbol}
                    onClick={() => onSelectSymbol(coin.symbol)}
                    className={`cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-cyan-500/15 text-white font-extrabold'
                        : 'hover:bg-slate-800/60 text-gray-300'
                    }`}
                  >
                    <td className="py-3.5 px-3 font-sans font-extrabold text-white flex items-center gap-1.5">
                      <span className="text-sm">{coin.symbol.replace('USDT', '')}</span>
                      <span className="text-[10px] text-gray-400 font-mono">/USDT</span>
                    </td>
                    <td className="py-3.5 px-3 font-extrabold text-white">
                      ${coin.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3.5 px-3 font-black text-amber-300">
                      <span className="flex items-center gap-1">
                        <Tag className="w-3 h-3 text-amber-400 shrink-0" />
                        ${limitPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 font-black text-cyan-300">
                      <span className="flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        ${predictedP.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 font-black text-emerald-400">
                      <span>+${profitUsdt.toFixed(2)} (+{profitPct.toFixed(2)}%)</span>
                    </td>
                    <td className="py-3.5 px-3">
                      <span
                        className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${
                          coin.actionCode === 'BUY'
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                            : coin.actionCode === 'SELL'
                            ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                            : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                        }`}
                      >
                        {coin.action}
                      </span>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2">
                        <div className="w-12 h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                          <div
                            className={`h-full rounded-full ${
                              coin.confidence >= 80
                                ? 'bg-gradient-to-r from-cyan-400 to-emerald-400'
                                : coin.confidence >= 65
                                ? 'bg-emerald-400'
                                : 'bg-amber-400'
                            }`}
                            style={{ width: `${coin.confidence}%` }}
                          ></div>
                        </div>
                        <span className="text-cyan-300 font-extrabold">{coin.confidence}%</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 font-bold text-amber-300">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-amber-400 shrink-0" />
                        {coin.shortDuration || coin.estimatedDuration || '15-45m'}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <button className="p-1.5 rounded-xl bg-slate-800 hover:bg-cyan-400 hover:text-black text-cyan-400 transition-colors">
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
