import React from 'react';
import { Target, AlertTriangle, ArrowUpRight, ArrowDownRight, CheckCircle2, Sparkles, Clock, ShieldCheck, Tag, Zap, TrendingUp, Sparkle, Eye, Activity } from 'lucide-react';

export default function SignalCard({ signal, currentPrice, onExecuteTrade, minConfidence, onUseLimitPrice }) {
  if (!signal) {
    return (
      <div className="glass-panel p-8 flex flex-col items-center justify-center min-h-[340px] text-center border border-slate-800">
        <div className="w-10 h-10 border-3 border-cyan-400 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gray-300 text-sm font-medium">Scanning live Binance indicators & computing price predictions...</p>
      </div>
    );
  }

  const { 
    action, 
    actionCode, 
    confidence, 
    estimatedDuration, 
    reasons, 
    entryPrice, 
    suggestedLimitPrice, 
    predictedPrice,
    predictedDirection,
    bullishProbability,
    bearishProbability,
    forecastScenario,
    tp1, 
    tp2, 
    stopLoss, 
    profitPct,
    profitUsdt,
    riskRewardRatio 
  } = signal;

  const isBelowFilter = minConfidence && confidence < minConfidence;

  const getBadgeStyle = () => {
    switch (action) {
      case 'STRONG BUY':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500 shadow-lg shadow-emerald-500/20';
      case 'BUY':
        return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/50';
      case 'STRONG SELL':
        return 'bg-rose-500/20 text-rose-300 border-rose-500 shadow-lg shadow-rose-500/20';
      case 'SELL':
        return 'bg-rose-500/15 text-rose-400 border-rose-500/50';
      default:
        return 'bg-amber-500/15 text-amber-300 border-amber-500/50';
    }
  };

  return (
    <div className="glass-panel p-6 relative overflow-hidden border border-slate-800 flex flex-col justify-between">
      {/* Background Ambient Glow */}
      <div
        className={`absolute -top-16 -right-16 w-56 h-56 rounded-full blur-3xl opacity-20 pointer-events-none ${
          actionCode === 'BUY' ? 'bg-emerald-500' : actionCode === 'SELL' ? 'bg-rose-500' : 'bg-amber-500'
        }`}
      ></div>

      {/* Filter Warning Pill if below user's global filter */}
      {isBelowFilter && (
        <div className="mb-4 p-2.5 rounded-xl bg-amber-950/60 border border-amber-500/50 text-xs text-amber-300 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              This coin's signal confidence (<b>{confidence}%</b>) is below your global filter threshold (<b>≥{minConfidence}%</b>).
            </span>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-gray-400">
            Below Filter
          </span>
        </div>
      )}

      {/* Header: Pair Name, Current Price, & Signal Badge */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-3xl font-black tracking-tight text-white">{signal.symbol}</h2>
            <span className="text-xs px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-cyan-400 font-mono font-bold">
              {signal.timeframe} Timeframe
            </span>
          </div>
          <p className="text-xs text-gray-400 font-mono mt-1">
            Current Market Price: <span className="text-white font-extrabold text-sm">${currentPrice?.toLocaleString()}</span>
          </p>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <span className={`px-4 py-1.5 rounded-full font-black text-sm uppercase tracking-wider border flex items-center gap-1.5 ${getBadgeStyle()}`}>
            {actionCode === 'BUY' && <ArrowUpRight className="w-4 h-4" />}
            {actionCode === 'SELL' && <ArrowDownRight className="w-4 h-4" />}
            {action}
          </span>
        </div>
      </div>

      {/* 🔮 NEW FEATURE: AI FUTURE PRICE PREDICTION & FORECAST CARD */}
      <div className="my-4 p-4 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-cyan-500/40 shadow-xl shadow-cyan-500/10">
        <div className="flex items-center justify-between gap-3 mb-2.5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 flex items-center justify-center">
              <Eye className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-black text-white uppercase tracking-wider">
              🔮 AI Future Price Prediction ({estimatedDuration || '15-45 Mins'})
            </h3>
          </div>
          <span className={`text-[11px] font-mono font-black px-2.5 py-0.5 rounded-full ${actionCode === 'BUY' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'}`}>
            {predictedDirection || '↗ UPWARD EXPANSION'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
          {/* Target Predicted Price */}
          <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-0.5">
              Target Predicted Price
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-mono font-black text-cyan-300">${predictedPrice?.toLocaleString() || entryPrice?.toLocaleString()}</span>
              <span className={`text-xs font-mono font-bold ${actionCode === 'BUY' ? 'text-emerald-400' : 'text-rose-400'}`}>
                ({actionCode === 'BUY' ? '+' : '-'}{profitPct || 0.65}%)
              </span>
            </div>
          </div>

          {/* Probability Bar */}
          <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
            <div className="flex justify-between text-[10px] font-extrabold text-gray-300 uppercase tracking-wider mb-1">
              <span>Bullish: <b className="text-emerald-400">{bullishProbability || 78}%</b></span>
              <span>Bearish: <b className="text-rose-400">{bearishProbability || 22}%</b></span>
            </div>
            <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-800 flex">
              <div className="h-full bg-emerald-400 transition-all" style={{ width: `${bullishProbability || 78}%` }}></div>
              <div className="h-full bg-rose-500 transition-all" style={{ width: `${bearishProbability || 22}%` }}></div>
            </div>
          </div>
        </div>

        <p className="text-xs text-gray-300 font-mono leading-relaxed bg-slate-950/80 p-2.5 rounded-xl border border-slate-800">
          💡 <b>AI Prediction Scenario:</b> {forecastScenario || `Price is predicted to move towards $${predictedPrice} in the next 15-45 minutes.`}
        </p>
      </div>

      {/* Suggested Limit Price & Target Hits Grid */}
      <div className="mb-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h4 className="text-xs font-extrabold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
            <Target className="w-4 h-4 text-cyan-400" /> Optimal Limit Entry & Profit Targets
          </h4>

          {suggestedLimitPrice > 0 && (
            <button
              onClick={() => onUseLimitPrice && onUseLimitPrice(suggestedLimitPrice)}
              className="text-[11px] font-mono font-extrabold text-cyan-300 bg-cyan-950/60 hover:bg-cyan-900/80 px-2.5 py-1 rounded-lg border border-cyan-500/40 transition-all flex items-center gap-1"
              title="Click to copy suggested limit order price to order panel"
            >
              <Zap className="w-3 h-3 text-cyan-400" /> Use Limit Price: ${suggestedLimitPrice?.toLocaleString()}
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {/* Market Price */}
          <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
              Market Price
            </span>
            <span className="text-sm font-mono font-extrabold text-white">${entryPrice?.toLocaleString()}</span>
          </div>

          {/* Suggested Limit Price */}
          <div className="p-3 rounded-2xl bg-amber-950/30 border border-amber-500/40 shadow-md shadow-amber-500/10">
            <span className="text-[10px] font-extrabold text-amber-400 uppercase tracking-wider block mb-1 flex items-center gap-1">
              💡 Suggested Limit
            </span>
            <span className="text-sm font-mono font-black text-amber-300">${suggestedLimitPrice?.toLocaleString() || entryPrice?.toLocaleString()}</span>
          </div>

          {/* Low Risk Close Target (TP1) */}
          <div className="p-3 rounded-2xl bg-emerald-950/30 border border-emerald-500/30">
            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block mb-1">
              🎯 Auto-Close Target
            </span>
            <span className="text-sm font-mono font-black text-emerald-300">${tp1?.toLocaleString()}</span>
          </div>

          {/* Target 2 (TP2) */}
          <div className="p-3 rounded-2xl bg-emerald-950/20 border border-emerald-500/25">
            <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block mb-1">
              🚀 High Profit Target
            </span>
            <span className="text-sm font-mono font-black text-emerald-300">${tp2?.toLocaleString()}</span>
          </div>

          {/* Stop Loss */}
          <div className="p-3 rounded-2xl bg-rose-950/30 border border-rose-500/30">
            <span className="text-[10px] font-bold text-rose-400 uppercase tracking-wider block mb-1">
              🛡️ Stop Loss (SL)
            </span>
            <span className="text-sm font-mono font-black text-rose-300">${stopLoss?.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Signal Reasoning & Explanations */}
      <div className="pt-3 border-t border-slate-800/80">
        <h4 className="text-xs font-extrabold text-gray-300 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Why This Prediction Was Made:
        </h4>
        <div className="space-y-2 max-h-[100px] overflow-y-auto pr-1">
          {reasons && reasons.length > 0 ? (
            reasons.map((reason, idx) => (
              <div key={idx} className="flex items-start gap-2 text-xs text-gray-200 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                <span className="font-medium">{reason}</span>
              </div>
            ))
          ) : (
            <p className="text-xs text-gray-400">Evaluating technical indicators...</p>
          )}
        </div>
      </div>

      {/* Action Bar */}
      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-4">
        <span className="text-xs font-mono text-gray-400 flex items-center gap-2">
          <span>Target Duration: <b className="text-amber-300">{estimatedDuration || '15-45 Mins'}</b></span>
          <span>•</span>
          <span>Risk / Reward: <b className="text-emerald-400">{riskRewardRatio}</b></span>
        </span>
        <button
          onClick={() => onExecuteTrade(actionCode, suggestedLimitPrice || entryPrice)}
          className={`px-7 py-3 rounded-xl font-extrabold text-xs uppercase tracking-wider transition-all shadow-lg flex items-center gap-2 ${
            actionCode === 'BUY'
              ? 'bg-gradient-to-r from-emerald-400 to-teal-400 text-black hover:opacity-90 shadow-emerald-500/25 hover:scale-105'
              : 'bg-gradient-to-r from-rose-500 to-red-600 text-white hover:opacity-90 shadow-rose-500/25 hover:scale-105'
          }`}
        >
          {actionCode === 'BUY' ? 'Execute BUY Hit' : actionCode === 'SELL' ? 'Execute SELL Hit' : 'Place Spot Order'}
        </button>
      </div>
    </div>
  );
}
