import React, { useState, useEffect } from 'react';
import { ShoppingCart, ArrowUpRight, ArrowDownRight, DollarSign, CheckCircle, AlertTriangle, Tag, Zap, Wallet, TrendingUp, ArrowDownLeft } from 'lucide-react';

export default function TradePanel({ symbol, currentPrice, suggestedLimitPrice, activeMode, paperSummary, onExecutePaperTrade, onExecuteRealTrade, hasApiCredentials }) {
  const [side, setSide] = useState('BUY');
  const [orderType, setOrderType] = useState('LIMIT'); // LIMIT or MARKET
  const [limitPriceInput, setLimitPriceInput] = useState('');
  const [usdtAmount, setUsdtAmount] = useState(100);
  const [activeTab, setActiveTab] = useState('TRADE'); // TRADE, POSITIONS, HISTORY
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  const quickAmounts = [25, 50, 100, 250, 500];

  // Check if there is an active position for the current symbol in paper trading
  const activePosition = paperSummary?.positions?.find(p => p.symbol === symbol);

  // Update limit price input when current price / suggested limit changes
  useEffect(() => {
    if (suggestedLimitPrice > 0) {
      setLimitPriceInput(suggestedLimitPrice.toString());
    } else if (currentPrice > 0) {
      setLimitPriceInput(currentPrice.toString());
    }
  }, [suggestedLimitPrice, currentPrice]);

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    const execPrice = orderType === 'LIMIT' && parseFloat(limitPriceInput) > 0 ? parseFloat(limitPriceInput) : currentPrice;
    if (!execPrice || execPrice <= 0) return;
    setStatusMsg(null);
    setLoading(true);

    try {
      if (activeMode === 'PAPER') {
        const res = await onExecutePaperTrade({
          symbol,
          side,
          price: execPrice,
          usdtAmount: parseFloat(usdtAmount),
        });
        if (res.success) {
          setStatusMsg({ type: 'success', text: `Paper ${orderType} ${side} order executed for ${symbol} @ $${execPrice}!` });
        } else {
          setStatusMsg({ type: 'error', text: res.error || 'Execution failed.' });
        }
      } else {
        // Real Binance Spot Order
        if (!hasApiCredentials) {
          setStatusMsg({ type: 'error', text: 'Binance API Credentials required for real spot orders.' });
          setLoading(false);
          return;
        }

        const quantity = parseFloat(usdtAmount) / execPrice;
        const res = await onExecuteRealTrade({
          symbol,
          side,
          orderType,
          quantity,
          price: orderType === 'LIMIT' ? execPrice : undefined
        });
        if (res.success) {
          setStatusMsg({ type: 'success', text: `Binance Spot ${orderType} ${side} order placed successfully!` });
        } else {
          setStatusMsg({ type: 'error', text: res.error || 'Failed to place Binance order.' });
        }
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message || 'Execution error.' });
    } finally {
      setLoading(false);
    }
  };

  const activePrice = orderType === 'LIMIT' && parseFloat(limitPriceInput) > 0 ? parseFloat(limitPriceInput) : currentPrice;

  // Calculate Sell metrics
  const initialUsedUsdt = activePosition ? activePosition.totalCost : parseFloat(usdtAmount || 100);
  const entryAvgPrice = activePosition ? activePosition.avgPrice : (currentPrice * 0.98); // fallback
  const estimatedWithdrawalUsdt = activePosition ? (activePosition.quantity * activePrice) : (parseFloat(usdtAmount || 100) * (activePrice / Math.max(1, entryAvgPrice)));
  const estimatedProfitUsdt = estimatedWithdrawalUsdt - initialUsedUsdt;
  const estimatedProfitPct = initialUsedUsdt > 0 ? (estimatedProfitUsdt / initialUsedUsdt) * 100 : 0;

  return (
    <div className="glass-panel p-6 h-full flex flex-col justify-between border border-slate-800">
      <div>
        {/* Header Tabs */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3.5 mb-4">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-4 h-4 text-cyan-400" />
            <h3 className="text-xs font-black text-white uppercase tracking-wider">
              {activeMode === 'PAPER' ? 'Simulated Order' : 'Binance Spot Order'}
            </h3>
          </div>

          <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800 text-xs font-mono font-bold">
            <button
              onClick={() => setActiveTab('TRADE')}
              className={`px-3 py-1 rounded-lg transition-all ${activeTab === 'TRADE' ? 'bg-cyan-400 text-black shadow' : 'text-gray-400 hover:text-white'}`}
            >
              Order
            </button>
            <button
              onClick={() => setActiveTab('POSITIONS')}
              className={`px-3 py-1 rounded-lg transition-all ${activeTab === 'POSITIONS' ? 'bg-cyan-400 text-black shadow' : 'text-gray-400 hover:text-white'}`}
            >
              Positions ({paperSummary?.positions?.length || 0})
            </button>
            <button
              onClick={() => setActiveTab('HISTORY')}
              className={`px-3 py-1 rounded-lg transition-all ${activeTab === 'HISTORY' ? 'bg-cyan-400 text-black shadow' : 'text-gray-400 hover:text-white'}`}
            >
              Log
            </button>
          </div>
        </div>

        {/* Tab 1: Trade Execution */}
        {activeTab === 'TRADE' && (
          <form onSubmit={handleOrderSubmit} className="space-y-4">
            {/* BUY vs SELL Side Toggle */}
            <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-950 border border-slate-800">
              <button
                type="button"
                onClick={() => setSide('BUY')}
                className={`py-2 rounded-xl font-extrabold text-xs uppercase flex items-center justify-center gap-1.5 transition-all ${
                  side === 'BUY'
                    ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/25 scale-[1.02]'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <ArrowUpRight className="w-4 h-4" /> BUY {symbol.replace('USDT', '')}
              </button>
              <button
                type="button"
                onClick={() => setSide('SELL')}
                className={`py-2 rounded-xl font-extrabold text-xs uppercase flex items-center justify-center gap-1.5 transition-all ${
                  side === 'SELL'
                    ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/25 scale-[1.02]'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <ArrowDownRight className="w-4 h-4" /> SELL {symbol.replace('USDT', '')}
              </button>
            </div>

            {/* Order Type Toggle: LIMIT vs MARKET */}
            <div className="flex items-center justify-between gap-2 p-1 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono font-bold">
              <button
                type="button"
                onClick={() => setOrderType('LIMIT')}
                className={`flex-1 py-1.5 rounded-lg transition-all flex items-center justify-center gap-1 ${
                  orderType === 'LIMIT' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50' : 'text-gray-400 hover:text-white'
                }`}
              >
                <Tag className="w-3.5 h-3.5" /> LIMIT Order
              </button>
              <button
                type="button"
                onClick={() => setOrderType('MARKET')}
                className={`flex-1 py-1.5 rounded-lg transition-all flex items-center justify-center gap-1 ${
                  orderType === 'MARKET' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50' : 'text-gray-400 hover:text-white'
                }`}
              >
                <Zap className="w-3.5 h-3.5" /> MARKET Order
              </button>
            </div>

            {/* Price Input Field */}
            {orderType === 'LIMIT' && (
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-amber-400 font-extrabold uppercase tracking-wider flex items-center gap-1">
                    {side === 'SELL' ? '💡 Selling Limit Price' : '💡 Buying Limit Price'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setLimitPriceInput(suggestedLimitPrice ? suggestedLimitPrice.toString() : currentPrice.toString())}
                    className="text-cyan-400 hover:underline font-mono text-[11px]"
                  >
                    Reset Price
                  </button>
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-amber-400 font-mono font-bold">$</span>
                  <input
                    type="number"
                    step="any"
                    value={limitPriceInput}
                    onChange={(e) => setLimitPriceInput(e.target.value)}
                    className="glass-input w-full pl-8 font-mono text-sm font-extrabold text-amber-300 border-amber-500/40"
                    required
                  />
                </div>
              </div>
            )}

            {/* USDT Amount Input if BUY mode */}
            {side === 'BUY' && (
              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-gray-300 font-extrabold uppercase tracking-wider">USDT Used Amount</span>
                  <span className="text-gray-400 font-mono text-[11px]">
                    Wallet: <b className="text-cyan-300 font-bold">${paperSummary?.usdtBalance?.toLocaleString() || '10,000'}</b>
                  </span>
                </div>
                <div className="relative">
                  <DollarSign className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-cyan-400 font-bold" />
                  <input
                    type="number"
                    min="5"
                    step="5"
                    value={usdtAmount}
                    onChange={(e) => setUsdtAmount(e.target.value)}
                    className="glass-input w-full pl-9 font-mono text-sm font-extrabold"
                    required
                  />
                </div>
                <div className="flex items-center gap-2 mt-2">
                  {quickAmounts.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setUsdtAmount(amt)}
                      className={`flex-1 py-1.5 rounded-xl text-xs font-mono font-bold transition-all border ${
                        usdtAmount === amt
                          ? 'bg-cyan-500/25 border-cyan-400 text-cyan-300 shadow'
                          : 'bg-slate-900 border-slate-800 text-gray-400 hover:border-slate-700 hover:text-white'
                      }`}
                    >
                      ${amt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Detailed Sell Profit & Withdrawal Summary Breakdown (NEW FEATURE!) */}
            {side === 'SELL' && (
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2.5 font-mono text-xs">
                <div className="flex justify-between items-center text-gray-300 border-b border-slate-900 pb-2">
                  <span className="flex items-center gap-1 text-amber-400 font-bold">
                    <Tag className="w-3.5 h-3.5" /> Selling Limit Price:
                  </span>
                  <span className="text-amber-300 font-black text-sm">${activePrice?.toLocaleString()}</span>
                </div>

                <div className="flex justify-between items-center text-gray-400">
                  <span>Capital Used Amount:</span>
                  <span className="text-white font-bold">${initialUsedUsdt?.toFixed(2)} USDT</span>
                </div>

                <div className="flex justify-between items-center text-gray-400">
                  <span>Net Estimated Profit:</span>
                  <span className={`font-black ${estimatedProfitUsdt >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {estimatedProfitUsdt >= 0 ? '+' : ''}${estimatedProfitUsdt?.toFixed(2)} ({estimatedProfitPct >= 0 ? '+' : ''}{estimatedProfitPct?.toFixed(2)}%)
                  </span>
                </div>

                <div className="flex justify-between items-center pt-2 border-t border-slate-900 text-sm">
                  <span className="font-extrabold text-cyan-400 flex items-center gap-1">
                    <Wallet className="w-4 h-4 text-cyan-400" /> Withdrawal Return USDT:
                  </span>
                  <span className="font-black text-emerald-300 text-base">${estimatedWithdrawalUsdt?.toFixed(2)} USDT</span>
                </div>
              </div>
            )}

            {/* Order Price & Coin Estimate Summary for BUY */}
            {side === 'BUY' && (
              <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 text-xs font-mono space-y-1.5">
                <div className="flex justify-between text-gray-400">
                  <span>{orderType} Exec Price:</span>
                  <span className="text-amber-300 font-extrabold">${activePrice?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-gray-400">
                  <span>Est. Coin Qty:</span>
                  <span className="text-cyan-300 font-extrabold">
                    {activePrice > 0 ? (usdtAmount / activePrice).toFixed(6) : 0} {symbol.replace('USDT', '')}
                  </span>
                </div>
              </div>
            )}

            {statusMsg && (
              <div
                className={`p-3 rounded-xl text-xs flex items-center gap-2 border ${
                  statusMsg.type === 'success' ? 'bg-emerald-950/50 border-emerald-500/50 text-emerald-300' : 'bg-rose-950/50 border-rose-500/50 text-rose-300'
                }`}
              >
                {statusMsg.type === 'success' ? <CheckCircle className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
                <span className="font-semibold">{statusMsg.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3.5 rounded-xl font-black text-xs uppercase tracking-wider transition-all shadow-xl ${
                side === 'BUY'
                  ? 'bg-gradient-to-r from-emerald-400 to-teal-400 text-black hover:opacity-90 shadow-emerald-500/20 hover:scale-[1.02]'
                  : 'bg-gradient-to-r from-rose-500 to-red-600 text-white hover:opacity-90 shadow-rose-500/20 hover:scale-[1.02]'
              } disabled:opacity-50`}
            >
              {loading ? 'Executing Order...' : `Confirm ${side === 'SELL' ? 'SELL & Withdraw USDT' : 'BUY ' + symbol}`}
            </button>
          </form>
        )}

        {/* Tab 2: Active Positions */}
        {activeTab === 'POSITIONS' && (
          <div className="space-y-3 font-mono text-xs max-h-[300px] overflow-y-auto">
            {!paperSummary?.positions || paperSummary.positions.length === 0 ? (
              <div className="p-8 text-center text-gray-400 font-sans text-xs">
                No active positions. Execute a BUY hit to open a position!
              </div>
            ) : (
              paperSummary.positions.map((pos) => (
                <div key={pos.symbol} className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="font-sans font-extrabold text-white block text-sm">{pos.symbol}</span>
                    <span className="text-[11px] text-gray-400">Entry: ${pos.avgPrice?.toFixed(2)}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-cyan-300 font-bold block">{pos.quantity?.toFixed(4)} Coins</span>
                    <span className="text-[11px] text-gray-400">${pos.totalCost?.toFixed(2)} USDT</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 3: Order History Log */}
        {activeTab === 'HISTORY' && (
          <div className="space-y-2 font-mono text-xs max-h-[300px] overflow-y-auto">
            {!paperSummary?.tradeHistory || paperSummary.tradeHistory.length === 0 ? (
              <div className="p-8 text-center text-gray-400 font-sans text-xs">
                No order history recorded yet.
              </div>
            ) : (
              paperSummary.tradeHistory.map((item) => (
                <div key={item.id} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${item.side === 'BUY' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                      {item.side}
                    </span>
                    <span className="font-bold text-gray-200">{item.symbol}</span>
                  </div>
                  <div className="text-right text-[11px]">
                    <span className="text-white font-bold block">${item.price?.toFixed(2)}</span>
                    <span className="text-gray-400">${item.totalUsdt?.toFixed(2)} USDT</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="mt-5 pt-3 border-t border-slate-800/80 text-[11px] text-gray-400 flex items-center justify-between">
        <span>Mode: <b className="text-cyan-300 font-bold">{activeMode}</b></span>
        <span>Wallet: <b className="text-emerald-400 font-bold">${paperSummary?.usdtBalance?.toLocaleString() || '10,000'}</b></span>
      </div>
    </div>
  );
}
