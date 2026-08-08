import React, { useState } from 'react';
import { X, ShieldCheck, Key, Lock, AlertCircle, Wallet } from 'lucide-react';

export default function AccountModal({ isOpen, onClose, onSaveCredentials, onVerifyAccount, credentials, accountInfo }) {
  const [apiKey, setApiKey] = useState(credentials.apiKey || '');
  const [apiSecret, setApiSecret] = useState(credentials.apiSecret || '');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleTestAndSave = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const res = await onVerifyAccount(apiKey, apiSecret);
      if (res.success) {
        onSaveCredentials(apiKey, apiSecret);
        setSuccessMsg('Binance API Key verified and saved successfully!');
      } else {
        setErrorMsg(res.error || 'Failed to verify Binance API credentials.');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Verification request failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setApiKey('');
    setApiSecret('');
    onSaveCredentials('', '');
    setSuccessMsg('Credentials removed.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="glass-card w-full max-w-lg p-6 relative border border-cyan-500/30 shadow-2xl animate-in fade-in zoom-in duration-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-gray-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 flex items-center justify-center">
            <Key className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Binance Account API Credentials</h3>
            <p className="text-xs text-gray-400">Connect your Binance account for live balances & spot trading</p>
          </div>
        </div>

        {/* Security Warning Notice */}
        <div className="mb-5 p-3 rounded-xl bg-amber-950/40 border border-amber-800/60 text-xs text-amber-200 flex items-start gap-2.5">
          <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>
            <b>Security Notice:</b> Create an API Key on Binance with <b>Read-Only</b> or <b>Spot Trading</b> enabled.
            Keep <b>Withdrawals DISABLED</b> for security. Keys are stored locally on your device.
          </span>
        </div>

        {/* Form Input */}
        <form onSubmit={handleTestAndSave} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-1">
              Binance API Key
            </label>
            <input
              type="text"
              placeholder="e.g. 6x9f... (Paste your Binance API Key)"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="glass-input w-full font-mono text-xs"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-300 uppercase tracking-wider mb-1">
              Binance Secret Key
            </label>
            <input
              type="password"
              placeholder="Paste your Binance Secret Key"
              value={apiSecret}
              onChange={(e) => setApiSecret(e.target.value)}
              className="glass-input w-full font-mono text-xs"
              required
            />
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-800/80 text-xs text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-800/80 text-xs text-emerald-300 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-400" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Account Balances Display if Verified */}
          {accountInfo && accountInfo.success && (
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs">
              <h4 className="font-bold text-gray-300 mb-2 flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-cyan-400" /> Active Verified Balances
              </h4>
              <div className="grid grid-cols-2 gap-2 max-h-28 overflow-y-auto font-mono">
                {accountInfo.balances.map((b) => (
                  <div key={b.asset} className="p-1.5 rounded bg-slate-800/60 flex justify-between">
                    <span className="font-bold text-cyan-300">{b.asset}</span>
                    <span className="text-gray-200">{floatFormat(b.free)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            {credentials.apiKey && (
              <button
                type="button"
                onClick={handleClear}
                className="px-4 py-2 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-950/40 border border-rose-800/50 transition-colors"
              >
                Disconnect API
              </button>
            )}

            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 to-blue-600 text-black hover:opacity-90 transition-all shadow-lg shadow-cyan-500/20 disabled:opacity-50"
            >
              {loading ? 'Verifying Binance API...' : 'Verify & Save Credentials'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function floatFormat(val) {
  const num = parseFloat(val);
  return num > 1 ? num.toFixed(2) : num.toFixed(4);
}
