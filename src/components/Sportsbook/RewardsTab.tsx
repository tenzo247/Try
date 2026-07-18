import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Gift, Zap, Crown, Award, ChevronRight } from 'lucide-react';
import { playClick, playWin } from '../../utils/audio';

interface RewardsTabProps {
  onClaimReward: (amt: number) => void;
  hasClaimedToday: boolean;
}

export default function RewardsTab({ onClaimReward, hasClaimedToday }: RewardsTabProps) {
  const [streakClaimed, setStreakClaimed] = useState(hasClaimedToday);
  const [animateCelebration, setAnimateCelebration] = useState(false);

  const handleClaim = () => {
    if (streakClaimed) return;
    playClick();
    
    // Animate local claim actions
    setAnimateCelebration(true);
    setTimeout(() => {
      onClaimReward(250); // Give real ₹250
      setStreakClaimed(true);
      playWin();
    }, 1200);

    // End celebration overlay
    setTimeout(() => {
      setAnimateCelebration(false);
    }, 4000);
  };

  return (
    <div className="flex-1 flex flex-col overflow-y-auto no-scrollbar pb-32 px-4">
      
      {/* 1. ELITE PLATINUM LOYALTY CARD */}
      <div className="relative mt-3 rounded-[26px] bg-gradient-to-br from-[#120C1F] via-[#2D1B4E] to-[#120C1F] border border-amber-500/20 p-5 text-white select-none overflow-hidden shadow-lg text-left">
        {/* Ambient golden dust overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,200,87,0.15),transparent)]" />
        
        <div className="relative z-10 space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-[#FFC857]" />
              <span className="text-xs font-black uppercase tracking-wider text-[#FFC857]">PLATINUM ELITE CLUB</span>
            </div>
            <span className="text-[9px] bg-amber-500/10 border border-amber-500/30 text-amber-300 font-extrabold px-2 py-0.5 rounded-full uppercase tracking-widest">VVIP VIP</span>
          </div>

          <div>
            <p className="text-[10px] font-bold text-white/50 uppercase tracking-wider">Next Tier Milestone Progress</p>
            <div className="flex items-end justify-between mt-1">
              <h3 className="text-sm font-black text-white leading-none">VIP level 4 → level 5</h3>
              <span className="text-xs font-black font-mono text-[#FFC857]">84% Completed</span>
            </div>

            {/* Premium Gold Progress Bar */}
            <div className="h-2 w-full bg-white/10 rounded-full mt-2 overflow-hidden border border-white/5 relative">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: '84%' }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
                className="h-full bg-gradient-to-r from-[#FFC857] via-[#FFA114] to-[#FFC857]"
              />
            </div>
            
            <p className="text-[9px] text-white/40 font-semibold leading-relaxed mt-2.5">
              Accumulate <span className="text-white font-bold">₹15,000</span> additional turn-over bets to unlock lifetime daily cashback of 1.5%.
            </p>
          </div>
        </div>
      </div>

      {/* 2. INTERACTIVE DAILY STREAK CHEST */}
      <div className="bg-white border border-neutral-100 rounded-[22px] p-4.5 mt-4.5 shadow-[0_4px_24px_rgba(0,0,0,0.015)] text-left">
        <div className="flex items-center justify-between pb-3 border-b border-neutral-50 mb-4">
          <div className="flex items-center gap-1.5">
            <Gift className="w-4 h-4 text-[#FF5C8A]" />
            <span className="text-xs font-black text-neutral-800 uppercase tracking-wider">Daily Rewards Streak</span>
          </div>
          <span className="text-[9px] font-black uppercase bg-[#6C4CF7]/10 text-[#6C4CF7] px-2 py-0.5 rounded-md">100% Guaranteed</span>
        </div>

        {/* 7 Days Grid */}
        <div className="grid grid-cols-7 gap-1.5">
          {[
            { day: 1, reward: '₹50', claimed: true, claimable: false },
            { day: 2, reward: '₹250', claimed: streakClaimed, claimable: !streakClaimed },
            { day: 3, reward: '₹100', claimed: false, claimable: false },
            { day: 4, reward: '₹150', claimed: false, claimable: false },
            { day: 5, reward: '₹200', claimed: false, claimable: false },
            { day: 6, reward: '₹300', claimed: false, claimable: false },
            { day: 7, reward: '🔥 Mystery', claimed: false, claimable: false }
          ].map(d => {
            return (
              <button
                key={d.day}
                onClick={d.claimable ? handleClaim : undefined}
                disabled={!d.claimable}
                className={`relative flex flex-col items-center justify-between py-3 rounded-xl border transition-all select-none ${
                  d.claimed
                    ? 'bg-neutral-50 border-neutral-100 text-neutral-400'
                    : d.claimable
                      ? 'bg-gradient-to-br from-white to-[#6C4CF7]/5 border-[#6C4CF7] text-[#6C4CF7] shadow-[0_4px_12px_rgba(108,76,247,0.15)] scale-[1.03] animate-pulse cursor-pointer'
                      : 'bg-[#FAFAFA] border-neutral-100 text-neutral-500 hover:border-neutral-200'
                }`}
              >
                <span className="text-[9px] font-black uppercase leading-none">D{d.day}</span>
                <span className="text-base my-2">{d.claimed ? '🎁' : d.day === 7 ? '👑' : '📦'}</span>
                <span className="text-[8px] font-black tracking-tight">{d.reward}</span>
                
                {d.claimed && (
                  <div className="absolute inset-0 bg-neutral-100/30 rounded-xl flex items-center justify-center">
                    <span className="text-xs bg-[#28C840] text-white w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-bold">✓</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Dynamic Claim CTA message box */}
        {!streakClaimed ? (
          <div className="mt-4 bg-[#6C4CF7]/5 border border-dashed border-[#6C4CF7]/20 rounded-xl p-3 flex justify-between items-center">
            <div>
              <span className="text-[10px] font-black text-[#6C4CF7] block uppercase">Claim Day 2 Chest</span>
              <span className="text-[9px] text-neutral-400 font-bold block mt-0.5">Collect your instant free bonus of ₹250!</span>
            </div>
            <button
              onClick={handleClaim}
              className="h-8 px-4 bg-[#6C4CF7] text-white text-[10px] font-black uppercase rounded-lg shadow-sm hover:brightness-105 active:scale-95 cursor-pointer transition-transform"
            >
              Claim Chest
            </button>
          </div>
        ) : (
          <div className="mt-4 bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-center">
            <span className="text-[10px] font-black text-[#28C840] block uppercase">All Claimable Rewards Secured</span>
            <span className="text-[9px] text-neutral-400 font-bold block mt-0.5">Come back tomorrow to unlock Day 3 and collect more cash!</span>
          </div>
        )}
      </div>

      {/* 3. PREMIUM VIP PERK LIST */}
      <div className="mt-5 text-left mb-6">
        <div className="flex items-center gap-2 mb-3 px-1">
          <Award className="w-4 h-4 text-[#FFC857]" />
          <span className="text-xs font-black text-neutral-800 uppercase tracking-wider">Active VIP Member Perks</span>
        </div>

        <div className="space-y-3">
          {[
            { title: 'Instant Withdrawals Secured', desc: 'All cashouts are routed through tier-1 fast UPI channels, completing in <90 seconds.', icon: <Zap className="w-4 h-4" />, color: 'bg-amber-100 text-amber-600' },
            { title: 'Personal VIP Concierge Host', desc: 'Your dedicated casino liaison is online 24/7. Access them instantly in the profile desk chat.', icon: <Crown className="w-4 h-4" />, color: 'bg-purple-100 text-[#6C4CF7]' },
            { title: 'Accumulated Odds Booster', desc: 'Enjoy an automatic 3% multiplier boost automatically integrated onto multi-selection slips.', icon: <Gift className="w-4 h-4" />, color: 'bg-rose-100 text-[#FF5C8A]' }
          ].map((perk, i) => (
            <div key={i} className="bg-white border border-neutral-100 rounded-2xl p-4 flex gap-3.5 items-start shadow-sm">
              <div className={`w-8 h-8 rounded-xl ${perk.color} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                {perk.icon}
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-black text-neutral-800 tracking-tight">{perk.title}</h4>
                <p className="text-[10px] text-neutral-400 font-medium leading-relaxed">{perk.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. CLAIM SUCCESS CELEBRATION OVERLAY */}
      <AnimatePresence>
        {animateCelebration && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[#0A051D]/95 backdrop-blur-md z-50 flex flex-col items-center justify-center p-6 text-center select-none"
          >
            {/* Spinning background rays */}
            <div className="absolute w-72 h-72 rounded-full bg-[radial-gradient(circle_at_center,rgba(255,200,87,0.2),transparent)] animate-pulse" />
            
            <motion.div
              initial={{ scale: 0.3, y: -50 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: 'spring', damping: 10 }}
              className="text-6xl mb-4"
            >
              👑
            </motion.div>

            <motion.h3
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-xl font-black text-white uppercase tracking-wider"
            >
              Claim Successful!
            </motion.h3>
            
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-sm font-black font-mono text-[#FFC857] mt-2 text-2xl"
            >
              +₹250.00
            </motion.p>
            
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-xs text-white/50 mt-2 max-w-[200px] leading-relaxed"
            >
              The daily check-in bonus has been deposited directly into your secure wallet.
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
