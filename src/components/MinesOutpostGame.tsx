import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Game, UserProfile, Transaction } from '../types';
import { Sparkles, HelpCircle, X, ShieldAlert, Coins, ChevronDown, Check, Play, Edit3 } from 'lucide-react';
import { playClick, playWin } from '../utils/audio';

interface MinesOutpostProps {
  game: Game;
  user: UserProfile;
  onUpdateUser: (updatedUser: UserProfile) => void;
  onClose: () => void;
  onAddTransaction: (tx: Transaction) => void;
}

// Fixed particles with non-random values to avoid hydration mismatch
const PARTICLES = [
  { id: 1, top: '15%', left: '10%', size: '4px', delay: '0s', duration: '12s' },
  { id: 2, top: '25%', left: '80%', size: '3px', delay: '1.5s', duration: '15s' },
  { id: 3, top: '45%', left: '5%', size: '5px', delay: '0.5s', duration: '10s' },
  { id: 4, top: '70%', left: '85%', size: '3px', delay: '3s', duration: '18s' },
  { id: 5, top: '85%', left: '20%', size: '6px', delay: '2s', duration: '14s' },
  { id: 6, top: '10%', left: '60%', size: '4px', delay: '4s', duration: '13s' },
  { id: 7, top: '55%', left: '75%', size: '5px', delay: '0.8s', duration: '11s' },
  { id: 8, top: '90%', left: '50%', size: '3px', delay: '2.5s', duration: '16s' },
  { id: 9, top: '35%', left: '30%', size: '4px', delay: '1s', duration: '14s' },
  { id: 10, top: '65%', left: '15%', size: '5px', delay: '3.5s', duration: '12s' },
];

export default function MinesOutpostGame({ game, user, onUpdateUser, onClose, onAddTransaction }: MinesOutpostProps) {
  const [betAmount, setBetAmount] = useState<number | string>(100);
  const [mineCount, setMineCount] = useState<number>(3);
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'cashed_out' | 'failed'>('idle');
  const [grid, setGrid] = useState<{ id: number; revealed: boolean; type: 'diamond' | 'mine' }[]>([]);
  const [diamondsFound, setDiamondsFound] = useState<number>(0);
  const [showBetEdit, setShowBetEdit] = useState<boolean>(false);

  const getMultiplier = (found: number) => {
    if (found === 0) return 1.0;
    const base = 1.0 + (mineCount * 0.08);
    return parseFloat(Math.pow(base, found).toFixed(2));
  };

  const getOutcomeMode = (): 'standard' | 'force_win' | 'force_loss' => {
    if (user?.rigged_loss_active) {
      if (Math.random() < 0.85) {
        return 'force_loss';
      }
    }
    const localGameMode = localStorage.getItem('game_outcome_control_mines-outpost');
    if (localGameMode && ['standard', 'force_win', 'force_loss'].includes(localGameMode)) {
      return localGameMode as any;
    }
    const localGlobalMode = localStorage.getItem('game_outcome_control');
    if (localGlobalMode && ['standard', 'force_win', 'force_loss'].includes(localGlobalMode)) {
      return localGlobalMode as any;
    }
    return 'standard';
  };

  const startNewGame = () => {
    const parsed = parseInt(String(betAmount)) || 100;
    const clamped = Math.max(3, Math.min(500000, parsed));
    setBetAmount(clamped);

    if (clamped > user.walletBalance) {
      alert("Insufficient Balance in your INR Wallet! Please deposit funds first.");
      return;
    }
    if (clamped < 3) {
      alert("Minimum bet amount is 3 INR.");
      return;
    }
    if (clamped > 500000) {
      alert("Maximum bet amount is 500000 INR.");
      return;
    }

    playClick();

    // Deduct balance
    const updatedUser = {
      ...user,
      walletBalance: user.walletBalance - clamped
    };
    onUpdateUser(updatedUser);

    onAddTransaction({
      id: `bet-mines-${Date.now()}`,
      type: 'bet',
      amount: clamped,
      timestamp: new Date().toLocaleTimeString(),
      status: 'SUCCESS',
      description: `Wagered on Mines Outpost`
    });

    // Initialize 5x5 grid with mineCount mines
    const tempGrid = Array.from({ length: 25 }).map((_, idx) => ({
      id: idx,
      revealed: false,
      type: 'diamond' as 'diamond' | 'mine'
    }));

    let minesPlaced = 0;
    while (minesPlaced < mineCount) {
      const randIdx = Math.floor(Math.random() * 25);
      if (tempGrid[randIdx].type === 'diamond') {
        tempGrid[randIdx].type = 'mine';
        minesPlaced++;
      }
    }

    setGrid(tempGrid);
    setDiamondsFound(0);
    setGameState('playing');
    setShowBetEdit(false);
  };

  const handleTileClick = (id: number) => {
    if (gameState !== 'playing') return;
    let tile = grid.find(t => t.id === id);
    if (!tile || tile.revealed) return;

    playClick();

    const mode = getOutcomeMode();
    let currentGrid = [...grid];

    if (mode === 'force_win' && tile.type === 'mine') {
      // Swap clicked mine with an unrevealed diamond
      const unrevealedDiamond = currentGrid.find(t => t.type === 'diamond' && !t.revealed && t.id !== id);
      if (unrevealedDiamond) {
        unrevealedDiamond.type = 'mine';
        const clickedTile = currentGrid.find(t => t.id === id);
        if (clickedTile) clickedTile.type = 'diamond';
      } else {
        const clickedTile = currentGrid.find(t => t.id === id);
        if (clickedTile) clickedTile.type = 'diamond';
      }
      tile = currentGrid.find(t => t.id === id);
    } else if (mode === 'force_loss' && tile.type === 'diamond') {
      // Swap clicked diamond with an unrevealed mine
      const unrevealedMine = currentGrid.find(t => t.type === 'mine' && !t.revealed && t.id !== id);
      if (unrevealedMine) {
        unrevealedMine.type = 'diamond';
        const clickedTile = currentGrid.find(t => t.id === id);
        if (clickedTile) clickedTile.type = 'mine';
      } else {
        const clickedTile = currentGrid.find(t => t.id === id);
        if (clickedTile) clickedTile.type = 'mine';
      }
      tile = currentGrid.find(t => t.id === id);
    }

    // Update tile status
    const updatedGrid = currentGrid.map(t => {
      if (t.id === id) return { ...t, revealed: true };
      return t;
    });
    setGrid(updatedGrid);

    if (tile && tile.type === 'mine') {
      // Hit mine - Game over! Reveal all mines
      setGrid(updatedGrid.map(t => t.type === 'mine' ? { ...t, revealed: true } : t));
      setGameState('failed');
    } else {
      const nextFound = diamondsFound + 1;
      setDiamondsFound(nextFound);

      // Check if all diamonds are found (excluding mines)
      if (nextFound === (25 - mineCount)) {
        handleCashOut(nextFound);
      }
    }
  };

  const handleCashOut = (forcedFoundCount?: number) => {
    if (gameState !== 'playing') return;
    const foundCount = forcedFoundCount !== undefined ? forcedFoundCount : diamondsFound;
    if (foundCount === 0) return;

    playWin();
    const mult = getMultiplier(foundCount);
    const winAmount = Math.floor(Number(betAmount) * mult);

    const updatedUser = {
      ...user,
      walletBalance: user.walletBalance + winAmount,
      vipExp: Math.min(user.vipExp + 10, user.vipExpMax)
    };
    onUpdateUser(updatedUser);
    setGameState('cashed_out');

    onAddTransaction({
      id: `win-mines-${Date.now()}`,
      type: 'win',
      amount: winAmount,
      timestamp: new Date().toLocaleTimeString(),
      status: 'SUCCESS',
      description: `Mines Outpost win - ${mult}x multiplier`
    });
  };

  const currentMult = getMultiplier(diamondsFound);

  return (
    <div className="relative h-screen h-[100dvh] w-full flex flex-col items-center justify-between bg-[#050816] text-[#F8FAFC] overflow-hidden py-3 px-4 font-space selection:bg-[#3B82F6]/30 select-none">
      
      {/* Styles Injection */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700;900&display=swap');
        .font-space {
          font-family: 'Space Grotesk', sans-serif;
        }
        @keyframes floatParticle {
          0% { transform: translateY(0px) translateX(0px) scale(1); opacity: 0.1; }
          50% { transform: translateY(-30px) translateX(8px) scale(1.2); opacity: 0.4; }
          100% { transform: translateY(-60px) translateX(0px) scale(1); opacity: 0.1; }
        }
        .animate-float-particle {
          animation: floatParticle linear infinite;
        }
        .clip-crystal {
          clip-path: polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%);
        }
        .crystal-shimmer {
          background: linear-gradient(
            135deg,
            rgba(255, 255, 255, 0) 0%,
            rgba(255, 255, 255, 0.15) 50%,
            rgba(255, 255, 255, 0) 100%
          );
          background-size: 200% 200%;
          animation: shimmer 4s infinite linear;
        }
        @keyframes shimmer {
          0% { background-position: -200% -200%; }
          100% { background-position: 200% 200%; }
        }
        @keyframes subtlePulse {
          0%, 100% { transform: scale(1); opacity: 0.25; }
          50% { transform: scale(1.05); opacity: 0.4; }
        }
        .animate-subtle-pulse {
          animation: subtlePulse 8s infinite ease-in-out;
        }
        @keyframes pulseGlow {
          0%, 100% { opacity: 0.4; filter: drop-shadow(0 0 10px rgba(139, 92, 246, 0.3)); }
          50% { opacity: 0.7; filter: drop-shadow(0 0 18px rgba(236, 72, 153, 0.5)); }
        }
        .animate-pulse-glow {
          animation: pulseGlow 4s infinite ease-in-out;
        }
      `}</style>

      {/* Floating Particles Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        {PARTICLES.map((p) => (
          <div
            key={p.id}
            className="absolute rounded-full bg-gradient-to-r from-[#3B82F6] to-[#8B5CF6] animate-float-particle"
            style={{
              top: p.top,
              left: p.left,
              width: p.size,
              height: p.size,
              animationDelay: p.delay,
              animationDuration: p.duration,
            }}
          />
        ))}

        {/* Ambient atmospheric lighting blobs */}
        <div className="absolute top-[10%] left-[-10%] w-[250px] h-[250px] rounded-full bg-[#3B82F6] opacity-[0.06] blur-[80px] pointer-events-none animate-subtle-pulse" />
        <div className="absolute bottom-[20%] right-[-10%] w-[300px] h-[300px] rounded-full bg-[#8B5CF6] opacity-[0.06] blur-[100px] pointer-events-none animate-subtle-pulse" style={{ animationDelay: '3s' }} />
        <div className="absolute top-[40%] left-[20%] w-[200px] h-[200px] rounded-full bg-[#EC4899] opacity-[0.04] blur-[70px] pointer-events-none animate-subtle-pulse" style={{ animationDelay: '1.5s' }} />
      </div>

      {/* Premium Wallet capsule in top-left */}
      <div className="absolute top-3 left-3 z-50 bg-[#0A1022]/80 border border-[#3B82F6]/30 backdrop-blur-md pl-2.5 pr-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-[0_4px_12px_rgba(0,0,0,0.5)]">
        <div className="w-4 h-4 rounded-full bg-[#3B82F6]/10 border border-[#3B82F6]/30 flex items-center justify-center text-[#3B82F6]">
          <Coins className="w-2.5 h-2.5 text-[#3B82F6]" />
        </div>
        <span className="font-mono text-[#F8FAFC] font-black text-[11px] tracking-wide">
          ₹{user.walletBalance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
      </div>

      {/* Sleek top close button */}
      <button
        onClick={onClose}
        className="absolute top-3 right-3 z-50 p-2 rounded-full bg-white/5 hover:bg-white/10 text-[#94A3B8] hover:text-[#F8FAFC] border border-white/10 backdrop-blur-md transition-all duration-300 active:scale-95"
      >
        <X className="w-4 h-4" />
      </button>

      {/* Outer Content Centered wrapper distributed across entire height */}
      <div className="relative w-full max-w-sm h-full flex flex-col justify-between z-10 py-1">
        
        {/* GAME HEADER / LOGO */}
        <div className="flex flex-col items-center justify-center pt-1 pb-1 relative">
          {/* Neon Space Crystals Visual Logo - Scaled down */}
          <div className="relative w-20 h-10 flex items-end justify-center mb-0.5 animate-pulse-glow">
            {/* Center Main Crystal */}
            <div className="absolute w-4 h-8 bg-gradient-to-t from-[#8B5CF6] to-[#F8FAFC] clip-crystal z-20 shadow-[0_0_10px_rgba(139,92,246,0.6)]" />
            {/* Left Crystal Shard */}
            <div className="absolute w-3.5 h-6.5 bg-gradient-to-t from-[#3B82F6] to-[#EC4899] clip-crystal transform -rotate-[22deg] -translate-x-[12px] origin-bottom z-10 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
            {/* Right Crystal Shard */}
            <div className="absolute w-3.5 h-6.5 bg-gradient-to-t from-[#EC4899] to-[#F8FAFC] clip-crystal transform rotate-[22deg] translate-x-[12px] origin-bottom z-10 shadow-[0_0_8px_rgba(236,72,153,0.5)]" />
          </div>

          <h1 className="font-space font-black text-2xl tracking-[0.12em] text-transparent bg-clip-text bg-gradient-to-b from-[#F8FAFC] via-[#CBD5E1] to-[#64748B] filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] leading-none">
            MINES
          </h1>
          <div className="text-[8px] tracking-[0.4em] text-[#3B82F6] font-bold uppercase mt-0.5 pl-0.5 filter drop-shadow-[0_0_5px_rgba(59,130,246,0.7)]">
            OUTPOST
          </div>
        </div>

        {/* Dynamic Multiplier HUD Overlay when playing */}
        {gameState === 'playing' && (
          <div className="mx-auto bg-gradient-to-r from-[#3B82F6]/20 to-[#8B5CF6]/20 border border-[#3B82F6]/30 backdrop-blur-md px-4 py-1 rounded-full text-center shadow-[0_0_10px_rgba(59,130,246,0.15)] my-0.5">
            <span className="text-[10px] text-[#94A3B8] font-bold uppercase tracking-wider mr-1.5">Multiplier:</span>
            <span className="font-mono font-black text-xs text-transparent bg-clip-text bg-gradient-to-r from-[#F8FAFC] to-[#EC4899]">
              {currentMult.toFixed(2)}x
            </span>
          </div>
        )}

        {/* Game State Message Banner */}
        <AnimatePresence>
          {(gameState === 'failed' || gameState === 'cashed_out') && (
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`w-full py-2 px-3 border rounded-xl text-center my-0.5 ${
                gameState === 'failed'
                  ? 'bg-gradient-to-r from-red-500/20 to-[#EC4899]/20 border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.15)]'
                  : 'bg-gradient-to-r from-[#3B82F6]/15 to-[#8B5CF6]/15 border-[#3B82F6]/20 shadow-[0_0_15px_rgba(59,130,246,0.15)]'
              }`}
            >
              {gameState === 'failed' ? (
                <>
                  <div className="text-xs font-black text-[#F8FAFC] tracking-wider uppercase">
                    💥 EXPLOSION DETECTED!
                  </div>
                  <div className="text-[10px] text-[#94A3B8]">
                    You hit a mine.
                  </div>
                </>
              ) : (
                <>
                  <div className="text-xs font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-[#EC4899] to-[#8B5CF6] tracking-wider uppercase">
                    💎 EXTRACTION SUCCESSFUL!
                  </div>
                  <div className="text-[10px] text-[#F8FAFC] font-semibold">
                    Won ₹{Math.floor(Number(betAmount) * currentMult)} ({currentMult}x Multiplier)
                  </div>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* HERO GAME BOARD - Dynamic scale limits */}
        <div className="relative p-[1px] rounded-[20px] bg-gradient-to-b from-[#3B82F6]/30 via-[#8B5CF6]/25 to-[#EC4899]/30 shadow-[0_4px_20px_rgba(5,8,22,0.8)] overflow-hidden w-full max-w-[325px] mx-auto my-1">
          {/* Crystal texture backdrop glow */}
          <div className="absolute inset-0 bg-[#0A1022]/85 backdrop-blur-xl -z-10" />

          {/* Top center ornament */}
          <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rotate-45 bg-[#8B5CF6] border border-white/20 shadow-[0_0_6px_#8B5CF6] z-20" />
          
          {/* Bottom center ornament */}
          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rotate-45 bg-[#EC4899] border border-white/20 shadow-[0_0_6px_#EC4899] z-20" />

          <div className="p-2.5 rounded-[19px]">
            <div className="grid grid-cols-5 gap-1.5">
              {gameState === 'idle' ? (
                Array.from({ length: 25 }).map((_, idx) => (
                  <button
                    key={idx}
                    onClick={startNewGame}
                    className="aspect-square w-full rounded-[12px] bg-gradient-to-b from-[#151D35] to-[#111827] border border-white/5 hover:border-[#3B82F6]/30 shadow-[inset_0_1px_1px_rgba(255,255,255,0.04),_0_3px_6px_rgba(0,0,0,0.5)] flex items-center justify-center group transform transition-all duration-300 hover:scale-[1.03] active:scale-95"
                  >
                    <span className="text-base font-black text-transparent bg-clip-text bg-gradient-to-b from-[#1E293B] to-[#0F172A] filter drop-shadow-[0_1px_1px_rgba(255,255,255,0.05)] select-none group-hover:from-[#3B82F6]/50 group-hover:to-[#8B5CF6]/50 transition-all duration-300">
                      ?
                    </span>
                  </button>
                ))
              ) : (
                grid.map((tile) => (
                  <button
                    key={tile.id}
                    disabled={gameState !== 'playing' || tile.revealed}
                    onClick={() => handleTileClick(tile.id)}
                    className={`aspect-square w-full rounded-[12px] flex items-center justify-center relative overflow-hidden transition-all duration-300 transform ${
                      tile.revealed
                        ? tile.type === 'mine'
                          ? 'bg-gradient-to-b from-[#1E1B4B] to-[#030712] border border-red-500/40 shadow-[0_0_12px_rgba(239,68,68,0.3),_inset_0_1px_3px_rgba(0,0,0,0.5)] scale-100'
                          : 'bg-gradient-to-b from-[#2E1065] to-[#0F172A] border border-[#EC4899]/30 shadow-[0_0_12px_rgba(236,72,153,0.25),_inset_0_1px_3px_rgba(255,255,255,0.1)] scale-100'
                        : 'bg-gradient-to-b from-[#151D35] to-[#111827] border border-white/5 hover:border-[#3B82F6]/40 hover:shadow-[0_0_8px_rgba(59,130,246,0.15)] active:scale-95 hover:scale-[1.03] cursor-pointer'
                    }`}
                  >
                    {tile.revealed ? (
                      tile.type === 'mine' ? (
                        /* Futuristic Bomb reveal style */
                        <div className="flex items-center justify-center w-full h-full scale-[1.02]">
                          <svg className="w-6 h-6 filter drop-shadow-[0_0_6px_#EF4444]" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <circle cx="12" cy="13" r="6" fill="url(#bombGrad)" stroke="#EF4444" strokeWidth="1" />
                            <path d="M12 7V4C12 4 13.5 3.5 14.5 4" stroke="#F43F5E" strokeWidth="1.2" strokeLinecap="round" />
                            <circle cx="12" cy="13" r="2.5" fill="#EF4444" className="animate-ping" />
                            <circle cx="12" cy="13" r="1.5" fill="#F43F5E" />
                            <path d="M12 2v2M12 20v2M2 13h2M20 13h2" stroke="#EF4444" strokeWidth="1.2" strokeLinecap="round" />
                            <defs>
                              <linearGradient id="bombGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#1E1B4B" />
                                <stop offset="100%" stopColor="#030712" />
                              </linearGradient>
                            </defs>
                          </svg>
                        </div>
                      ) : (
                        /* Premium Space Crystal reveal style */
                        <div className="flex items-center justify-center w-full h-full scale-[1.02] relative">
                          <svg className="w-6 h-6 filter drop-shadow-[0_0_6px_#EC4899]" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 2L3 10L12 22L21 10L12 2Z" fill="url(#gemGrad)" />
                            <path d="M12 2L8 10L12 22L16 10L12 2Z" fill="url(#gemInnerGrad)" opacity="0.75" />
                            <path d="M3 10H21" stroke="white" strokeWidth="0.4" strokeOpacity="0.2" />
                            <path d="M8 10L12 2L16 10" stroke="white" strokeWidth="0.4" strokeOpacity="0.2" />
                            <path d="M8 10L12 22L16 10" stroke="white" strokeWidth="0.4" strokeOpacity="0.2" />
                            <defs>
                              <linearGradient id="gemGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#EC4899" />
                                <stop offset="100%" stopColor="#8B5CF6" />
                              </linearGradient>
                              <linearGradient id="gemInnerGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" stopColor="#F472B6" />
                                <stop offset="100%" stopColor="#A78BFA" />
                              </linearGradient>
                            </defs>
                          </svg>
                          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent translate-x-[-100%] hover:translate-x-[100%] transition-transform duration-1000 pointer-events-none" />
                        </div>
                      )
                    ) : (
                      <span className="text-base font-black text-transparent bg-clip-text bg-gradient-to-b from-[#2E3C5A] to-[#111827] filter drop-shadow-[0_1px_1px_rgba(255,255,255,0.05)] select-none">
                        ?
                      </span>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* BET SETTINGS CARD GRID - Optimized and Compact */}
        <div className="grid grid-cols-2 gap-3 w-full">
          
          {/* LEFT CARD: WAGER AMOUNT */}
          <div className="bg-[#151D35]/40 backdrop-blur-md border border-white/5 rounded-[16px] p-2.5 flex items-center justify-between shadow-[inset_0_1px_1px_rgba(255,255,255,0.03)] hover:border-white/10 transition-all duration-300">
            <div className="flex flex-col space-y-0.5 w-full">
              <div className="flex items-center justify-between w-full">
                <span className="text-[8px] text-[#94A3B8] font-bold uppercase tracking-widest">WAGER AMOUNT</span>
                <span className="text-[8px] text-[#3B82F6] font-black font-mono">Bal: ₹{Math.floor(user.walletBalance).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex items-center">
                <span className="text-sm font-black text-[#F8FAFC] mr-0.5 font-mono">₹</span>
                <input
                  type="number"
                  value={betAmount}
                  onChange={(e) => setBetAmount(e.target.value)}
                  onBlur={() => {
                    const parsed = parseInt(String(betAmount)) || 100;
                    const clamped = Math.max(3, Math.min(500000, parsed));
                    setBetAmount(clamped);
                  }}
                  disabled={gameState === 'playing'}
                  className="bg-transparent text-sm font-black text-[#F8FAFC] font-mono focus:outline-none w-full border-b border-transparent focus:border-[#3B82F6]/50 transition-all disabled:opacity-80"
                />
              </div>
            </div>
            {gameState !== 'playing' && (
              <div className="p-1.5 rounded-lg bg-[#3B82F6]/10 border border-[#3B82F6]/30 text-[#3B82F6] cursor-pointer hover:bg-[#3B82F6]/20 transition-all shrink-0">
                <Edit3 className="w-3.5 h-3.5" />
              </div>
            )}
          </div>

          {/* RIGHT CARD: MINES LIMIT */}
          <div className="relative bg-[#151D35]/40 backdrop-blur-md border border-white/5 rounded-[16px] p-2.5 flex items-center justify-between shadow-[inset_0_1px_1px_rgba(255,255,255,0.03)] hover:border-white/10 transition-all duration-300">
            <div className="flex flex-col space-y-0.5 w-full">
              <span className="text-[8px] text-[#94A3B8] font-bold uppercase tracking-widest">MINES LIMIT</span>
              <div className="relative flex items-center">
                <select
                  value={mineCount}
                  onChange={(e) => setMineCount(parseInt(e.target.value))}
                  disabled={gameState === 'playing'}
                  className="absolute inset-0 opacity-0 w-full h-full cursor-pointer disabled:cursor-not-allowed z-10"
                >
                  {[1, 2, 3, 5, 8, 10, 15, 20].map(cnt => (
                    <option key={cnt} value={cnt} className="bg-[#050816] text-white">
                      {cnt} Mines
                    </option>
                  ))}
                </select>
                <span className="text-sm font-black text-[#8B5CF6] filter drop-shadow-[0_0_6px_rgba(139,92,246,0.4)]">
                  {mineCount} Mines
                </span>
              </div>
            </div>
            <div className="p-1.5 rounded-lg bg-[#8B5CF6]/10 border border-[#8B5CF6]/30 text-[#8B5CF6] shrink-0">
              <ChevronDown className="w-3.5 h-3.5" />
            </div>
          </div>

        </div>

        {/* QUICK BET PRESET PILLS - Compact height */}
        <div className="grid grid-cols-4 gap-2 w-full">
          {[100, 500, 1000, 5000].map((amt) => (
            <button
              key={amt}
              disabled={gameState === 'playing'}
              onClick={() => setBetAmount(amt)}
              className="bg-[#151D35]/20 hover:bg-[#3B82F6]/10 text-[#F8FAFC] text-[10px] py-1.5 rounded-full border border-white/5 hover:border-[#3B82F6]/30 transition-all duration-300 font-mono text-center shadow-[inset_0_1px_1px_rgba(255,255,255,0.01)] hover:shadow-[0_0_8px_rgba(59,130,246,0.1)] active:scale-95 disabled:opacity-40 disabled:pointer-events-none"
            >
              +₹{amt}
            </button>
          ))}
        </div>

        {/* LARGE INTERACTIVE CTA ACTION BUTTON - Compact size */}
        <div className="w-full pt-1">
          {gameState === 'playing' ? (
            <button
              onClick={() => handleCashOut()}
              disabled={diamondsFound === 0}
              className="w-full h-12 rounded-[16px] bg-gradient-to-r from-[#EC4899] via-[#8B5CF6] to-[#3B82F6] hover:from-[#F43F5E] hover:to-[#4F46E5] text-white font-space text-xs font-black tracking-widest uppercase transition-all duration-300 shadow-[0_0_20px_rgba(139,92,246,0.3)] active:scale-95 flex items-center justify-between px-4 relative overflow-hidden group disabled:opacity-45 disabled:pointer-events-none"
            >
              {/* Animated shine reflection */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-shine duration-1000" />
              
              {/* Live Status indicator */}
              <div className="flex items-center justify-center w-8 h-8 rounded-full border-2 border-white/20 bg-white/5 shrink-0">
                <div className="w-4 h-4 rounded-full border border-white/30 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-white animate-ping" />
                </div>
              </div>
              
              <span className="flex-1 text-center font-black text-xs">
                CASH OUT (₹{Math.floor(Number(betAmount) * currentMult)})
              </span>
              
              {/* Forward Chevron arrows decoration */}
              <div className="flex items-center text-white/80 group-hover:translate-x-1 transition-transform duration-300 shrink-0">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                </svg>
              </div>
            </button>
          ) : (
            <button
              onClick={startNewGame}
              className="w-full h-12 rounded-[16px] bg-gradient-to-r from-[#3B82F6] via-[#8B5CF6] to-[#EC4899] hover:from-[#2563EB] hover:to-[#DB2777] text-white font-space text-xs font-black tracking-widest uppercase transition-all duration-300 shadow-[0_0_20px_rgba(59,130,246,0.3)] active:scale-95 flex items-center justify-between px-4 relative overflow-hidden group"
            >
              {/* Animated shine reflection */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-shine duration-1000" />
              
              {/* Inactive Target decoration */}
              <div className="flex items-center justify-center w-8 h-8 rounded-full border-2 border-white/20 bg-white/5 shrink-0">
                <div className="w-3 h-3 rounded-full border border-white/30 flex items-center justify-center">
                  <div className="w-1 h-1 rounded-full bg-white/60" />
                </div>
              </div>
              
              <span className="flex-1 text-center font-black text-xs">
                START DIGGING
              </span>
              
              {/* Forward Chevron arrows decoration */}
              <div className="flex items-center text-white/80 group-hover:translate-x-1 transition-transform duration-300 shrink-0">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                </svg>
              </div>
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
