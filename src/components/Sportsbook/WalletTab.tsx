import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CreditCard, QrCode, ArrowUpRight, History, ShieldCheck } from 'lucide-react';
import { playClick, playWin } from '../../utils/audio';
import { SportsbookTx } from './SportsbookTypes';

interface WalletTabProps {
  walletBalance: number;
  username: string;
  vipLevel: string;
  transactions: SportsbookTx[];
  onDeposit: (amount: number) => void;
  onWithdraw: (amount: number) => boolean; // returns true if successful
}

export default function WalletTab({
  walletBalance,
  username,
  vipLevel,
  transactions,
  onDeposit,
  onWithdraw
}: WalletTabProps) {
  const [activeSubView, setActiveSubView] = useState<'deposit' | 'withdraw'>('deposit');
  const [customAmount, setCustomAmount] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<'upi' | 'imps' | 'crypto'>('upi');
  const [isProcessing, setIsProcessing] = useState(false);
  const [txSuccessInfo, setTxSuccessInfo] = useState<{ type: string; amt: number } | null>(null);

  const handleFastSelect = (val: number) => {
    playClick();
    setCustomAmount(String(val));
  };

  const handleAction = () => {
    playClick();
    const amt = parseFloat(customAmount);
    if (!amt || amt <= 0) {
      alert("Please enter a valid amount!");
      return;
    }

    if (activeSubView === 'withdraw' && amt > walletBalance) {
      alert("Insufficient balance to execute this withdrawal!");
      return;
    }

    setIsProcessing(true);

    // Simulate luxury instant blockchain or UPI settlement delay
    setTimeout(() => {
      setIsProcessing(false);
      if (activeSubView === 'deposit') {
        onDeposit(amt);
        playWin();
        setTxSuccessInfo({ type: 'deposit', amt });
      } else {
        const success = onWithdraw(amt);
        if (success) {
          playWin();
          setTxSuccessInfo({ type: 'withdraw', amt });
        }
      }
      setCustomAmount('');
    }, 1500);
  };

  return (
    <div className="flex-1 flex flex-col overflow-y-auto no-scrollbar pb-32 px-4">
      
      {/* 1. STUNNING VIP CASINO CREDIT CARD */}
      <div className="relative mt-3 rounded-[26px] bg-gradient-to-br from-[#0A051D] via-[#1E123F] to-[#0A051D] border border-white/10 p-5 shadow-[0_12px_32px_rgba(30,18,63,0.3)] text-white select-none overflow-hidden">
        {/* Glow circle overlay inside card */}
        <div className="absolute top-[-40px] right-[-40px] w-48 h-48 rounded-full bg-[#6C4CF7]/20 blur-3xl" />
        
        <div className="relative z-10 flex flex-col justify-between h-40">
          
          {/* Top Line */}
          <div className="flex justify-between items-start">
            <div>
              <span className="text-[10px] font-black tracking-widest text-[#FFC857] uppercase bg-[#FFC857]/10 px-2.5 py-0.8 rounded-full border border-[#FFC857]/20">
                👑 ADANI VIP CLUB
              </span>
              <p className="text-[9px] font-bold text-white/50 tracking-wide mt-1.5 uppercase">Premium Holder</p>
              <h3 className="text-sm font-black tracking-tight text-white mt-0.5">{username}</h3>
            </div>
            {/* Hologram card chip simulation */}
            <div className="w-10 h-8 rounded-lg bg-gradient-to-br from-[#FFC857] to-[#FFA114]/80 p-1 flex flex-col justify-between shadow-inner border border-white/10">
              <div className="h-[2px] bg-black/10 w-full rounded" />
              <div className="h-[2px] bg-black/10 w-full rounded" />
              <div className="h-[2px] bg-black/10 w-full rounded" />
            </div>
          </div>

          {/* Card Number / Center design elements */}
          <div className="flex justify-between items-center my-1.5">
            <span className="text-xs font-black font-mono tracking-widest text-white/70">
              4825 •••• •••• 0750
            </span>
            <span className="text-[10px] font-black text-[#6C4CF7] uppercase bg-white px-2 py-0.5 rounded-md shadow-md">
              VISA PLATINUM
            </span>
          </div>

          {/* Bottom Balance Display */}
          <div className="flex justify-between items-end border-t border-white/5 pt-2">
            <div>
              <p className="text-[9px] font-bold text-white/40 uppercase tracking-wider">SECURED NET BALANCE</p>
              <h1 className="text-xl font-black font-mono text-[#28C840] leading-none mt-1">
                ₹{walletBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </h1>
            </div>
            <div className="text-right">
              <span className="text-[8px] font-bold text-white/40 block leading-none">VIP TIER</span>
              <span className="text-[10px] font-black text-amber-300 uppercase block mt-1">{vipLevel}</span>
            </div>
          </div>

        </div>
      </div>

      {/* 2. TRANSACTION PORTALS TAB SWITCHER */}
      <div className="grid grid-cols-2 bg-[#FAFAFA] border border-neutral-100 rounded-2xl p-1 mt-4">
        <button
          onClick={() => { playClick(); setActiveSubView('deposit'); setTxSuccessInfo(null); }}
          className={`h-11 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
            activeSubView === 'deposit' 
              ? 'bg-white text-[#6C4CF7] shadow-[0_4px_12px_rgba(0,0,0,0.03)] border border-neutral-100/50' 
              : 'text-neutral-400 hover:text-neutral-500'
          }`}
        >
          💳 Quick Deposit
        </button>
        <button
          onClick={() => { playClick(); setActiveSubView('withdraw'); setTxSuccessInfo(null); }}
          className={`h-11 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
            activeSubView === 'withdraw' 
              ? 'bg-white text-[#6C4CF7] shadow-[0_4px_12px_rgba(0,0,0,0.03)] border border-neutral-100/50' 
              : 'text-neutral-400 hover:text-neutral-500'
          }`}
        >
          💸 Fast Cashout
        </button>
      </div>

      {/* 3. CORE GATEWAY FORMS AREA */}
      <div className="bg-white border border-neutral-100 rounded-[22px] p-4.5 mt-3.5 shadow-[0_4px_24px_rgba(0,0,0,0.01)] text-left">
        
        <AnimatePresence mode="wait">
          {!txSuccessInfo ? (
            <motion.div
              key="gateway-form"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="space-y-4"
            >
              {/* Payment Methods Carousel Selection */}
              <div>
                <span className="text-[9px] font-black uppercase text-neutral-400 tracking-wider">Select Premium Gateway</span>
                <div className="grid grid-cols-3 gap-2 mt-1.5">
                  {[
                    { id: 'upi', label: 'UPI FAST', icon: '🇮🇳' },
                    { id: 'imps', label: 'IMPS BANK', icon: '🏦' },
                    { id: 'crypto', label: 'CRYPTO', icon: '🪙' }
                  ].map(method => (
                    <button
                      key={method.id}
                      onClick={() => { playClick(); setSelectedMethod(method.id as any); }}
                      className={`h-14 rounded-xl border flex flex-col items-center justify-center transition-all cursor-pointer ${
                        selectedMethod === method.id
                          ? 'border-[#6C4CF7] bg-[#6C4CF7]/5 text-[#6C4CF7]'
                          : 'border-neutral-100 bg-[#FAFAFA] text-neutral-600 hover:border-neutral-200'
                      }`}
                    >
                      <span className="text-base mb-1">{method.icon}</span>
                      <span className="text-[8px] font-black tracking-tighter uppercase">{method.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Amount Input */}
              <div>
                <span className="text-[9px] font-black uppercase text-neutral-400 tracking-wider">
                  {activeSubView === 'deposit' ? 'Enter Deposit Sum' : 'Request Payout Sum'}
                </span>
                
                <div className="relative flex items-center mt-1">
                  <span className="absolute left-4.5 text-base font-black text-neutral-400 font-mono">₹</span>
                  <input
                    type="number"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    placeholder="Enter amount"
                    disabled={isProcessing}
                    className="w-full h-11 border border-neutral-100 bg-[#FAFAFA] pl-9 text-xs font-black text-neutral-900 font-mono rounded-xl focus:border-[#6C4CF7] focus:bg-white outline-none"
                  />
                </div>
              </div>

              {/* Predefined Quick Sum Selector */}
              <div className="grid grid-cols-4 gap-1.5">
                {[500, 1000, 5000, 10000].map(p => (
                  <button
                    key={p}
                    onClick={() => handleFastSelect(p)}
                    disabled={isProcessing}
                    className="h-8 border border-neutral-100 bg-white hover:border-neutral-200 text-[10px] font-black text-neutral-600 rounded-lg cursor-pointer transition-all active:scale-95"
                  >
                    +₹{p.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>

              {/* Action Submit Button */}
              <button
                onClick={handleAction}
                disabled={isProcessing}
                className={`w-full h-11 text-white font-black uppercase tracking-wider text-xs rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md ${
                  isProcessing 
                    ? 'bg-neutral-300 shadow-none' 
                    : activeSubView === 'deposit' 
                      ? 'bg-[#28C840] hover:brightness-105 active:scale-[0.98]' 
                      : 'bg-[#6C4CF7] hover:brightness-105 active:scale-[0.98]'
                }`}
              >
                {isProcessing ? (
                  <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Processing Gateway...</span>
                  </div>
                ) : (
                  <>
                    <span>Confirm {activeSubView === 'deposit' ? 'UPI Deposit' : 'Instant Withdrawal'}</span>
                    <span>→</span>
                  </>
                )}
              </button>

              {/* Shield Protection Line */}
              <div className="flex items-center justify-center gap-1.5 text-neutral-400">
                <ShieldCheck className="w-3.5 h-3.5 text-[#28C840]" />
                <span className="text-[9px] font-bold uppercase tracking-wider">Secured via bank-grade end-to-end SSL</span>
              </div>

            </motion.div>
          ) : (
            <motion.div
              key="gateway-success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-4 text-center space-y-4"
            >
              <div className="w-12 h-12 rounded-full bg-[#28C840]/10 text-[#28C840] flex items-center justify-center text-xl mx-auto">
                ✓
              </div>
              <div>
                <h4 className="text-xs font-black text-neutral-800 uppercase tracking-wider">
                  {txSuccessInfo.type === 'deposit' ? 'Deposit Approved' : 'Payout Dispatched'}
                </h4>
                <p className="text-[11px] text-neutral-500 mt-1 max-w-[220px] mx-auto leading-relaxed">
                  Your transaction of <span className="font-extrabold text-[#28C840]">₹{txSuccessInfo.amt.toLocaleString()}</span> has been securely approved and cataloged.
                </p>
              </div>
              <button
                onClick={() => { playClick(); setTxSuccessInfo(null); }}
                className="px-6 h-9 bg-neutral-900 text-white text-[10px] font-black uppercase tracking-wider rounded-lg transition-transform active:scale-95"
              >
                Done
              </button>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* 4. REAL-TIME ACCOUNT TRANSACTION LEDGER */}
      <div className="mt-5 text-left mb-6">
        <div className="flex items-center gap-2 mb-3 px-1">
          <History className="w-4 h-4 text-neutral-400" />
          <span className="text-xs font-black text-neutral-800 uppercase tracking-wider">Secured Transaction Log</span>
        </div>

        <div className="space-y-2">
          {transactions.map(tx => {
            const isAdd = tx.type === 'deposit' || tx.type === 'bet_payout' || tx.type === 'checkin_bonus' || tx.type === 'promo_bonus';
            return (
              <div
                key={tx.id}
                className="bg-white border border-neutral-100 rounded-xl p-3 flex justify-between items-center shadow-sm"
              >
                <div className="flex flex-col">
                  <span className="text-[10px] font-black text-neutral-800 leading-tight">{tx.description}</span>
                  <span className="text-[8px] font-semibold text-neutral-400 mt-1 uppercase font-mono">{tx.timestamp} • ID: {tx.id.substring(0, 8)}</span>
                </div>
                
                <div className="text-right">
                  <span className={`text-xs font-black font-mono ${isAdd ? 'text-[#28C840]' : 'text-[#FF5C8A]'}`}>
                    {isAdd ? '+' : '-'}₹{tx.amount.toLocaleString()}
                  </span>
                  <span className="text-[8px] font-extrabold bg-emerald-50 text-[#28C840] px-1.5 py-0.2 rounded-md block mt-1 uppercase">
                    {tx.status}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
