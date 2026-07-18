import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile, Transaction } from '../types';
import { Coins, HelpCircle, Gift, Sparkles, Trophy, Flame, ChevronRight, Share2, Timer } from 'lucide-react';

interface LuckyWheelTabProps {
  user: UserProfile;
  onUpdateUser: (updatedUser: UserProfile) => void;
  onAddTransaction: (tx: Transaction) => void;
  globalSettings?: any;
}

interface WheelSegment {
  label: string;
  value: number;
  type: 'cash' | 'bonus' | 'jackpot' | 'exp' | 'try_again';
  color: string;
}

export default function LuckyWheelTab({ user, onUpdateUser, onAddTransaction, globalSettings }: LuckyWheelTabProps) {
  const [spinning, setSpinning] = useState<boolean>(false);
  const [prizeResult, setPrizeResult] = useState<WheelSegment | null>(null);
  const [spinAngle, setSpinAngle] = useState<number>(0);
  const [lastSpinTime, setLastSpinTime] = useState<number>(0);

  const segments: WheelSegment[] = [
    { label: '₹150 CASH', value: 150, type: 'cash', color: '#111111' },
    { label: '+25 VIP EXP', value: 25, type: 'exp', color: '#161616' },
    { label: '₹500 BONUS', value: 500, type: 'bonus', color: '#047857' },
    { label: 'TRY AGAIN', value: 0, type: 'try_again', color: '#050505' },
    { label: '₹1,000 CASH', value: 1000, type: 'cash', color: '#111111' },
    { label: '+50 VIP EXP', value: 50, type: 'exp', color: '#161616' },
    { label: 'MEGA ₹5,000', value: 5000, type: 'cash', color: '#10B981' },
    { label: '₹200 BONUS', value: 200, type: 'bonus', color: '#047857' }
  ];

  const getOutcomeMode = (): 'standard' | 'force_win' | 'force_loss' => {
    if (user?.rigged_loss_active) {
      if (Math.random() < 0.85) {
        return 'force_loss';
      }
    }
    const localGameMode = localStorage.getItem('game_outcome_control_wheel');
    if (localGameMode && ['standard', 'force_win', 'force_loss'].includes(localGameMode)) {
      return localGameMode as any;
    }
    
    const propGameMode = globalSettings?.game_outcome_control_wheel;
    if (propGameMode && ['standard', 'force_win', 'force_loss'].includes(propGameMode)) {
      return propGameMode;
    }

    const localGlobalMode = localStorage.getItem('game_outcome_control');
    if (localGlobalMode && ['standard', 'force_win', 'force_loss'].includes(localGlobalMode)) {
      return localGlobalMode as any;
    }

    const propGlobalMode = globalSettings?.game_outcome_control;
    if (propGlobalMode && ['standard', 'force_win', 'force_loss'].includes(propGlobalMode)) {
      return propGlobalMode;
    }

    return 'standard';
  };

  const handleSpin = () => {
    if (spinning) return;

    // Daily limit check - can override for rich engagement! Or make it cost 500 INR to spin if they want to pay!
    const cooldownMs = 120000; // 2 minute cooldown in sandbox mode so they don't have to wait 24 hrs
    const now = Date.now();
    if (now - lastSpinTime < cooldownMs) {
      alert("Hold on high roller! Your Fortune Wheel is super-charging. Wait a short bit or invite 1 friend to bypass cooldown!");
      return;
    }

    setSpinning(true);
    setPrizeResult(null);

    // Pick segment using active outcome mode
    const mode = getOutcomeMode();
    let luckyIndex = Math.floor(Math.random() * segments.length);
    if (mode === 'force_win') {
      // Force to MEGA ₹5,000 (index 6) or ₹1,000 CASH (index 4) or ₹500 BONUS (index 2)
      const winningIndices = [2, 4, 6];
      luckyIndex = winningIndices[Math.floor(Math.random() * winningIndices.length)];
    } else if (mode === 'force_loss') {
      // Force to TRY AGAIN (index 3)
      luckyIndex = 3;
    }
    const targetSegment = segments[luckyIndex];

    // Compute rotation angles
    // 360 degrees / 8 segments = 45 degrees per segment
    const segmentAngle = 45;
    // Align index correctly to top pointer (subtracting offset)
    const targetAngle = 360 - (luckyIndex * segmentAngle) - (segmentAngle / 2);
    // Find current completed turns
    const currentRotations = Math.floor(spinAngle / 360);
    // Add multiple full turns plus target offset for 100% accurate, continuous land every time
    const totalRotation = (currentRotations + 7) * 360 + targetAngle;

    setSpinAngle(totalRotation);

    setTimeout(() => {
      setSpinning(false);
      setPrizeResult(targetSegment);
      setLastSpinTime(now);

      // Distribute rewards state
      let updated = { ...user };
      let logsDesc = '';

      if (targetSegment.type === 'cash') {
        updated.walletBalance += targetSegment.value;
        logsDesc = `Won ₹${targetSegment.value} Cash on Fortune Wheel!`;
      } else if (targetSegment.type === 'bonus') {
        updated.bonusBalance += targetSegment.value;
        logsDesc = `Won ₹${targetSegment.value} Roll Bonus!`;
      } else if (targetSegment.type === 'exp') {
        updated.vipExp = Math.min(updated.vipExp + targetSegment.value, updated.vipExpMax);
        logsDesc = `Earned +${targetSegment.value} VIP Exp!`;
      } else {
        logsDesc = 'Tried the Fortune Wheel segmented spin.';
      }

      // Check level up conditions
      if (updated.vipExp >= updated.vipExpMax) {
        updated.vipLevel += 1;
        updated.vipExp = 0;
        updated.vipExpMax = Math.floor(updated.vipExpMax * 1.5);
      }

      onUpdateUser(updated);

      if (targetSegment.type !== 'try_again') {
        onAddTransaction({
          id: `wheel-${Date.now()}`,
          type: 'wheel_bonus',
          amount: targetSegment.value,
          timestamp: new Date().toLocaleTimeString(),
          status: 'SUCCESS',
          description: logsDesc
        });
      }
    }, 5800);
  };

  const formatBalance = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="space-y-6 max-w-md mx-auto">
      
      {/* Title block is removed as requested to let the luxurious 3D wheel take full focus */}

      {/* Main interactive spinner card */}
      <div className="glass-panel p-6 rounded-2xl border border-white/[0.04] bg-[#0c0c0c] text-center space-y-6 relative overflow-hidden shadow-[0_30px_70px_rgba(0,0,0,0.8),0_0_30px_rgba(16,185,129,0.05)]">
        {/* Decorative ambient glimmers */}
        <div className="absolute top-0 left-0 w-32 h-32 bg-[#10B981]/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Pin marker and outer border wheel container */}
        <div className="relative w-80 h-80 mx-auto flex items-center justify-center bg-[#070707] rounded-full p-4 shadow-[inset_0_4px_12px_rgba(0,0,0,0.9),0_10px_25px_rgba(0,0,0,0.8)] border border-white/[0.02]">
          
          {/* Static Bezel outer metal rim with golden/brass highlights */}
          <div className="absolute inset-2 rounded-full border-[6px] border-double border-yellow-500/10 bg-gradient-to-tr from-[#111] via-[#262626] to-[#0d0d0d] shadow-[inset_0_2px_5px_rgba(255,255,255,0.1),0_8px_16px_rgba(0,0,0,0.8)]" />

          {/* Pointer pin centered at the top, rotating/clicking dynamically */}
          <div className="absolute top-1 z-30 flex flex-col items-center">
            <motion.div
              animate={spinning ? {
                rotate: [0, -18, 12, -18, 10, -15, 6, -10, 0],
              } : { rotate: 0 }}
              transition={spinning ? {
                repeat: Infinity,
                duration: 0.18,
                ease: "linear"
              } : { type: "spring", stiffness: 400, damping: 14 }}
              className="origin-top"
              style={{ transformOrigin: 'top center' }}
            >
              {/* Sleek physical golden needle/pointer with gradients & reflections */}
              <div className="w-5 h-9 bg-gradient-to-b from-yellow-300 via-amber-500 to-yellow-600 rounded-b-[40%] border border-yellow-700 shadow-[0_4px_8px_rgba(0,0,0,0.5)] relative flex items-center justify-center">
                <div className="w-1 h-5 bg-white/40 rounded-full blur-[0.5px] absolute left-0.5 opacity-70" />
                {/* Pointer tip */}
                <div className="absolute bottom-[-6px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[7px] border-r-[7px] border-t-[9px] border-l-transparent border-r-transparent border-t-yellow-600" />
              </div>
            </motion.div>
            
            {/* Chrome Cap covering the pointer joint */}
            <div className="w-4 h-4 rounded-full bg-gradient-to-tr from-zinc-400 via-white to-zinc-600 shadow-md border border-zinc-700 -mt-7 relative z-40 flex items-center justify-center">
              <div className="w-1.5 h-1.5 rounded-full bg-zinc-800" />
            </div>
          </div>

          {/* Static Glass Dome Glare/Reflection Overlays to give realistic 3D volume */}
          <div className="absolute inset-4 rounded-full bg-gradient-to-b from-white/8 via-transparent to-transparent pointer-events-none z-20" />
          <div className="absolute top-6 left-12 w-20 h-10 bg-white/4 rounded-full blur-[3px] transform -rotate-12 pointer-events-none z-20" />

          {/* Rotating Canvas container */}
          <motion.div
            animate={{ rotate: spinAngle }}
            transition={
              spinning
                ? {
                    type: 'tween',
                    duration: 5.4,
                    ease: [0.75, 0, 0.15, 1], // Slow acceleration start -> rapid hyper-speed spin -> high friction smooth deceleration and static stop
                  }
                : { duration: 0 }
            }
            className="w-64 h-64 rounded-full overflow-hidden relative border border-white/5 bg-[#0a0a0a]"
          >
            {/* SVG segment representations for perfectly crisp radial gradients */}
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
              <defs>
                <radialGradient id="grad-dark-1" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#1e1e1e" />
                  <stop offset="100%" stopColor="#0a0a0a" />
                </radialGradient>
                <radialGradient id="grad-dark-2" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#2a2a2a" />
                  <stop offset="100%" stopColor="#121212" />
                </radialGradient>
                <radialGradient id="grad-emerald-1" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#059669" />
                  <stop offset="100%" stopColor="#022c22" />
                </radialGradient>
                <radialGradient id="grad-emerald-2" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#10B981" />
                  <stop offset="100%" stopColor="#064e3b" />
                </radialGradient>
                <radialGradient id="grad-gold" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#fbbf24" />
                  <stop offset="70%" stopColor="#d97706" />
                  <stop offset="100%" stopColor="#78350f" />
                </radialGradient>
                <linearGradient id="gold-border" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fbbf24" />
                  <stop offset="50%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#78350f" />
                </linearGradient>
              </defs>

              {segments.map((seg, idx) => {
                const startAngle = idx * 45;
                const endAngle = (idx + 1) * 45;
                const r = 100;
                const cx = 100;
                const cy = 100;
                
                const x1 = cx + r * Math.cos((startAngle * Math.PI) / 180);
                const y1 = cy + r * Math.sin((startAngle * Math.PI) / 180);
                const x2 = cx + r * Math.cos((endAngle * Math.PI) / 180);
                const y2 = cy + r * Math.sin((endAngle * Math.PI) / 180);
                
                let fillGrad = "url(#grad-dark-1)";
                if (seg.type === 'cash' && seg.value === 5000) {
                  fillGrad = "url(#grad-gold)";
                } else if (seg.type === 'bonus') {
                  fillGrad = "url(#grad-emerald-1)";
                } else if (seg.color === '#161616') {
                  fillGrad = "url(#grad-dark-2)";
                } else if (seg.color === '#10B981') {
                  fillGrad = "url(#grad-emerald-2)";
                }
                
                return (
                  <path
                    key={idx}
                    d={`M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z`}
                    fill={fillGrad}
                    stroke="url(#gold-border)"
                    strokeWidth="0.5"
                    opacity="0.95"
                  />
                );
              })}
            </svg>

            {/* Golden studs (pegs) around the wheel boundary rotating synchronously */}
            {segments.map((_, idx) => {
              const rotation = idx * 45; // Exactly on segment divider marks
              return (
                <div
                  key={`stud-${idx}`}
                  style={{
                    transform: `rotate(${rotation}deg)`,
                    transformOrigin: 'center center',
                  }}
                  className="absolute inset-0 flex items-center justify-center pointer-events-none"
                >
                  <div 
                    className="absolute rounded-full w-2 h-2 bg-gradient-to-b from-white via-yellow-400 to-yellow-600 border border-yellow-800 shadow-[0_1.5px_3px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.6)] z-10"
                    style={{ transform: 'translateY(-124px)' }}
                  />
                </div>
              );
            })}

            {/* Absolute overlay container for rotated sleek icons instead of raw text */}
            <div className="absolute inset-0 w-full h-full pointer-events-none">
              {segments.map((seg, idx) => {
                const rotation = idx * 45 + 22.5; // Centers the design in the 45 degree sector
                return (
                  <div
                    key={idx}
                    style={{
                      transform: `rotate(${rotation}deg)`,
                      transformOrigin: 'center center',
                    }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <div 
                      className="absolute flex flex-col items-center justify-center"
                      style={{ transform: 'translateY(-86px)' }}
                    >
                      {/* Premium circular badge with glowing icon */}
                      <div className="p-2.5 rounded-full bg-black/60 border border-white/10 shadow-[0_3px_10px_rgba(0,0,0,0.8)] flex items-center justify-center backdrop-blur-sm">
                        {seg.type === 'cash' && seg.value === 5000 ? (
                          <Trophy className="w-5 h-5 text-yellow-400 drop-shadow-[0_0_6px_rgba(250,204,21,0.8)] animate-pulse" />
                        ) : seg.type === 'cash' ? (
                          <Coins className="w-4 h-4 text-amber-400 drop-shadow-[0_0_4px_rgba(245,158,11,0.5)]" />
                        ) : seg.type === 'bonus' ? (
                          <Gift className="w-4 h-4 text-emerald-400 drop-shadow-[0_0_4px_rgba(52,211,153,0.5)]" />
                        ) : seg.type === 'exp' ? (
                          <Flame className="w-4 h-4 text-orange-400 drop-shadow-[0_0_4px_rgba(251,146,60,0.5)]" />
                        ) : (
                          <HelpCircle className="w-4 h-4 text-zinc-500" />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Central glowing cap (Spindle axle) */}
            <div className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-gradient-to-tr from-yellow-600 via-yellow-400 to-yellow-700 shadow-[0_4px_12px_rgba(0,0,0,0.6),0_0_15px_rgba(251,191,36,0.5)] border-2 border-black flex items-center justify-center z-10">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#111] to-black border border-yellow-500/30 flex items-center justify-center shadow-inner">
                <span className="w-2.5 h-2.5 rounded-full bg-yellow-400 shadow-[0_0_10px_#fbbf24] animate-pulse" />
              </div>
            </div>
          </motion.div>
        </div>

        {/* Action button */}
        <div className="space-y-4">
          <button
            disabled={spinning}
            onClick={handleSpin}
            className={`w-full py-4 text-center text-sm font-black uppercase rounded-xl text-white select-none cursor-pointer transition-all duration-300 ${
              spinning 
                ? 'bg-[#121212] text-zinc-600 cursor-not-allowed border border-white/5 shadow-inner' 
                : 'bg-gradient-to-r from-emerald-600 via-amber-500 to-emerald-600 hover:brightness-110 active:scale-[0.98] border-t border-white/20 border-b-4 border-emerald-900 shadow-[0_0_30px_rgba(16,185,129,0.3)] font-black'
            }`}
          >
            {spinning ? 'SUPER-CHARGING SECTORS...' : 'CLAIM FREE DAILY SPIN NOW'}
          </button>

          <div className="text-[10px] text-zinc-500 flex items-center justify-center gap-1.5 font-sans font-bold">
            <Timer className="w-3.5 h-3.5 text-[#10B981]" />
            <span>Hour reset bypass unlocked for active VIP members!</span>
          </div>
        </div>
      </div>

      {/* Premium HUD Legend illustrating segment rewards dynamically */}
      <div className="grid grid-cols-4 gap-2 bg-[#0a0a0a]/80 border border-white/[0.03] p-3.5 rounded-2xl shadow-[inset_0_2px_4px_rgba(0,0,0,0.8)]">
        {segments.map((seg, idx) => {
          let icon = <Coins className="w-3.5 h-3.5 text-amber-500" />;
          if (seg.type === 'bonus') icon = <Gift className="w-3.5 h-3.5 text-emerald-400" />;
          else if (seg.type === 'exp') icon = <Flame className="w-3.5 h-3.5 text-orange-400" />;
          else if (seg.type === 'try_again') icon = <HelpCircle className="w-3.5 h-3.5 text-zinc-600" />;
          else if (seg.value === 5000) icon = <Trophy className="w-3.5 h-3.5 text-yellow-400 animate-bounce" />;

          const isWinner = prizeResult && prizeResult.label === seg.label;

          return (
            <div 
              key={idx} 
              className={`p-2 rounded-xl flex flex-col items-center text-center space-y-1 border transition-all duration-300 ${
                isWinner
                  ? 'bg-gradient-to-b from-emerald-950 to-black border-emerald-500/40 shadow-[0_0_15px_rgba(16,185,129,0.25)] scale-105'
                  : 'bg-black/40 border-white/[0.01]'
              }`}
            >
              <div className={isWinner ? 'animate-pulse' : ''}>{icon}</div>
              <span className="text-[7.5px] font-black text-zinc-500 uppercase tracking-tight">{seg.type === 'try_again' ? 'No Luck' : seg.type}</span>
              <span className="text-[8.5px] font-mono font-black text-white">{seg.type === 'try_again' ? 'Retry' : seg.value.toLocaleString()}</span>
            </div>
          );
        })}
      </div>

      {/* Congratulations Pop Up inside page */}
      <AnimatePresence>
        {prizeResult && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-[#0e0e0e] border border-emerald-500/20 p-5 rounded-2xl text-center space-y-2 shadow-[0_15px_40px_rgba(0,0,0,0.8),0_0_20px_rgba(16,185,129,0.15)]"
          >
            <div className="flex justify-center text-emerald-400">
              <Sparkles className="w-8 h-8 animate-bounce" />
            </div>
            <h3 className="font-sans font-black text-white text-base uppercase tracking-wider">
              Payout Received!
            </h3>
            <p className="text-[#10B981] font-black text-md font-sans">
              {prizeResult.type === 'try_again' 
                ? 'Zero loss outcome. Gain 1 VIP ticket on next roll!' 
                : `+${prizeResult.label} credited`
              }
            </p>
            <p className="text-[10px] text-zinc-500 font-sans font-medium">
              Increase your VIP rank to unlock gold booster multiplier payouts up to x10!
            </p>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
