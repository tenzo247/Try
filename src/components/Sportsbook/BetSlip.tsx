import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SelectedBet, PlacedBet } from './SportsbookTypes';
import { X, Trash2 } from 'lucide-react';
import { playClick, playWin } from '../../utils/audio';

interface BetSlipProps {
  selectedOdds: SelectedBet[];
  walletBalance: number;
  onClearAll: () => void;
  onRemoveSelection: (id: string) => void;
  onPlaceBet: (stake: number, totalOdds: number, potentialReturn: number) => void;
}

export default function BetSlip({
  selectedOdds,
  walletBalance,
  onClearAll,
  onRemoveSelection,
  onPlaceBet
}: BetSlipProps) {
  const [stakeInput, setStakeInput] = useState('5000');
  const [showSuccessOverlay, setShowSuccessOverlay] = useState(false);
  const [placedAmount, setPlacedAmount] = useState(0);
  const [placedReturn, setPlacedReturn] = useState(0);

  // Auto scroll/adjust when selection count changes
  useEffect(() => {
    if (selectedOdds.length === 0) {
      // Keep state clean
    }
  }, [selectedOdds]);

  if (selectedOdds.length === 0) return null;

  // Calculate total combined odds (multiplicative)
  const totalOdds = parseFloat(
    selectedOdds.reduce((acc, b) => acc * b.odd, 1).toFixed(2)
  );

  const parsedStake = parseFloat(stakeInput) || 0;
  const potentialReturn = parseFloat((parsedStake * totalOdds).toFixed(2));

  const handleQuickAdd = (amt: number) => {
    playClick();
    setStakeInput(prev => {
      const current = parseFloat(prev) || 0;
      return String(current + amt);
    });
  };

  const handleMaxStake = () => {
    playClick();
    setStakeInput(String(Math.floor(walletBalance)));
  };

  const handleSubmitBet = () => {
    playClick();
    if (parsedStake <= 0) {
      alert("Please enter a valid stake amount!");
      return;
    }
    if (parsedStake > walletBalance) {
      alert("Insufficient wallet balance to place this bet! Please deposit funds first.");
      return;
    }

    // Capture values before callback clears states
    setPlacedAmount(parsedStake);
    setPlacedReturn(potentialReturn);
    
    // Execute balance deductions & register placing
    onPlaceBet(parsedStake, totalOdds, potentialReturn);

    // Play victory sound effect
    playWin();
    
    // Trigger gorgeous full screen success screen
    setShowSuccessOverlay(true);
  };

  return (
    <>
      {/* 1. STICKY FLOATING BOTTOM CARD */}
      <motion.div
        initial={{ y: 150, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 150, opacity: 0 }}
        transition={{ type: 'spring', damping: 20, stiffness: 120 }}
        className="absolute bottom-20 inset-x-3.5 md:bottom-6 md:right-6 md:left-auto md:w-[380px] z-40 bg-white/95 backdrop-blur-2xl border border-neutral-100 rounded-[24px] shadow-[0_16px_40px_rgba(108,76,247,0.18)] p-4 select-none overflow-hidden"
      >
        {/* Glow accent bar at top of betslip card */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#6C4CF7] via-[#FF5C8A] to-[#28C840]" />

        {/* Header Row */}
        <div className="flex items-center justify-between pb-2.5 border-b border-neutral-50">
          <div className="flex items-center gap-2">
            <div className="w-5.5 h-5.5 rounded-full bg-[#6C4CF7] text-white flex items-center justify-center text-xs font-black">
              {selectedOdds.length}
            </div>
            <h4 className="text-xs font-black text-neutral-800 uppercase tracking-wider">Bet Slip</h4>
          </div>
          
          <div className="flex items-center gap-3">
            <button
              onClick={() => { playClick(); onClearAll(); }}
              className="flex items-center gap-1 text-[10px] font-black text-neutral-400 hover:text-[#FF5C8A] tracking-wider uppercase transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear All</span>
            </button>
          </div>
        </div>

        {/* Selected Selections Scroll List */}
        <div className="max-h-24 overflow-y-auto no-scrollbar space-y-2 py-2.5">
          {selectedOdds.map(sel => (
            <div 
              key={sel.id}
              className="flex items-center justify-between p-2.5 bg-[#FAFAFA] border border-neutral-100 rounded-xl relative overflow-hidden group"
            >
              <div className="flex flex-col text-left pr-6">
                <span className="text-[8px] font-black uppercase text-[#6C4CF7] tracking-wider">{sel.matchName}</span>
                <span className="text-[11px] font-black text-neutral-800 leading-tight mt-0.5">{sel.selection}</span>
                <span className="text-[9px] text-neutral-400 font-bold mt-0.5">{sel.marketName}</span>
              </div>
              
              <div className="flex items-center gap-3">
                <span className="text-xs font-black font-mono text-neutral-800">{sel.odd.toFixed(2)}</span>
                <button
                  onClick={() => { playClick(); onRemoveSelection(sel.id); }}
                  className="w-5 h-5 rounded-full bg-neutral-200 hover:bg-[#FF5C8A]/10 hover:text-[#FF5C8A] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Stake and Payout Calculations Panel */}
        <div className="border-t border-neutral-50 pt-3 space-y-3 text-left">
          
          {/* Stake Input Field */}
          <div>
            <div className="flex justify-between items-center mb-1 px-0.5">
              <span className="text-[9px] uppercase font-black text-neutral-400 tracking-wider">Stake Amount (₹)</span>
              <span className="text-[9px] font-bold text-neutral-400">Available: ₹{walletBalance.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>
            </div>
            
            <div className="relative flex items-center">
              <span className="absolute left-4.5 text-base font-black text-neutral-400 font-mono">₹</span>
              <input 
                type="number"
                value={stakeInput}
                onChange={(e) => setStakeInput(e.target.value)}
                placeholder="0"
                className="w-full h-11 border border-neutral-100 bg-[#FAFAFA] pl-9 pr-24 text-sm font-black text-neutral-900 font-mono rounded-xl focus:border-[#6C4CF7] focus:bg-white outline-none"
              />
              {/* Max button embedded */}
              <button
                onClick={handleMaxStake}
                className="absolute right-2 h-7 px-3 bg-[#6C4CF7]/10 hover:bg-[#6C4CF7]/15 text-[#6C4CF7] text-[10px] font-black uppercase rounded-lg transition-colors cursor-pointer"
              >
                Max Stake
              </button>
            </div>
          </div>

          {/* Quick Stake Preset Pills */}
          <div className="grid grid-cols-4 gap-1.5">
            {[100, 500, 1000, 5000].map(val => (
              <button
                key={val}
                onClick={() => handleQuickAdd(val)}
                className="h-8 border border-neutral-100 bg-white hover:border-neutral-200 text-[10px] font-black text-neutral-600 rounded-lg cursor-pointer transition-all active:scale-95"
              >
                +{val}
              </button>
            ))}
          </div>

          {/* Financial Totals Board */}
          <div className="bg-[#6C4CF7]/5 border border-[#6C4CF7]/10 rounded-xl p-3 flex justify-between items-center">
            <div>
              <span className="text-[9px] text-neutral-400 font-bold block leading-none">Total Odds</span>
              <span className="text-sm font-black font-mono text-[#6C4CF7] block mt-1">{totalOdds.toFixed(2)}x</span>
            </div>
            <div className="text-right">
              <span className="text-[9px] text-neutral-400 font-bold block leading-none">Potential Profit</span>
              <span className="text-sm font-black font-mono text-[#28C840] block mt-1">₹{potentialReturn.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
            </div>
          </div>

          {/* Core Action Place Bet Button */}
          <button
            onClick={handleSubmitBet}
            className="w-full h-12 bg-gradient-to-r from-[#28C840] to-[#20a432] hover:brightness-105 active:scale-[0.98] text-white font-black uppercase tracking-wider text-xs rounded-xl shadow-[0_6px_20px_rgba(40,200,64,0.3)] flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <span>PLACE STAKE BET</span>
            <span className="text-lg">→</span>
          </button>

        </div>
      </motion.div>

      {/* 2. TRANSACTION SUCCESS FULL SCREEN CHECKMARK OVERLAY */}
      <AnimatePresence>
        {showSuccessOverlay && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[#0A051D]/95 backdrop-blur-lg z-50 flex flex-col items-center justify-center p-6 text-center select-none"
          >
            {/* Ambient purple pulse behind checkmark */}
            <div className="absolute w-56 h-56 bg-[#28C840]/25 rounded-full blur-3xl animate-pulse" />
            
            {/* Circular Green Checkmark Scale animation */}
            <motion.div
              initial={{ scale: 0.4, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', damping: 15 }}
              className="w-20 h-20 bg-[#28C840] text-white rounded-full flex items-center justify-center text-4xl shadow-[0_8px_32px_rgba(40,200,64,0.4)] relative z-10"
            >
              ✓
            </motion.div>

            {/* Success Titles */}
            <motion.h3
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="text-lg font-black text-white uppercase tracking-wider mt-6 z-10"
            >
              Bet Placed Successfully
            </motion.h3>
            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.15 }}
              className="text-xs text-white/50 mt-1 max-w-[220px] leading-relaxed z-10"
            >
              Your sports stake ticket has been locked & secured with the main ledger.
            </motion.p>

            {/* Receipt Summary Grid */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="w-full max-w-[280px] bg-white/5 border border-white/10 rounded-2xl p-4 mt-6 space-y-2 text-xs font-bold text-white text-left z-10"
            >
              <div className="flex justify-between">
                <span className="text-white/40">Total Stake:</span>
                <span className="font-mono">₹{placedAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/40">Combined Odds:</span>
                <span className="font-mono text-[#6C4CF7]">{totalOdds}x</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-white/5">
                <span className="text-white/40">Potential Return:</span>
                <span className="font-mono text-[#28C840]">₹{placedReturn.toLocaleString()}</span>
              </div>
            </motion.div>

            {/* Back button */}
            <motion.button
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.25 }}
              onClick={() => {
                playClick();
                setShowSuccessOverlay(false);
                onClearAll();
              }}
              className="mt-8 px-8 h-11 bg-white text-neutral-950 text-xs font-black uppercase tracking-wider rounded-xl shadow-md cursor-pointer hover:brightness-105 active:scale-95 transition-all z-10"
            >
              Dismiss Receipt
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
