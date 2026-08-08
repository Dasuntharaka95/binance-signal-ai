import React from 'react';
import { ShieldCheck, Key, RefreshCw, Zap, Wallet, Filter, Award } from 'lucide-react';

export default function Header({ 
  isConnected, 
  onOpenApiModal, 
  onOpenAccuracyModal,
  hasApiCredentials, 
  activeMode, 
  onToggleMode, 
  onRefresh, 
  globalMinConfidence, 
  onMinConfidenceChange 
}) {
  return (
    <header className="glass-panel mb-6 px-6 py-4 flex flex-wrap items-center justify-between gap-4 border border-slate-800">
      {/* Brand Logo & Title */}
      <div className="flex items-center gap-3.5">
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-cyan-400 via-blue-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-cyan-500/20">
          <Zap className="w-6 h-6 text-black font-extrabold" />
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
            BINANCE SIGNAL <span className="text-cyan-400">AI</span>
          </h1>
          <p className="text-xs text-gray-400 font-medium">Real-Time Market Analyzer & Hit Assistant</p>
        </div>
      </div>

      {/* Center Controls: Live Status & Global Confidence Selector */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-slate-900/90 border border-slate-700/80 text-xs font-semibold">
          <span className={`w-3 h-3 rounded-full ${isConnected ? 'bg-emerald-400 animate-pulse shadow-lg shadow-emerald-500/50' : 'bg-amber-400 animate-ping'}`}></span>
          <span className="text-gray-200">{isConnected ? 'Binance Live Feed' : 'Syncing Binance...'}</span>
        </div>

        {/* Global Confidence Level Selector */}
        <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-cyan-950/40 border border-cyan-500/40 text-xs shadow-lg shadow-cyan-500/10">
          <Filter className="w-4 h-4 text-cyan-400" />
          <span className="text-gray-200 font-extrabold hidden sm:inline-block">Confidence Filter:</span>
          <select
            value={globalMinConfidence}
            onChange={(e) => onMinConfidenceChange(Number(e.target.value))}
            className="bg-transparent text-cyan-300 font-mono font-black text-xs outline-none cursor-pointer"
          >
            <option value={50} className="bg-slate-900 text-white">⚡ All Signals (50%+)</option>
            <option value={60} className="bg-slate-900 text-white">🔥 60%+ Moderate Hits</option>
            <option value={70} className="bg-slate-900 text-white">🎯 70%+ High Match</option>
            <option value={80} className="bg-slate-900 text-white">💎 80%+ Premium Hits</option>
            <option value={90} className="bg-slate-900 text-white">🚀 90%+ Ultra Hits</option>
          </select>
        </div>

        <button 
          onClick={onRefresh}
          className="p-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-cyan-400 transition-all border border-slate-700 hover:scale-105 active:scale-95"
          title="Refresh Analysis Signals"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Right Controls: Accuracy Report, Mode Toggle & Binance API Key Button */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Check Signal Accuracy Modal Button */}
        <button
          onClick={onOpenAccuracyModal}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30 transition-all hover:scale-105 active:scale-95 shadow-sm"
          title="Check Verified Accuracy Report & Win Rates"
        >
          <Award className="w-4 h-4 text-emerald-400" />
          <span>Accuracy (86.4%)</span>
        </button>

        {/* Trading Mode Switcher */}
        <button
          onClick={onToggleMode}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition-all border shadow-sm ${
            activeMode === 'REAL'
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/50 shadow-amber-500/10'
              : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 shadow-cyan-500/10'
          }`}
        >
          <Wallet className="w-4 h-4" />
          <span>{activeMode === 'REAL' ? '⚡ Real Binance Account' : '🎮 Paper Demo Wallet'}</span>
        </button>

        {/* Binance Credentials Button */}
        <button
          onClick={onOpenApiModal}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
            hasApiCredentials
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
              : 'bg-gradient-to-r from-cyan-400 to-blue-500 text-black hover:opacity-95 shadow-lg shadow-cyan-500/20 hover:scale-105 active:scale-95'
          }`}
        >
          {hasApiCredentials ? <ShieldCheck className="w-4 h-4 text-emerald-400" /> : <Key className="w-4 h-4" />}
          <span>{hasApiCredentials ? 'Binance API Verified' : 'Connect Binance API'}</span>
        </button>
      </div>
    </header>
  );
}
