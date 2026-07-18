import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Volume2, VolumeX, Shield, Activity, Info, 
  RotateCcw, Sparkles, TrendingUp, RefreshCw, Zap, Check, Timer, ArrowLeft 
} from 'lucide-react';
import { UserProfile, Transaction } from '../types';

// Web Audio API Sound Synthesizer to guarantee audio works anywhere without external asset loading
class RouletteAudioSynth {
  private ctx: AudioContext | null = null;

  constructor() {
    // Lazy initialized on first user interaction
  }

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }

  playChip() {
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1500, this.ctx.currentTime + 0.08);
      
      gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.12);
    } catch (e) {
      console.warn("Audio play error", e);
    }
  }

  playTick() {
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(120, this.ctx.currentTime);
      
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.06);
    } catch (e) {}
  }

  playLightning() {
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      
      // Crackle
      for (let i = 0; i < 4; i++) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(100 + Math.random() * 500, now + i * 0.05);
        gain.gain.setValueAtTime(0.1, now + i * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.05 + 0.08);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + i * 0.05);
        osc.stop(now + i * 0.05 + 0.1);
      }

      // Bass rumble
      const bassOsc = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      bassOsc.type = 'triangle';
      bassOsc.frequency.setValueAtTime(55, now);
      bassOsc.frequency.exponentialRampToValueAtTime(20, now + 0.5);
      bassGain.gain.setValueAtTime(0.3, now);
      bassGain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);
      bassOsc.connect(bassGain);
      bassGain.connect(this.ctx.destination);
      bassOsc.start();
      bassOsc.stop(now + 0.6);
    } catch (e) {}
  }

  playSpin() {
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.linearRampToValueAtTime(140, now + 3);
      
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 3.2);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(now + 3.3);
    } catch (e) {}
  }

  playPegClick() {
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(400 + Math.random() * 200, this.ctx.currentTime);
      
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.03);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.04);
    } catch (e) {}
  }

  playWin() {
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      
      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.12);
        gain.gain.setValueAtTime(0.12, now + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.12 + 0.25);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + idx * 0.12);
        osc.stop(now + idx * 0.12 + 0.3);
      });
    } catch (e) {}
  }

  playBigWin() {
    try {
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const chords = [392.00, 493.88, 587.33, 783.99]; // G chord major
      
      chords.forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 2, now + 1.2);
        
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.linearRampToValueAtTime(0.08, now + 0.2);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
        
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(now + 1.5);
      });
    } catch (e) {}
  }
}

const audioSynth = new RouletteAudioSynth();

interface LiveRouletteProps {
  user: UserProfile;
  onUpdateUser: (updatedUser: UserProfile) => void;
  onAddTransaction: (tx: Transaction) => void;
  onClose: () => void;
  globalSettings?: any;
  isClassic?: boolean;
}

// Order of numbers on a European roulette wheel (Clockwise)
const WHEEL_NUMBERS = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 
  24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26
];

// Color mapping for roulette numbers
const getNumberColor = (num: number): 'red' | 'black' | 'green' => {
  if (num === 0) return 'green';
  const reds = [
    1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36
  ];
  return reds.includes(num) ? 'red' : 'black';
};

// Premium high-fidelity Casino Chip (Casino Coin) component matching user image exactly
const CasinoChip = ({ 
  value, 
  className = '', 
  isSelected = false,
  style = {}
}: { 
  value: number; 
  className?: string; 
  isSelected?: boolean;
  style?: React.CSSProperties;
}) => {
  const getChipConfig = (val: number) => {
    switch (val) {
      case 10:
        return {
          primary: '#0D5C45', // Deep Mint Emerald
          stripeColor: '#10B981', // Emerald Spots
          label: '10',
          textColor: '#ffffff'
        };
      case 20:
        return {
          primary: '#C2410C', // Deep Orange
          stripeColor: '#F97316', // Orange Spots
          label: '20',
          textColor: '#ffffff'
        };
      case 50:
        return {
          primary: '#1E3A8A', // Deep Blue
          stripeColor: '#3B82F6', // Blue Spots
          label: '50',
          textColor: '#ffffff'
        };
      case 100:
        return {
          primary: '#18181b', // Deep Matte Black
          stripeColor: '#f4f4f5', // Gray/White Spots
          label: '100',
          textColor: '#ffffff'
        };
      case 500:
        return {
          primary: '#065f46', // Emerald Green
          stripeColor: '#34d399', // Mint spots
          label: '500',
          textColor: '#ffffff'
        };
      case 1000:
        return {
          primary: '#be123c', // Vibrant Ruby Red
          stripeColor: '#fb7185', // Pinkish-Red spots
          label: '1K',
          textColor: '#ffffff'
        };
      case 5000:
        return {
          primary: '#5b21b6', // Royal Purple
          stripeColor: '#a78bfa', // Lavender spots
          label: '5K',
          textColor: '#ffffff'
        };
      default:
        return {
          primary: '#3F3F46', // Cool grey
          stripeColor: '#a1a1aa',
          label: val >= 1000 ? `${(val / 1000).toFixed(0)}K` : `${val}`,
          textColor: '#ffffff'
        };
    }
  };

  const config = getChipConfig(value);

  return (
    <div 
      className={`relative flex items-center justify-center select-none aspect-square ${className}`}
      style={{
        width: '100%',
        height: '100%',
        ...style
      }}
    >
      {/* Elevated active chip motion container */}
      <div 
        className={`relative w-full h-full flex items-center justify-center transition-all duration-300 ${
          isSelected ? '-translate-y-2' : 'hover:-translate-y-1'
        }`}
      >
        <svg 
          className={`w-full h-full select-none transform transition-all duration-300 z-10 ${
            isSelected ? 'scale-[1.08] drop-shadow-[0_12px_20px_rgba(0,0,0,0.85)]' : 'drop-shadow-[0_6px_10px_rgba(0,0,0,0.7)] hover:scale-105'
          }`}
          viewBox="0 0 100 100" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Shadow/depth behind the chip */}
          <circle cx="50" cy="50" r="48" fill="rgba(0,0,0,0.4)" />

          {/* LAYER 1: Base Clay Disk */}
          <circle cx="50" cy="50" r="46" fill={config.primary} />

          {/* LAYER 2: Authentic Edge Spots (Stripes) */}
          <circle 
            cx="50" 
            cy="50" 
            r="41" 
            fill="none" 
            stroke={config.stripeColor} 
            strokeWidth="10" 
            strokeDasharray="14.5 11.7" 
            strokeLinecap="butt"
          />

          {/* LAYER 3: Outer Clay Ring Overlay */}
          <circle cx="50" cy="50" r="38" fill={config.primary} />

          {/* LAYER 4: Traditional Casino Inner Grooves */}
          <circle cx="50" cy="50" r="35" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="0.8" />
          <circle cx="50" cy="50" r="32" fill="none" stroke="rgba(0,0,0,0.25)" strokeWidth="0.8" />

          {/* LAYER 5: Center Inlay Disc */}
          <circle cx="50" cy="50" r="27" fill="rgba(0,0,0,0.25)" />
          <circle cx="50" cy="50" r="26" fill={config.primary} />

          {/* Subtly lighter center ring gradient for 3D depth */}
          <radialGradient id={`clayShub-r-${value}`} cx="45%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.4" />
          </radialGradient>
          <circle cx="50" cy="50" r="26" fill={`url(#clayShub-r-${value})`} />

          {/* LAYER 6: Inner Groove Accent */}
          <circle cx="50" cy="50" r="25" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5" />

          {/* LAYER 7: Denomination Text */}
          <text
            x="50"
            y="56"
            textAnchor="middle"
            fill={config.textColor}
            fontSize="18"
            fontWeight="900"
            fontFamily="'Inter', sans-serif"
            letterSpacing="-0.03em"
            filter="drop-shadow(0px 1.5px 2px rgba(0,0,0,0.6))"
          >
            {config.label}
          </text>
        </svg>

        {/* Active subtle halo outline ring (replaces bright flashing glow) */}
        {isSelected && (
          <div className="absolute inset-[-4px] rounded-full border-2 border-dashed border-amber-400/80 animate-[spin_20s_linear_infinite] pointer-events-none" />
        )}
      </div>
    </div>
  );
};

interface ChipFly {
  id: number;
  val: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

interface LightningStrike {
  num: number;
  mult: number;
}

export default function LiveRoulette({
  user,
  onUpdateUser,
  onAddTransaction,
  onClose,
  globalSettings,
  isClassic = false
}: LiveRouletteProps) {
  // Game state: 'betting' | 'closing' | 'lightning' | 'spinning' | 'winning' | 'payout'
  const [gameState, setGameState] = useState<'betting' | 'closing' | 'lightning' | 'spinning' | 'winning' | 'payout'>('betting');
  const [countdown, setCountdown] = useState<number>(7);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  
  // Chip management
  const CHIP_VALUES = [3, 10, 20, 50, 100, 500, 1000, 5000, 25000, 100000, 500000];
  const [selectedChip, setSelectedChip] = useState<number>(100);
  const [chipMenuOpen, setChipMenuOpen] = useState<boolean>(false);
  const [currentBets, setCurrentBets] = useState<Record<string, number>>({});
  const [previousBets, setPreviousBets] = useState<Record<string, number>>({});
  const [betHistoryStack, setBetHistoryStack] = useState<Record<string, number>[]>([]);
  const [flyingChips, setFlyingChips] = useState<ChipFly[]>([]);

  // Spin outputs
  const [winningNumber, setWinningNumber] = useState<number | null>(null);
  const [lightningStrikes, setLightningStrikes] = useState<LightningStrike[]>([]);
  const [showWinningMessage, setShowWinningMessage] = useState<boolean>(false);
  const [roundEarnings, setRoundEarnings] = useState<number>(0);
  const [roundWinMultiplier, setRoundWinMultiplier] = useState<number>(0);
  
  // Statistics and historical lists
  const [history, setHistory] = useState<{ num: number; mult?: number }[]>([
    { num: 17 },
    { num: 21, mult: 500 },
    { num: 29 },
    { num: 25 },
    { num: 26 },
    { num: 34, mult: 200 },
    { num: 18 },
    { num: 2 },
    { num: 24 },
    { num: 1, mult: 50 },
    { num: 0 },
    { num: 27, mult: 1000 },
    { num: 22 },
    { num: 36 },
    { num: 12 }
  ]);
  const [pingSpeed, setPingSpeed] = useState<number>(34);
  const [showStatsModal, setShowStatsModal] = useState<boolean>(false);
  const [cameraShake, setCameraShake] = useState<boolean>(false);
  
  // Canvas elements
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameId = useRef<number | null>(null);
  const woodPatternRef = useRef<HTMLCanvasElement | null>(null);

  // Sound triggers helper
  const triggerSound = (action: 'chip' | 'tick' | 'lightning' | 'spin' | 'peg' | 'win' | 'bigwin') => {
    if (!soundEnabled) return;
    switch (action) {
      case 'chip': audioSynth.playChip(); break;
      case 'tick': audioSynth.playTick(); break;
      case 'lightning': audioSynth.playLightning(); break;
      case 'spin': audioSynth.playSpin(); break;
      case 'peg': audioSynth.playPegClick(); break;
      case 'win': audioSynth.playWin(); break;
      case 'bigwin': audioSynth.playBigWin(); break;
    }
  };

  // Keep track of network ping simulation
  useEffect(() => {
    const int = setInterval(() => {
      setPingSpeed(Math.floor(25 + Math.random() * 20));
    }, 4000);
    return () => clearInterval(int);
  }, []);

  const [footerTime, setFooterTime] = useState<string>('');
  
  // Dynamic ticking clock for live footer
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hrs = String(now.getHours()).padStart(2, '0');
      const mins = String(now.getMinutes()).padStart(2, '0');
      const secs = String(now.getSeconds()).padStart(2, '0');
      setFooterTime(`${hrs}:${mins}:${secs}`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Main countdown timer loop
  useEffect(() => {
    let timer: any;
    if (gameState === 'betting') {
      if (countdown > 0) {
        timer = setTimeout(() => {
          setCountdown((prev) => prev - 1);
          if (countdown <= 5) {
            triggerSound('tick');
          }
        }, 1000);
      } else {
        // Go to Closing status
        setGameState('closing');
        setCountdown(0);
        setTimeout(() => {
          startSpinPhase();
        }, 1500);
      }
    }
    return () => clearTimeout(timer);
  }, [countdown, gameState]);

  // Spin Phase
  const startSpinPhase = () => {
    setGameState('spinning');
    triggerSound('spin');

    // Pre-determine the winning outcome
    const winNum = Math.floor(Math.random() * 37);
    setWinningNumber(winNum);

    // Generate lightning strikes if not classic
    if (!isClassic) {
      // Transition to 'lightning' state after 1.5 seconds of spinning
      setTimeout(() => {
        setGameState('lightning');
        triggerSound('lightning');
        
        const count = Math.floor(Math.random() * 3) + 1; // 1 to 3 lightning numbers
        const strikes: LightningStrike[] = [];
        const possibleMults = [50, 100, 150, 200, 250, 300, 400, 500];
        
        const usedNums = new Set<number>();
        for (let i = 0; i < count; i++) {
          let num = Math.floor(Math.random() * 37);
          while (usedNums.has(num)) {
            num = Math.floor(Math.random() * 37);
          }
          usedNums.add(num);
          const mult = possibleMults[Math.floor(Math.random() * possibleMults.length)];
          strikes.push({ num, mult });
        }
        setLightningStrikes(strikes);
        
        // Return to 'spinning' after 2 seconds
        setTimeout(() => {
          setGameState('spinning');
        }, 2000);
      }, 1500);
    }

    // Let the spin take 5.5 seconds for incredible realism
    setTimeout(() => {
      revealWinningNumber(winNum);
    }, 5500);
  };

  // Reveal Winning outcome
  const revealWinningNumber = (winNum: number) => {
    setGameState('winning');
    
    // If classic: 35x payout. If lightning: 29x payout unless hit by lightning!
    let winMult = isClassic ? 35 : 29;
    const hitStrike = !isClassic ? lightningStrikes.find(s => s.num === winNum) : null;
    if (hitStrike) {
      winMult = hitStrike.mult;
    }

    // Payout calculation
    let totalWin = 0;
    
    // Calculate bets
    Object.keys(currentBets).forEach((betKey) => {
      const betVal = Number(currentBets[betKey] || 0);
      // 1. Straight Up numbers (0-36)
      if (!isNaN(Number(betKey))) {
        if (Number(betKey) === winNum) {
          totalWin += betVal * winMult;
        }
      }
      // 2. Red / Black
      else if (betKey === 'red' && getNumberColor(winNum) === 'red') {
        totalWin += betVal * 2;
      }
      else if (betKey === 'black' && getNumberColor(winNum) === 'black') {
        totalWin += betVal * 2;
      }
      // 3. Even / Odd
      else if (betKey === 'even' && winNum !== 0 && winNum % 2 === 0) {
        totalWin += betVal * 2;
      }
      else if (betKey === 'odd' && winNum !== 0 && winNum % 2 !== 0) {
        totalWin += betVal * 2;
      }
      // 4. Low (1-18) / High (19-36)
      else if (betKey === 'low' && winNum >= 1 && winNum <= 18) {
        totalWin += betVal * 2;
      }
      else if (betKey === 'high' && winNum >= 19 && winNum <= 36) {
        totalWin += betVal * 2;
      }
      // 5. Dozens: 1st 12 (1-12), 2nd 12 (13-24), 3rd 12 (25-36)
      else if (betKey === '1st12' && winNum >= 1 && winNum <= 12) {
        totalWin += betVal * 3;
      }
      else if (betKey === '2nd12' && winNum >= 13 && winNum <= 24) {
        totalWin += betVal * 3;
      }
      else if (betKey === '3rd12' && winNum >= 25 && winNum <= 36) {
        totalWin += betVal * 3;
      }
      // 6. Columns (Col1, Col2, Col3)
      // Col 1: 1, 4, 7, 10, 13, 16, 19, 22, 25, 28, 31, 34
      else if (betKey === 'col1' && winNum !== 0 && (winNum - 1) % 3 === 0) {
        totalWin += betVal * 3;
      }
      // Col 2: 2, 5, 8, 11, 14, 17, 20, 23, 26, 29, 32, 35
      else if (betKey === 'col2' && winNum !== 0 && (winNum - 2) % 3 === 0) {
        totalWin += betVal * 3;
      }
      // Col 3: 3, 6, 9, 12, 15, 18, 21, 24, 27, 30, 33, 36
      else if (betKey === 'col3' && winNum !== 0 && winNum % 3 === 0) {
        totalWin += betVal * 3;
      }
    });

    setRoundEarnings(totalWin);
    setRoundWinMultiplier(winMult);

    // Save previous round bets for "rebet"
    setPreviousBets(currentBets);

    if (totalWin > 0) {
      // Big win or regular win triggers
      if (totalWin >= selectedChip * 10) {
        triggerSound('bigwin');
        setCameraShake(true);
        setTimeout(() => setCameraShake(false), 1200);
      } else {
        triggerSound('win');
      }

      // Update User Wallet & Add transaction
      const finalBal = user.walletBalance + totalWin;
      onUpdateUser({
        ...user,
        walletBalance: finalBal
      });

      onAddTransaction({
        id: `roulette-win-${Date.now()}`,
        type: 'win',
        amount: totalWin,
        timestamp: new Date().toLocaleTimeString(),
        status: 'SUCCESS',
        description: `Won ₹${totalWin.toLocaleString()} on Live Roulette! (Win num: ${winNum})`
      });
    }

    // Push to top history
    setHistory((prev) => [{ num: winNum }, ...prev.slice(0, 14)]);
    setShowWinningMessage(true);

    // Proceed to payout display (3 seconds) then reset
    setTimeout(() => {
      setGameState('payout');
      setTimeout(() => {
        // Reset game for next round
        setCurrentBets({});
        setLightningStrikes([]);
        setWinningNumber(null);
        setShowWinningMessage(false);
        setRoundEarnings(0);
        setRoundWinMultiplier(0);
        setCountdown(7);
        setGameState('betting');
      }, 4000);
    }, 3500);
  };

  // Handle betting interactions
  const placeBetOnCell = (betKey: string, e: React.MouseEvent<HTMLDivElement>) => {
    if (gameState !== 'betting') return;

    // Check balance
    const currentBetAmountOnThisCell = currentBets[betKey] || 0;
    const totalBetInRound = Object.keys(currentBets).reduce((sum, key) => sum + Number(currentBets[key] || 0), 0);
    
    if (user.walletBalance < selectedChip) {
      alert("Insufficient Balance in your INR Wallet! Please deposit funds first.");
      return;
    }

    if (totalBetInRound + selectedChip > 500000) {
      alert("Maximum total bet allowed is 500,000 INR.");
      return;
    }

    triggerSound('chip');

    // Store previous bet state in history stack for UNDO capability
    setBetHistoryStack((prev) => [...prev, { ...currentBets }]);

    // Deduct user wallet balance
    onUpdateUser({
      ...user,
      walletBalance: user.walletBalance - selectedChip
    });

    // Set new bets map
    setCurrentBets((prev) => ({
      ...prev,
      [betKey]: currentBetAmountOnThisCell + selectedChip
    }));
  };

  // Undo last placed bet
  const handleUndo = () => {
    playClickSound();
    if (gameState !== 'betting' || betHistoryStack.length === 0) return;

    const lastState = betHistoryStack[betHistoryStack.length - 1];
    
    // Calculate refund
    const currentTotal = Object.keys(currentBets).reduce((sum, key) => sum + Number(currentBets[key] || 0), 0);
    const lastTotal = Object.keys(lastState).reduce((sum, key) => sum + Number(lastState[key] || 0), 0);
    const refund = currentTotal - lastTotal;

    if (refund > 0) {
      onUpdateUser({
        ...user,
        walletBalance: user.walletBalance + refund
      });
    }

    setCurrentBets(lastState);
    setBetHistoryStack((prev) => prev.slice(0, -1));
  };

  // Clear all bets
  const handleClearBets = () => {
    playClickSound();
    if (gameState !== 'betting') return;

    const currentTotal = Object.keys(currentBets).reduce((sum, key) => sum + Number(currentBets[key] || 0), 0);
    if (currentTotal > 0) {
      onUpdateUser({
        ...user,
        walletBalance: user.walletBalance + currentTotal
      });
      setCurrentBets({});
      setBetHistoryStack([]);
    }
  };

  // Double all active bets
  const handleDoubleBets = () => {
    playClickSound();
    if (gameState !== 'betting') return;
    const currentTotal = Object.keys(currentBets).reduce((sum, key) => sum + Number(currentBets[key] || 0), 0);
    
    if (currentTotal === 0 || user.walletBalance < currentTotal) return;

    if (currentTotal * 2 > 500000) {
      alert("Maximum total bet allowed is 500,000 INR.");
      return;
    }

    onUpdateUser({
      ...user,
      walletBalance: user.walletBalance - currentTotal
    });

    setBetHistoryStack((prev) => [...prev, { ...currentBets }]);

    const doubled: Record<string, number> = {};
    Object.keys(currentBets).forEach((k) => {
      doubled[k] = Number(currentBets[k] || 0) * 2;
    });
    setCurrentBets(doubled);
  };

  // Repeat Previous Round Bets
  const handleRebet = () => {
    playClickSound();
    if (gameState !== 'betting') return;
    const prevTotal = Object.keys(previousBets).reduce((sum, key) => sum + Number(previousBets[key] || 0), 0);
    
    if (prevTotal === 0 || user.walletBalance < prevTotal) return;

    if (prevTotal > 500000) {
      alert("Maximum total bet allowed is 500,000 INR.");
      return;
    }

    onUpdateUser({
      ...user,
      walletBalance: user.walletBalance - prevTotal
    });

    setBetHistoryStack((prev) => [...prev, { ...currentBets }]);
    setCurrentBets(previousBets);
  };

  const playClickSound = () => {
    triggerSound('chip');
  };

  // Total bet indicator
  const totalBetsAmount = Object.keys(currentBets).reduce((sum, key) => sum + Number(currentBets[key] || 0), 0);

  // Drawing the 3D-feeling roulette wheel on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Apply high-DPI (Retina) scaling to make the wheel and numbers crystal clear
    const dpr = window.devicePixelRatio || 2;
    const baseSize = 400;
    canvas.width = baseSize * dpr;
    canvas.height = baseSize * dpr;
    ctx.scale(dpr, dpr);

    let wheelAngle = 0;
    let ballAngle = Math.random() * Math.PI * 2;
    let ballRadius = 106; 
    let wheelSpeed = 0.038; // radians per frame
    let ballSpeed = -0.16; // counter rotating
    let ballAnglePreBounce: number | null = null;

    // Deceleration & landing simulation control variables
    let spinStartedAt = 0;
    const spinDuration = 5500; // ms

    const drawWheel = (angle: number) => {
      ctx.clearRect(0, 0, 400, 400);
      const cx = 200;
      const cy = 200;

      // Ensure we have a high-resolution offscreen walnut burl wood texture pattern
      if (!woodPatternRef.current) {
        const offscreen = document.createElement('canvas');
        offscreen.width = 512;
        offscreen.height = 512;
        const octx = offscreen.getContext('2d');
        if (octx) {
          // Base beautiful warm golden orange/brown walnut tone
          octx.fillStyle = '#a65618'; 
          octx.fillRect(0, 0, 512, 512);

          const ocx = 256, ocy = 256;
          
          // 1. Organic soft ambient gradients representing wood color zones
          for (let i = 0; i < 22; i++) {
            const rx = Math.random() * 512;
            const ry = Math.random() * 512;
            const rad = 100 + Math.random() * 180;
            const grad = octx.createRadialGradient(rx, ry, 0, rx, ry, rad);
            const colors = [
              'rgba(50, 15, 4, 0.52)',   // dark espresso
              'rgba(145, 68, 12, 0.38)',  // glowing amber
              'rgba(242, 160, 32, 0.22)', // bright gold highlight
              'rgba(30, 8, 2, 0.58)',     // deep chocolate lines
              'rgba(82, 30, 6, 0.42)'     // warm medium mahogany
            ];
            grad.addColorStop(0, colors[Math.floor(Math.random() * colors.length)]);
            grad.addColorStop(1, 'rgba(0,0,0,0)');
            octx.fillStyle = grad;
            octx.beginPath();
            octx.arc(rx, ry, rad, 0, Math.PI * 2);
            octx.fill();
          }

          // 2. High density concentric burls (curving grain rings) with rich wave noise
          octx.lineWidth = 1.6;
          for (let r = 70; r < 360; r += 1.8) {
            octx.beginPath();
            for (let theta = 0; theta <= Math.PI * 2 + 0.05; theta += 0.02) {
              const noise = Math.sin(theta * 5 + r * 0.05) * 5.2 +
                            Math.cos(theta * 12 - r * 0.03) * 2.8 +
                            Math.sin(theta * 2 + r * 0.12) * 7.5 +
                            Math.cos(theta * 22 + r * 0.01) * 1.0;
              const dr = r + noise;
              const px = ocx + Math.cos(theta) * dr;
              const py = ocy + Math.sin(theta) * dr;
              if (theta === 0) {
                octx.moveTo(px, py);
              } else {
                octx.lineTo(px, py);
              }
            }
            octx.strokeStyle = `rgba(28, 7, 1, ${0.12 + Math.random() * 0.14})`;
            octx.stroke();
          }

          // 3. Add 10 spectacular walnut burl "eyes" (knots/burl clusters)
          const numKnots = 10;
          for (let k = 0; k < numKnots; k++) {
            const angle = (k * Math.PI * 2) / numKnots + Math.random() * 0.3;
            const dist = 180 + Math.random() * 40;
            const kx = ocx + Math.cos(angle) * dist;
            const ky = ocy + Math.sin(angle) * dist;

            for (let r = 4; r < 55; r += 2) {
              octx.beginPath();
              for (let theta = 0; theta <= Math.PI * 2; theta += 0.08) {
                const noise = Math.sin(theta * 3 + k * 1.5) * (r * 0.14) + Math.cos(theta * 7) * 1.2;
                const dr = r + noise;
                const px = kx + Math.cos(theta) * dr;
                const py = ky + Math.sin(theta) * dr;
                if (theta === 0) {
                  octx.moveTo(px, py);
                } else {
                  octx.lineTo(px, py);
                }
              }
              octx.strokeStyle = `rgba(24, 5, 1, ${0.18 * (1 - r / 55)})`;
              octx.stroke();
            }
          }

          woodPatternRef.current = offscreen;
        }
      }

      // 1. Draw elegant outer Walnut Wood Ring (Outer rim)
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, 188, 0, Math.PI * 2);
      ctx.closePath();
      
      if (woodPatternRef.current) {
        const pattern = ctx.createPattern(woodPatternRef.current, 'no-repeat');
        if (pattern) {
          const matrix = new DOMMatrix().translate(cx - 256, cy - 256);
          pattern.setTransform(matrix);
          ctx.fillStyle = pattern;
          ctx.fill();
        }
      } else {
        ctx.fillStyle = '#8f4410'; 
        ctx.fill();
      }
      ctx.restore();

      // 1b. Overlay a rich, 3D radial gradient on top of the outer Walnut wood to give it volumetric roundness
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, 188, 0, Math.PI * 2);
      const wood3DGrad = ctx.createRadialGradient(cx, cy, 142, cx, cy, 189);
      wood3DGrad.addColorStop(0, 'rgba(10, 3, 0, 0.98)');   
      wood3DGrad.addColorStop(0.12, 'rgba(40, 15, 4, 0.42)'); 
      wood3DGrad.addColorStop(0.40, 'rgba(145, 68, 12, 0.0)'); 
      wood3DGrad.addColorStop(0.72, 'rgba(35, 12, 2, 0.25)'); 
      wood3DGrad.addColorStop(0.94, 'rgba(12, 3, 1, 0.78)');  
      wood3DGrad.addColorStop(1, 'rgba(0, 0, 0, 0.97)');       
      ctx.fillStyle = wood3DGrad;
      ctx.fill();
      ctx.restore();

      // 1c. Glossy lacquer shine (concentric mirror reflections from studio light boxes)
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, 184, Math.PI * 0.95, Math.PI * 1.55);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 6;
      ctx.stroke();
      
      ctx.beginPath();
      ctx.arc(cx, cy, 182, Math.PI * -0.05, Math.PI * 0.55);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();

      // 1d. Double machined outer gold rim accent bevels (brushed gold metal rim)
      ctx.beginPath();
      ctx.arc(cx, cy, 186.5, 0, Math.PI * 2);
      const outerGoldGrad = ctx.createRadialGradient(cx, cy, 185, cx, cy, 188);
      outerGoldGrad.addColorStop(0, '#543b08');
      outerGoldGrad.addColorStop(0.3, '#D4AF37'); 
      outerGoldGrad.addColorStop(0.6, '#FFF5CC'); 
      outerGoldGrad.addColorStop(0.8, '#C59B27');
      outerGoldGrad.addColorStop(1, '#241701');
      ctx.strokeStyle = outerGoldGrad;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, 184.5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 0.5;
      ctx.stroke();

      // Inner transition rim between wood and track
      ctx.beginPath();
      ctx.arc(cx, cy, 155.5, 0, Math.PI * 2);
      ctx.strokeStyle = '#4A3705';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // 2. High-Gloss Piano Black Lacquer Track (Ball track channel, Radius 154 down to 126)
      ctx.beginPath();
      ctx.arc(cx, cy, 154, 0, Math.PI * 2);
      ctx.arc(cx, cy, 126, 0, Math.PI * 2, true);
      const blackTrackGrad = ctx.createRadialGradient(cx, cy, 126, cx, cy, 154);
      blackTrackGrad.addColorStop(0, '#040405');     
      blackTrackGrad.addColorStop(0.3, '#0c0d10');   
      blackTrackGrad.addColorStop(0.55, '#202228');  
      blackTrackGrad.addColorStop(0.7, '#131418');   
      blackTrackGrad.addColorStop(0.9, '#2a2b32');   
      blackTrackGrad.addColorStop(1, '#020202');     
      ctx.fillStyle = blackTrackGrad;
      ctx.fill();

      // Concentric structural metal grooves inside the black track for physical realism
      ctx.beginPath();
      ctx.arc(cx, cy, 148, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 0.8;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, 134, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Outer track gold circle (Machined brass bezel band)
      ctx.beginPath();
      ctx.arc(cx, cy, 142, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.5)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // High quality glossy reflections on the piano black lacquer track
      ctx.save();
      const glossTrackGrad = ctx.createLinearGradient(60, 60, 340, 340);
      glossTrackGrad.addColorStop(0, 'rgba(255, 255, 255, 0.11)');
      glossTrackGrad.addColorStop(0.4, 'rgba(255, 255, 255, 0)');
      glossTrackGrad.addColorStop(0.6, 'rgba(255, 255, 255, 0.01)');
      glossTrackGrad.addColorStop(1, 'rgba(255, 255, 255, 0.08)');
      ctx.beginPath();
      ctx.arc(cx, cy, 153, 0, Math.PI * 2);
      ctx.arc(cx, cy, 127, 0, Math.PI * 2, true);
      ctx.fillStyle = glossTrackGrad;
      ctx.fill();
      ctx.restore();

      // 2b. Brushed Gold Peg Markers / Deflectors (Diamond pins - Stationary deflectors)
      for (let i = 0; i < 8; i++) {
        const pegAngle = (i * Math.PI * 2) / 8 + Math.PI / 8;
        const px = cx + Math.cos(pegAngle) * 142;
        const py = cy + Math.sin(pegAngle) * 142;
        
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(pegAngle + Math.PI / 4);
        
        // Deflector shadow (soft drop shadow)
        ctx.beginPath();
        ctx.moveTo(0, -7);
        ctx.lineTo(5, 0);
        ctx.lineTo(0, 7);
        ctx.lineTo(-5, 0);
        ctx.closePath();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
        ctx.fill();
        
        // Deflector body
        ctx.beginPath();
        ctx.moveTo(-0.5, -6.5);
        ctx.lineTo(4, -0.5);
        ctx.lineTo(-0.5, 5.5);
        ctx.lineTo(-4.5, -0.5);
        ctx.closePath();
        
        const deflectorGrad = ctx.createLinearGradient(-4.5, -4.5, 4, 4);
        deflectorGrad.addColorStop(0, '#FFFFFF'); 
        deflectorGrad.addColorStop(0.25, '#FFEAA5'); 
        deflectorGrad.addColorStop(0.7, '#C59B27'); 
        deflectorGrad.addColorStop(1, '#533B05'); 
        ctx.fillStyle = deflectorGrad;
        ctx.fill();
        
        // Facet reflection lines
        ctx.beginPath();
        ctx.moveTo(-0.5, -6.5);
        ctx.lineTo(0, -0.5);
        ctx.lineTo(-4.5, -0.5);
        ctx.closePath();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.fill();

        ctx.restore();
      }

      // 3. Draw deep, realistic pockets (Alternating Red/Black/Green, Radius 126 down to 92)
      const numPockets = 37;
      const arcWidth = (Math.PI * 2) / numPockets;

      for (let i = 0; i < numPockets; i++) {
        const currentNum = WHEEL_NUMBERS[i];
        const col = getNumberColor(currentNum);
        const pocketStartAngle = angle + i * arcWidth - arcWidth / 2;
        const pocketEndAngle = pocketStartAngle + arcWidth;

        // Pocket sector fill
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, 125, pocketStartAngle, pocketEndAngle);
        ctx.closePath();

        let fillCol = '#111111';
        if (col === 'green') fillCol = '#0c5c36'; 
        else if (col === 'red') fillCol = '#9e141b'; 
        else fillCol = '#131316'; 

        ctx.fillStyle = fillCol;
        ctx.fill();

        // High realistic deep pocket wall shadowing (Radial inner shading)
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(pocketStartAngle) * 92, cy + Math.sin(pocketStartAngle) * 92);
        ctx.lineTo(cx + Math.cos(pocketStartAngle) * 125, cy + Math.sin(pocketStartAngle) * 125);
        ctx.arc(cx, cy, 125, pocketStartAngle, pocketEndAngle);
        ctx.lineTo(cx + Math.cos(pocketEndAngle) * 92, cy + Math.sin(pocketEndAngle) * 92);
        ctx.closePath();
        
        const pocketDepthGrad = ctx.createRadialGradient(cx, cy, 92, cx, cy, 125);
        pocketDepthGrad.addColorStop(0, 'rgba(0, 0, 0, 0)');
        pocketDepthGrad.addColorStop(0.65, 'rgba(0, 0, 0, 0.15)');
        pocketDepthGrad.addColorStop(1, 'rgba(0, 0, 0, 0.78)'); 
        ctx.fillStyle = pocketDepthGrad;
        ctx.fill();

        // Pocket separator blade (Metal dividers with 3D shadow/highlight sides)
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(pocketStartAngle) * 92, cy + Math.sin(pocketStartAngle) * 92);
        ctx.lineTo(cx + Math.cos(pocketStartAngle) * 125, cy + Math.sin(pocketStartAngle) * 125);
        ctx.strokeStyle = '#1a1102'; 
        ctx.lineWidth = 2.4;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(pocketStartAngle) * 92, cy + Math.sin(pocketStartAngle) * 92);
        ctx.lineTo(cx + Math.cos(pocketStartAngle) * 125, cy + Math.sin(pocketStartAngle) * 125);
        
        const divGold = ctx.createLinearGradient(
          cx + Math.cos(pocketStartAngle) * 92, cy + Math.sin(pocketStartAngle) * 92,
          cx + Math.cos(pocketStartAngle) * 125, cy + Math.sin(pocketStartAngle) * 125
        );
        divGold.addColorStop(0, '#FFE899');
        divGold.addColorStop(0.5, '#C59B27');
        divGold.addColorStop(1, '#D4AF37');
        
        ctx.strokeStyle = divGold;
        ctx.lineWidth = 1.0;
        ctx.stroke();

        // 4. Draw elegant number labels inside the black number ring area
        ctx.save();
        ctx.translate(cx, cy);
        const textAngle = pocketStartAngle + arcWidth / 2;
        ctx.rotate(textAngle + Math.PI / 2);
        
        // Use a classic premium serif font family to match luxury physical casino wheels
        ctx.font = 'bold 12.5px "Georgia", "Times New Roman", "Playfair Display", serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // A. Delicate 3D engraved physical depth shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
        ctx.fillText(currentNum.toString(), 0.6, -107.5);
        
        // B. Pure satin ivory-white lacquer paint for extreme realistic contrast (No fake outline stroke)
        ctx.fillStyle = '#FFFFFA';
        ctx.fillText(currentNum.toString(), 0, -108.5);
        ctx.restore();
      }

      // 4b. Inner golden border ring of pockets (Radius 92 separates pockets from wood cone)
      ctx.beginPath();
      ctx.arc(cx, cy, 92.5, 0, Math.PI * 2);
      const innerGoldRim = ctx.createRadialGradient(cx, cy, 91, cx, cy, 94);
      innerGoldRim.addColorStop(0, '#CCA429');
      innerGoldRim.addColorStop(0.5, '#FFF2BF');
      innerGoldRim.addColorStop(1, '#5E4506');
      ctx.strokeStyle = innerGoldRim;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Ambient pocket drop shadow
      ctx.beginPath();
      ctx.arc(cx, cy, 94, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // 5. INNER WALNUT WOOD CONE BASE (Radius 92 down to 32)
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, 91, 0, Math.PI * 2);
      ctx.closePath();
      
      if (woodPatternRef.current) {
        const pattern = ctx.createPattern(woodPatternRef.current, 'no-repeat');
        if (pattern) {
          const matrix = new DOMMatrix().translate(cx - 256, cy - 256);
          pattern.setTransform(matrix);
          ctx.fillStyle = pattern;
          ctx.fill();
        }
      } else {
        ctx.fillStyle = '#6e3008';
        ctx.fill();
      }
      ctx.restore();

      // Cone 3D volumetric shading
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, 91, 0, Math.PI * 2);
      const coneShadingGrad = ctx.createRadialGradient(cx, cy, 32, cx, cy, 91);
      coneShadingGrad.addColorStop(0, 'rgba(0, 0, 0, 0.45)');   
      coneShadingGrad.addColorStop(0.2, 'rgba(120, 50, 10, 0.15)'); 
      coneShadingGrad.addColorStop(0.65, 'rgba(0, 0, 0, 0.15)'); 
      coneShadingGrad.addColorStop(0.92, 'rgba(0, 0, 0, 0.72)'); 
      coneShadingGrad.addColorStop(1, 'rgba(0, 0, 0, 0.95)');
      ctx.fillStyle = coneShadingGrad;
      ctx.fill();
      ctx.restore();

      // Lathe circular rings / inlay accents on wood cone base
      ctx.beginPath();
      ctx.arc(cx, cy, 75, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.38)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, 75, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.25)'; 
      ctx.lineWidth = 0.6;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, 52, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // 6. MULTI-TIERED POLISHED CHROME & GOLD CENTER SPINDLE (Radius 32 down to 0)
      ctx.save();
      ctx.translate(cx, cy);

      // --- Tier 1: Gold Base Ring (Radius 32) ---
      ctx.beginPath();
      ctx.arc(0, 0, 32, 0, Math.PI * 2);
      const turretBaseGrad = ctx.createRadialGradient(0, 0, 20, 0, 0, 32);
      turretBaseGrad.addColorStop(0, '#FFE899');
      turretBaseGrad.addColorStop(0.4, '#C59B27');
      turretBaseGrad.addColorStop(0.8, '#FFEFAA');
      turretBaseGrad.addColorStop(1, '#3E2E04');
      ctx.fillStyle = turretBaseGrad;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, 32, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.65)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // --- Tier 2: Heavy Polished Chrome Cylinder Collar (Radius 24) ---
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      const chromeCollarGrad = ctx.createRadialGradient(-4, -4, 2, 0, 0, 24);
      chromeCollarGrad.addColorStop(0, '#FFFFFF'); 
      chromeCollarGrad.addColorStop(0.15, '#E1E2E5');
      chromeCollarGrad.addColorStop(0.45, '#7F8187'); 
      chromeCollarGrad.addColorStop(0.7, '#EAEAED');
      chromeCollarGrad.addColorStop(0.9, '#454649');
      chromeCollarGrad.addColorStop(1, '#1A1A1B'); 
      ctx.fillStyle = chromeCollarGrad;
      ctx.fill();

      // --- Tier 3: Fluted Chrome Neck (Radius 17) ---
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      const chromeNeckGrad = ctx.createRadialGradient(4, 4, 1, 0, 0, 17);
      chromeNeckGrad.addColorStop(0, '#101011');
      chromeNeckGrad.addColorStop(0.3, '#505257');
      chromeNeckGrad.addColorStop(0.65, '#EAEAEE'); 
      chromeNeckGrad.addColorStop(0.85, '#8D8F96');
      chromeNeckGrad.addColorStop(1, '#2F3033');
      ctx.fillStyle = chromeNeckGrad;
      ctx.fill();

      // --- Tier 4: Top Gold Bezel Ring (Radius 12) ---
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      const goldBezelGrad = ctx.createRadialGradient(-2, -2, 0.5, 0, 0, 12);
      goldBezelGrad.addColorStop(0, '#FFFFFF');
      goldBezelGrad.addColorStop(0.3, '#FFE99F');
      goldBezelGrad.addColorStop(0.7, '#D4AF37');
      goldBezelGrad.addColorStop(1, '#4B3A03');
      ctx.fillStyle = goldBezelGrad;
      ctx.fill();

      // --- Tier 5: Top Specular Silver Cap Handle/Knob (Radius 8) ---
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      const capGrad = ctx.createRadialGradient(-2.5, -2.5, 0.5, 0, 0, 8);
      capGrad.addColorStop(0, '#FFFFFF'); 
      capGrad.addColorStop(0.2, '#F1F2F4');
      capGrad.addColorStop(0.55, '#68696F'); 
      capGrad.addColorStop(0.85, '#D6D8DC');
      capGrad.addColorStop(1, '#151516');
      ctx.fillStyle = capGrad;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.strokeStyle = '#1a1a1c';
      ctx.lineWidth = 0.5;
      ctx.stroke();

      ctx.restore();

      // 7. Dynamic HDRI Softbox Lights & Glass Dome Specular Glare 
      const studioLightGrad = ctx.createLinearGradient(40, 40, 360, 360);
      studioLightGrad.addColorStop(0, 'rgba(255, 255, 255, 0.17)');  
      studioLightGrad.addColorStop(0.25, 'rgba(255, 255, 255, 0.05)');
      studioLightGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0)');     
      studioLightGrad.addColorStop(0.75, 'rgba(255, 248, 220, 0.04)'); 
      studioLightGrad.addColorStop(1, 'rgba(0, 0, 0, 0.42)');         
      
      ctx.beginPath();
      ctx.arc(cx, cy, 188, 0, Math.PI * 2);
      ctx.fillStyle = studioLightGrad;
      ctx.fill();
    };

    const drawBall = (bAngle: number, bRadius: number) => {
      const cx = 200;
      const cy = 200;
      
      const bx = cx + Math.cos(bAngle) * bRadius;
      const by = cy + Math.sin(bAngle) * bRadius;

      // 1. DYNAMIC MOTION BLUR TRAIL:
      const isFast = gameState === 'spinning' && Math.abs(ballSpeed) > 0.08;
      
      if (isFast) {
        for (let t = 1; t <= 3; t++) {
          const trailAngle = bAngle - ballSpeed * t * 0.35;
          const trailRadius = bRadius; 
          const tx = cx + Math.cos(trailAngle) * trailRadius;
          const ty = cy + Math.sin(trailAngle) * trailRadius;
          const trailOpacity = 0.45 * (1 - t / 4);
          const trailSize = 7.5 - t * 0.4;

          ctx.save();
          ctx.beginPath();
          ctx.arc(tx, ty, trailSize, 0, Math.PI * 2);
          const trailGrad = ctx.createRadialGradient(tx - 2, ty - 2, 0.5, tx, ty, trailSize);
          trailGrad.addColorStop(0, `rgba(255, 255, 255, ${trailOpacity})`);
          trailGrad.addColorStop(0.5, `rgba(253, 253, 246, ${trailOpacity * 0.85})`);
          trailGrad.addColorStop(1, `rgba(180, 180, 175, ${trailOpacity * 0.2})`);
          ctx.fillStyle = trailGrad;
          ctx.fill();
          ctx.restore();
        }
      }

      // 2. Ivory Ball Shadow (Accurate soft shadow cast based on top-left light source)
      const shadowDist = 4.2;
      const shadowX = bx + shadowDist;
      const shadowY = by + shadowDist + 1.2;

      ctx.save();
      const shadowGrad = ctx.createRadialGradient(shadowX, shadowY, 0, shadowX, shadowY, 8.5);
      shadowGrad.addColorStop(0, 'rgba(0, 0, 0, 0.82)');   
      shadowGrad.addColorStop(0.4, 'rgba(0, 0, 0, 0.45)');  
      shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');       
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.arc(shadowX, shadowY, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 3. Draw premium Ivory Ceramic Ball with specular radial lighting
      ctx.save();
      ctx.beginPath();
      ctx.arc(bx, by, 7.5, 0, Math.PI * 2);
      const ballGrad = ctx.createRadialGradient(bx - 2.8, by - 2.8, 0.8, bx, by, 7.5);
      ballGrad.addColorStop(0, '#FFFFFF');     
      ballGrad.addColorStop(0.35, '#FEFDFB');   
      ballGrad.addColorStop(0.72, '#DFDDD5');   
      ballGrad.addColorStop(0.92, '#C2C2B8');   
      ballGrad.addColorStop(1, '#98988C');      
      ctx.fillStyle = ballGrad;
      ctx.fill();

      // 3b. Subtle amber rim reflection on the bottom-right of the ball
      ctx.beginPath();
      ctx.arc(bx, by, 7.5, 0, Math.PI * 2);
      const ambientReflectGrad = ctx.createRadialGradient(bx + 4.2, by + 4.2, 0.8, bx, by, 7.5);
      ambientReflectGrad.addColorStop(0, 'rgba(212, 175, 55, 0.28)'); 
      ambientReflectGrad.addColorStop(0.55, 'rgba(212, 175, 55, 0)');
      ctx.fillStyle = ambientReflectGrad;
      ctx.fill();

      // 3c. Pure white primary pin-point gloss hotspot reflection
      ctx.beginPath();
      ctx.arc(bx - 2.8, by - 2.8, 2.0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
      ctx.fill();

      ctx.restore();
    };

    const runRenderLoop = (timestamp: number) => {
      if (!spinStartedAt) spinStartedAt = timestamp;
      const elapsed = timestamp - spinStartedAt;

      // Realistically slow down the wheel slightly during the active spin for a beautiful inertia feel
      const progressRatio = Math.min(elapsed / spinDuration, 1);
      const currentWheelSpeed = 0.038 * (1 - progressRatio * 0.18);
      wheelAngle += currentWheelSpeed;

      if (gameState === 'spinning' || gameState === 'winning') {
        // Physical deceleration easing: models aerodynamic drag and kinetic friction
        const timeProgress = Math.min(elapsed / spinDuration, 1);
        // Exponential friction decay: starts quickly, slows down gradually
        const progress = 1 - Math.pow(1 - timeProgress, 1.75);

        if (progress < 0.55) {
          // Phase 1: High Track Roll (Fast counter-clockwise spin around the track)
          ballSpeed = -0.19 * (1 - progress * 0.68);
          ballAngle += ballSpeed;
          ballRadius = 152; // hugs the outer metal tracks
        } else if (progress < 0.78) {
          // Phase 2: Drop & Deflector Contact (Inward spiral and chaotic peg deflections)
          const dropProgress = (progress - 0.55) / 0.23; // 0 to 1
          
          // Smoother radial descent to 106
          const smoothDrop = Math.sin(dropProgress * Math.PI / 2);
          ballRadius = 152 - smoothDrop * 46;
          
          ballSpeed = -0.11 * (1 - dropProgress * 0.82);
          
          // Add micro angular bumps and rattling to simulate hitting stationary peg/diamond deflectors
          const bounceJitter = Math.sin(progress * 85) * 0.012 * (1 - dropProgress);
          ballAngle += ballSpeed + bounceJitter;

          // Radial bouncing offset as it drops
          const radialJitter = Math.max(0, Math.sin(progress * 120)) * 4.5 * (1 - dropProgress);
          ballRadius += radialJitter;

          // Rattling clicks sound trigger
          if (Math.random() < 0.22) {
            triggerSound('peg');
          }
        } else {
          // Phase 3: Pocket Bouncing & Settling
          const pathProgress = (progress - 0.78) / 0.22; // 0 to 1
          
          if (winningNumber !== null) {
            // Find index of winning number on the physical wheel numbers wheel
            const targetIdx = WHEEL_NUMBERS.indexOf(winningNumber);
            const numPockets = 37;
            const pocketArcWidth = (Math.PI * 2) / numPockets;
            
            // Calculate absolute target position in world coordinates
            const targetPocketAngle = targetIdx * pocketArcWidth;
            
            // Winning pocket shifts with rotating wheel
            const targetWorldAngle = wheelAngle + targetPocketAngle;

            // Cache current pre-bounce angle at the exact start of Phase 3 to guarantee continuity
            if (ballAnglePreBounce === null) {
              ballAnglePreBounce = ballAngle;
            }

            const initialBallAngle = ballAnglePreBounce;
            
            // Calculate starting relative angle (where the ball is situated relative to the target pocket)
            const relStart = initialBallAngle - targetWorldAngle;
            
            // Since the ball has strong counter-clockwise momentum (its angle is decreasing),
            // the relative angle must continue to decrease in the negative direction until it settles at 0 
            // (or a multiple of 2 * Math.PI). To make the transition completely genuine and remove all
            // backward/reverse movement, we lock the final relative angle target to be the nearest multiple 
            // of 2 * Math.PI that is strictly LESS than or equal to relStart.
            const k = Math.floor(relStart / (Math.PI * 2));
            const relEnd = (Math.PI * 2) * k;
            const relDiff = relEnd - relStart; // Always negative or zero, guaranteeing counter-clockwise travel

            // Smooth cubic ease-out curve for the main progression.
            // This replicates friction slowing down the ball's relative rolling speed smoothly over the slots.
            const transitionProgress = 1 - Math.pow(1 - pathProgress, 2.5);

            // Tighter, physically accurate damped pocket rattling.
            // As the ball passes over pocket dividers, it experiences small sinusoidal bounces.
            const bounceSpans = 0.55; // Tighter bounce span (covers ~3 pockets max) for a genuine premium weighted ivory feel
            const bounceFreq = Math.PI * 5.5; // Frequency of slot rattling
            const bounceTerm = Math.sin(pathProgress * bounceFreq) * bounceSpans * Math.pow(1 - pathProgress, 2.0);

            // Calculate the final continuous ball angle
            ballAngle = targetWorldAngle + relStart + relDiff * transitionProgress + bounceTerm;

            // Radius bouncing corresponds perfectly to crossing pocket divider walls (synced with bounceFreq)
            const radialBounceAmp = 12.0; 
            ballRadius = 106 + Math.abs(Math.sin(pathProgress * bounceFreq)) * radialBounceAmp * Math.pow(1 - pathProgress, 1.8);

            // Decelerating settle shake inside the pocket slot at the very end (perfect pocket fit)
            if (pathProgress > 0.82) {
              const microSettle = Math.sin(pathProgress * Math.PI * 16) * 1.2 * (1 - pathProgress);
              ballAngle += microSettle;
            }

            // Trigger click/peg sound on bounce peaks
            if (Math.abs(Math.sin(pathProgress * bounceFreq)) > 0.78 && Math.random() < 0.28) {
              triggerSound('peg');
            }
          }
        }
      } else {
        // Simple ambient idle spin
        ballAnglePreBounce = null; // reset for next spin
        ballAngle = wheelAngle + (WHEEL_NUMBERS.indexOf(winningNumber || 0) * (Math.PI * 2) / 37);
        ballRadius = 106;
      }

      drawWheel(wheelAngle);
      drawBall(ballAngle, ballRadius);

      animationFrameId.current = requestAnimationFrame(runRenderLoop);
    };

    // Trigger state change hooks
    if (gameState === 'spinning') {
      spinStartedAt = 0;
    }

    animationFrameId.current = requestAnimationFrame(runRenderLoop);

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [gameState, winningNumber]);

  const isExpanded = gameState === 'betting';

  return (
    <div className={`w-full min-h-screen bg-[#06070a] text-white flex flex-col relative select-none font-sans overflow-x-hidden ${cameraShake ? 'animate-shake' : ''}`}>
      {/* Real-time Luxury background neon auroras */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_0%,rgba(16,185,129,0.06),transparent_100%)] pointer-events-none z-0" />
      <div className="absolute top-[25%] left-1/2 -translate-x-1/2 w-full max-w-[480px] h-[300px] bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.04),transparent_70%)] pointer-events-none z-0" />
      
      {/* Dynamic top-left betting phase countdown timer */}
      <AnimatePresence>
        {gameState === 'betting' && (
          <motion.div
            initial={{ opacity: 0, x: -40, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -40, scale: 0.95 }}
            transition={{ type: 'spring', damping: 22, stiffness: 140 }}
            className={`fixed top-[76px] sm:top-[88px] left-4 z-[55] flex items-center gap-3 bg-black/85 border rounded-full px-4 py-2 shadow-2xl backdrop-blur-md transition-colors duration-300 ${
              countdown <= 5 
                ? 'border-red-500/50 shadow-red-500/20' 
                : 'border-[#10B981]/50 shadow-[#10B981]/20'
            }`}
          >
            <div className="relative flex items-center justify-center">
              {/* Pulsing glow ring */}
              <div className={`absolute inset-0 rounded-full animate-ping opacity-60 ${countdown <= 5 ? 'bg-red-500' : 'bg-[#10B981]'}`} />
              <div className={`relative w-8 h-8 rounded-full flex items-center justify-center border transition-colors ${
                countdown <= 5 
                  ? 'bg-red-500/20 border-red-500/40' 
                  : 'bg-[#10B981]/20 border-[#10B981]/40'
              }`}>
                <Timer className={`w-4 h-4 transition-colors ${countdown <= 5 ? 'text-red-500 animate-bounce' : 'text-[#10B981] animate-pulse'}`} />
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-[9px] font-sans font-black text-zinc-400 tracking-wider uppercase leading-none">TIME TO BET</span>
              <span className={`text-lg font-mono font-black leading-none mt-1 transition-colors ${countdown <= 5 ? 'text-red-500 animate-pulse' : 'text-white'}`}>
                {countdown}s
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* 1. TOP CONTROL & STATISTICS HEADER - NOW FIXED AT THE TOP (Sticks all the time as requested) */}
      <header className="fixed top-0 left-0 right-0 h-16 sm:h-18 bg-[#090a0f]/95 border-b border-[#cda250]/15 px-4 sm:px-6 flex items-center gap-4 z-50 backdrop-blur-md shadow-[0_4px_30px_rgba(0,0,0,0.8)] overflow-y-visible overflow-x-auto no-scrollbar">
        {/* Back Button */}
        <button
          onClick={onClose}
          className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-zinc-800 bg-zinc-900/60 hover:bg-zinc-800 text-zinc-300 hover:text-white transition-all active:scale-95 text-xs font-black tracking-wider uppercase shrink-0 cursor-pointer shadow-[0_2px_8px_rgba(0,0,0,0.4)]"
          title="Exit game"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Back</span>
        </button>
        
        <span className="text-xs sm:text-[13px] font-sans font-black text-[#8a8d9a] tracking-[0.15em] uppercase shrink-0 select-none">ROAD:</span>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-2 overflow-y-visible">
          {history.map((h, i) => {
            const col = getNumberColor(h.num);
            return (
              <motion.div 
                key={i}
                initial={{ opacity: 0, scale: 0.9, x: -10 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                className={`relative shrink-0 flex items-center justify-center rounded-[12px] h-10 w-10 sm:h-11 sm:w-11 text-xs sm:text-sm font-sans font-black border transition-all ${
                  col === 'red'
                    ? 'bg-[#dc2626] border-[#f43f5e]/30 text-white shadow-[0_4px_12px_rgba(220,38,38,0.4)]'
                    : col === 'black'
                      ? 'bg-[#13141b] border-zinc-800/80 text-zinc-100 shadow-[0_4px_10px_rgba(0,0,0,0.5)]'
                      : 'bg-[#059669] border-[#10b981]/30 text-white shadow-[0_4px_12px_rgba(16,185,129,0.4)]'
                }`}
              >
                <span>{h.num}</span>
                {h.mult && (
                  <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 text-[8px] bg-[#f4be1a] text-black px-1.5 py-0.5 rounded leading-none font-black border border-[#e5a80e] shadow-[0_2px_4px_rgba(0,0,0,0.4)] z-10 whitespace-nowrap">
                    {h.mult}x
                  </span>
                )}
              </motion.div>
            );
          })}
        </div>
      </header>

      {/* Spacer to push main content down below the fixed header */}
      <div className="h-16 sm:h-18 shrink-0 w-full" />

      {/* Floating fly chip instances */}
      <AnimatePresence>
        {flyingChips.map((fc) => (
          <motion.div
            key={fc.id}
            initial={{ left: fc.startX, top: fc.startY, scale: 1.5, opacity: 0.9 }}
            animate={{ left: fc.endX - 14, top: fc.endY - 14, scale: 0.8, opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="fixed z-[1000] pointer-events-none w-7 h-7"
          >
            <CasinoChip value={fc.val} />
          </motion.div>
        ))}
      </AnimatePresence>

      {/* 3. MAIN RESPONSIVE GAME BOARD */}
      <div className="w-full flex-1 flex flex-col lg:grid lg:grid-cols-12 lg:min-h-0 lg:overflow-hidden bg-[#07080a] relative z-10 pb-16 sm:pb-20">
        
        {/* LEFT SIDE: WHEEL & GRAPHICS PANEL */}
        <div className="w-full flex flex-col items-center justify-center p-3 relative z-10 min-h-0 bg-[#07080a] lg:col-span-7 xl:col-span-7">
          
          {/* Background neon grid lines */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:20px_20px] opacity-40 pointer-events-none" />

          {/* Wheel wrapper with perspective skew */}
          <div className="relative flex items-center justify-center shrink-0 w-[280px] h-[210px] sm:w-[340px] sm:h-[255px] md:w-[380px] md:h-[285px] lg:w-[420px] lg:h-[315px]">
            {/* Physically accurate 3D floor shadow cast by the elevated luxury wheel */}
            <div 
              style={{
                transform: 'perspective(900px) rotateX(35deg) translateY(42px) translateZ(-20px)',
              }}
              className="absolute bg-black/90 rounded-full filter blur-[18px] pointer-events-none mix-blend-multiply z-0 w-[250px] h-[250px] sm:w-[310px] sm:h-[310px] md:w-[350px] md:h-[350px] lg:w-[390px] lg:h-[390px]"
            />

            <div 
              style={{
                transform: 'perspective(900px) rotateX(35deg) rotateY(-1deg) rotateZ(1deg)',
                transformStyle: 'preserve-3d',
              }}
              className="rounded-full overflow-visible flex items-center justify-center shadow-[0_30px_70px_rgba(0,0,0,0.98),inset_0_4px_12px_rgba(255,255,255,0.12)] border border-[#cda250]/15 relative z-10 w-[280px] h-[280px] sm:w-[340px] sm:h-[340px] md:w-[380px] md:h-[380px] lg:w-[420px] lg:h-[420px]"
            >
              <canvas 
                ref={canvasRef} 
                width={400} 
                height={400} 
                className="rounded-full w-[280px] h-[280px] sm:w-[340px] sm:h-[340px] md:w-[380px] md:h-[380px] lg:w-[420px] lg:h-[420px]"
              />
            </div>

            {/* Holographic HUD center state display overlaying center wheel */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              {gameState === 'betting' && (
                <div className="flex flex-col items-center justify-center bg-black/75 border border-[#10B981]/25 px-5 py-2 rounded-2xl backdrop-blur-md shadow-[0_10px_35px_rgba(0,0,0,0.85)] text-center animate-pulse">
                  <span className="text-[8.5px] font-sans font-black text-[#10B981] tracking-[0.25em] uppercase">PLACE YOUR BETS</span>
                  <span className="text-2xl font-mono font-black text-white leading-none mt-1">{countdown}S</span>
                </div>
              )}
              {gameState === 'closing' && (
                <div className="flex flex-col items-center justify-center bg-black/85 border border-yellow-500/30 px-5 py-2 rounded-2xl backdrop-blur-md shadow-[0_10px_35px_rgba(234,179,8,0.25)] text-center animate-bounce">
                  <span className="text-[9px] font-sans font-black text-yellow-400 tracking-[0.18em] uppercase">BETS CLOSED</span>
                  <span className="text-[7.5px] text-zinc-500 font-mono mt-0.5 uppercase font-semibold">PREPARING WHEEL</span>
                </div>
              )}
              {gameState === 'lightning' && (
                <div className="flex flex-col items-center justify-center bg-zinc-950/90 border border-yellow-400/50 px-5 py-2.5 rounded-2xl backdrop-blur-md shadow-[0_0_20px_rgba(234,179,8,0.4)] text-center">
                  <span className="text-[8.5px] font-sans font-black text-yellow-400 tracking-[0.22em] uppercase flex items-center gap-1">
                    <Zap className="w-3 h-3 text-yellow-400 animate-bounce fill-yellow-400" /> LIGHTNING ROUND
                  </span>
                  <span className="text-[7px] text-zinc-400 font-mono mt-0.5 uppercase font-semibold">STRIKING ODDS</span>
                </div>
              )}
              {gameState === 'spinning' && (
                <div className="flex flex-col items-center justify-center bg-zinc-950/80 border border-zinc-800 px-5 py-1.5 rounded-2xl backdrop-blur-md shadow-[0_10px_35px_rgba(0,0,0,0.8)] text-center">
                  <span className="text-[8px] font-sans font-black text-zinc-400 tracking-[0.2em] uppercase">WHEEL SPINNING</span>
                  <span className="text-[7px] text-zinc-600 font-mono mt-0.5 uppercase font-semibold">IVORY ROLLING</span>
                </div>
              )}
              {gameState === 'winning' && (
                <div className="flex flex-col items-center justify-center bg-zinc-950/90 border border-yellow-500 px-6 py-2 rounded-2xl backdrop-blur-md shadow-[0_0_25px_rgba(234,179,8,0.4)] text-center">
                  <span className="text-[8px] font-sans font-black text-yellow-400 tracking-[0.25em] uppercase">WINNING OUTCOME</span>
                  <span className="text-3xl font-mono font-black text-white mt-1 leading-none">{winningNumber}</span>
                </div>
              )}
            </div>
          </div>

          {/* 4. LIGHTNING MULTIPLIERS STRUCK ROW PANEL (Displays lightning numbers of current round) */}
          <div className="w-full max-w-sm mt-4 mb-2">
            <AnimatePresence>
              {lightningStrikes.length > 0 && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="w-full bg-[#1c1202]/70 border border-yellow-500/20 rounded-xl px-4 py-2 flex flex-col items-center"
                >
                  <div className="flex items-center gap-1 text-[8.5px] font-sans font-black text-yellow-400 tracking-wider uppercase mb-1">
                    <Zap className="w-3 h-3 fill-yellow-400" /> LIGHTNING STRIKES ACTIVATED
                  </div>
                  <div className="flex items-center justify-center gap-2 flex-wrap">
                    {lightningStrikes.map((s, idx) => (
                      <motion.div 
                        key={idx}
                        initial={{ scale: 0.7, rotate: -15 }}
                        animate={{ scale: [1, 1.05, 1], rotate: 0 }}
                        className="bg-zinc-950/95 border border-yellow-500 px-3 py-1.5 rounded-lg flex items-center gap-2 shadow-[0_0_12px_rgba(234,179,8,0.25)]"
                      >
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-xs ${
                          getNumberColor(s.num) === 'green' ? 'bg-emerald-600' :
                          getNumberColor(s.num) === 'red' ? 'bg-red-600' :
                          'bg-zinc-800'
                        }`}>
                          {s.num}
                        </div>
                        <span className="text-xs font-black text-yellow-400">{s.mult}x</span>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Celebration Banner Overlaid on Wins */}
          <AnimatePresence>
            {showWinningMessage && (
              <motion.div 
                initial={{ scale: 0.95, opacity: 0, y: 10 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: -10 }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="absolute inset-x-4 top-[24%] sm:top-[22%] z-[999] flex flex-col items-center justify-center text-center pointer-events-none max-w-[280px] mx-auto"
              >
                {/* Soft ambient background radial glow matching winning color for contrast on open view */}
                <div className={`absolute -inset-16 opacity-30 blur-[40px] rounded-full pointer-events-none -z-10 transition-all duration-1000 ${
                  getNumberColor(winningNumber || 0) === 'green' ? 'bg-emerald-500/40' :
                  getNumberColor(winningNumber || 0) === 'red' ? 'bg-red-500/40' :
                  'bg-zinc-500/30'
                }`} />

                <div className="flex flex-col items-center gap-1.5">
                  {/* Winning Number sphere representation */}
                  <div className={`relative w-20 h-20 rounded-full flex items-center justify-center text-4xl font-extrabold font-sans text-white shadow-[0_12px_30px_rgba(0,0,0,0.6)] ${
                    getNumberColor(winningNumber || 0) === 'green' ? 'bg-gradient-to-b from-emerald-500 to-emerald-700' :
                    getNumberColor(winningNumber || 0) === 'red' ? 'bg-gradient-to-b from-red-500 to-red-700' :
                    'bg-gradient-to-b from-zinc-800 to-zinc-950'
                  }`}>
                    {/* Glossy 3D reflection highlight */}
                    <div className="absolute inset-0.5 rounded-full bg-gradient-to-b from-white/20 via-transparent to-transparent pointer-events-none" />
                    <span className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]">{winningNumber}</span>
                  </div>

                  {/* Winning Color tag */}
                  <span className={`text-[10px] font-extrabold tracking-[0.15em] uppercase px-3 py-0.5 rounded-full ${
                    getNumberColor(winningNumber || 0) === 'green' ? 'text-emerald-300' :
                    getNumberColor(winningNumber || 0) === 'red' ? 'text-red-400' :
                    'text-zinc-300'
                  } drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]`}>
                    {getNumberColor(winningNumber || 0)}
                  </span>

                  {/* Won Amount */}
                  <div className="mt-2">
                    {roundEarnings > 0 ? (
                      <div className="flex flex-col items-center">
                        <span className="text-[10px] text-emerald-400 font-extrabold tracking-widest uppercase drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.8)]">WON</span>
                        <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-yellow-400 to-yellow-100 font-sans tracking-tight drop-shadow-[0_2px_8px_rgba(234,179,8,0.4)]">
                          ₹{roundEarnings.toLocaleString()}
                        </span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center">
                        <span className="text-[10px] text-zinc-400 font-bold tracking-widest uppercase drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.8)]">WON</span>
                        <span className="text-2xl font-bold text-zinc-300 font-sans tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                          ₹0
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>

        {/* RIGHT SIDE: EUROPEAN BETTING GRID TABLE (Side-by-side on desktop, stacked on mobile, always scale-100) */}
        <div className="w-full flex flex-col items-center justify-center p-3 relative z-10 lg:col-span-5 xl:col-span-5 min-h-0">
          <section className="select-none flex flex-col overflow-hidden border-2 border-[#cda250]/45 rounded-[28px] shadow-[0_24px_60px_rgba(0,0,0,0.95)] w-full max-w-[420px] h-[550px] sm:h-[580px] bg-black/90 relative">
          
          {/* Grid area scaled directly to maintain perfect sizing on all devices with zero scrolling */}
          <div className="flex-1 overflow-hidden flex flex-col">
            <div className="relative bg-black/90 p-1 select-none flex-1 rounded-t-[26px]">
              
              <div 
                style={{ 
                  gridTemplateColumns: '1fr 1fr 1.2fr 1.2fr 1.2fr',
                  gridTemplateRows: 'repeat(14, 1fr)'
                }}
                className="grid gap-0 border border-zinc-900 bg-black/80 text-center text-white relative h-full rounded-[22px]"
              >
                
                {/* ROW 1 placeholders (empty corners above numbers layout) */}
                <div style={{ gridColumn: '1 / 2', gridRow: '1 / 2' }} className="border-b border-r border-[#cda250]/10 bg-[#15803d]/90" />
                <div style={{ gridColumn: '2 / 3', gridRow: '1 / 2' }} className="border-b border-r border-[#cda250]/10 bg-[#15803d]/90" />

                {/* ROW 1: 0 cell centered over the 3 number columns */}
                <div 
                  onClick={(e) => placeBetOnCell('0', e)}
                  style={{
                    gridColumn: '3 / 6',
                    gridRow: '1 / 2'
                  }}
                  className="bg-[#15803d] hover:bg-[#166534] border-b border-[#cda250]/15 text-center font-sans font-black text-white cursor-pointer relative transition-all duration-150 flex items-center justify-center select-none rounded-t-[22px] text-2xl sm:text-3xl"
                >
                  <span className="relative z-10 font-black tracking-widest text-white">0</span>
                  {winningNumber === 0 && (gameState === 'winning' || gameState === 'payout') && (
                    <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/20 via-amber-500/40 to-yellow-500/20 border-2 border-yellow-400 flex flex-col items-center justify-center z-15 shadow-[0_0_25px_rgba(234,179,8,0.95),inset_0_0_15px_rgba(234,179,8,0.85)] animate-[pulse_1s_infinite] rounded-t-[22px]">
                      <div className="absolute inset-0.5 border border-white/40 pointer-events-none rounded-t-[20px]" />
                      <span className="relative z-30 font-black tracking-widest text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">0</span>
                    </div>
                  )}
                  {currentBets['0'] && (
                    <CasinoChip 
                      value={currentBets['0']}
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 animate-scaleUp w-9 h-9"
                    />
                  )}
                </div>

                {/* COLUMN 1: Outside bets (Spanning 2 rows each) */}
                {[
                  { key: 'low', label: '1-18', gridRow: '2 / 4' },
                  { key: 'even', label: 'EVEN', gridRow: '4 / 6' },
                  { key: 'red', label: 'RED', isRed: true, gridRow: '6 / 8' },
                  { key: 'black', label: 'BLACK', isBlack: true, gridRow: '8 / 10' },
                  { key: 'odd', label: 'ODD', gridRow: '10 / 12' },
                  { key: 'high', label: '19-36', gridRow: '12 / 14' }
                ].map((cell) => (
                  <div 
                    key={cell.key}
                    onClick={(e) => placeBetOnCell(cell.key, e)}
                    style={{ gridColumn: '1 / 2', gridRow: cell.gridRow }}
                    className={`border-b border-r border-[#cda250]/15 flex items-center justify-center cursor-pointer relative transition-all ${
                      cell.key === 'red'
                        ? 'bg-[#dc2626] hover:bg-[#b91c1c] text-white'
                        : cell.key === 'black'
                        ? 'bg-[#18181b] hover:bg-[#27272a] text-white'
                        : 'bg-[#15803d]/90 hover:bg-[#166534] text-white'
                    }`}
                  >
                    {cell.isRed ? (
                      <div className="flex items-center justify-center">
                        <svg viewBox="0 0 24 24" className="fill-white stroke-red-100 filter drop-shadow-[0_0_4px_rgba(255,255,255,0.5)] transition-all w-8 h-10">
                          <polygon points="12,2 22,12 12,22 2,12" />
                        </svg>
                      </div>
                    ) : cell.isBlack ? (
                      <div className="flex items-center justify-center">
                        <svg viewBox="0 0 24 24" className="fill-black stroke-zinc-400 stroke-2 filter drop-shadow-[0_0_4px_rgba(255,255,255,0.15)] transition-all w-8 h-10">
                          <polygon points="12,2 22,12 12,22 2,12" />
                        </svg>
                      </div>
                    ) : (
                      <div className="-rotate-90 origin-center whitespace-nowrap font-sans font-black tracking-widest text-white uppercase leading-none transition-all text-xs sm:text-sm">
                        {cell.label}
                      </div>
                    )}
                    {currentBets[cell.key] && (
                      <CasinoChip 
                        value={currentBets[cell.key]}
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 animate-scaleUp w-9 h-9"
                      />
                    )}
                  </div>
                ))}

                {/* COLUMN 2: Dozen bets (Spanning 4 rows each) */}
                {[
                  { key: '1st12', label: '1st 12', gridRow: '2 / 6' },
                  { key: '2nd12', label: '2nd 12', gridRow: '6 / 10' },
                  { key: '3rd12', label: '3rd 12', gridRow: '10 / 14' }
                ].map((cell) => (
                  <div 
                    key={cell.key}
                    onClick={(e) => placeBetOnCell(cell.key, e)}
                    style={{ gridColumn: '2 / 3', gridRow: cell.gridRow }}
                    className="border-b border-r border-[#cda250]/15 bg-[#15803d]/90 hover:bg-[#166534] flex items-center justify-center cursor-pointer relative transition-all"
                  >
                    <div className="-rotate-90 origin-center whitespace-nowrap font-sans font-black tracking-widest text-white uppercase leading-none transition-all text-xs sm:text-sm">
                      {cell.label}
                    </div>
                    {currentBets[cell.key] && (
                      <CasinoChip 
                        value={currentBets[cell.key]}
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 animate-scaleUp w-9 h-9"
                      />
                    )}
                  </div>
                ))}

                {/* COLUMNS 3-5: Numbers grid 1 to 36 */}
                {[...Array(36)].map((_, idx) => {
                  const num = idx + 1;
                  const col = getNumberColor(num);
                  const isStruck = lightningStrikes.some(s => s.num === num);
                  const struckMult = lightningStrikes.find(s => s.num === num)?.mult;
                  
                  const rowStart = Math.floor((num - 1) / 3) + 2;
                  let colStart = 3; // Grid Col 3 is standard column 1 of numbers
                  if (num % 3 === 2) colStart = 4;
                  else if (num % 3 === 0) colStart = 5;

                  return (
                    <div 
                      key={num}
                      onClick={(e) => placeBetOnCell(num.toString(), e)}
                      style={{
                        gridColumnStart: colStart,
                        gridRowStart: rowStart
                      }}
                      className={`relative border-b flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden ${
                        num % 3 === 0 ? '' : 'border-r border-[#cda250]/15'
                      } ${
                        col === 'red' 
                          ? 'bg-[#dc2626] hover:bg-[#b91c1c] text-white' 
                          : 'bg-[#18181b] hover:bg-[#27272a] text-white'
                      }`}
                    >
                      {winningNumber === num && (gameState === 'winning' || gameState === 'payout') ? (
                        <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/25 via-amber-500/45 to-yellow-500/25 border-2 border-yellow-400 flex flex-col items-center justify-center z-15 shadow-[0_0_25px_rgba(234,179,8,0.95),inset_0_0_15px_rgba(234,179,8,0.85)] animate-[pulse_1s_infinite] rounded-sm">
                          <div className="absolute inset-0.5 border border-white/40 rounded-sm pointer-events-none" />
                          <span className="font-sans font-black text-white relative z-30 drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] transition-all text-2xl sm:text-3xl">
                            {num}
                          </span>
                        </div>
                      ) : isStruck ? (
                        <div className="absolute inset-0.5 border border-yellow-400 bg-black/95 flex flex-col items-center justify-center rounded-md shadow-[inset_0_0_8px_rgba(234,179,8,0.55),_0_0_12px_rgba(234,179,8,0.7)] z-10 animate-pulse transition-all p-1">
                          <span className="font-sans font-black text-yellow-400 leading-none transition-all text-sm sm:text-base">{struckMult}x</span>
                          <span className="text-zinc-500 font-mono font-bold leading-none mt-0.5 transition-all text-xs">{num}</span>
                        </div>
                      ) : (
                        <span className="font-sans font-black relative z-10 text-white transition-all text-lg sm:text-xl">{num}</span>
                      )}

                      {/* Active Bet Chip layout overlay */}
                      {currentBets[num.toString()] && !isStruck && (
                        <CasinoChip 
                          value={currentBets[num.toString()]}
                          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 animate-scaleUp w-9 h-9"
                        />
                      )}
                    </div>
                  );
                })}

                {/* ROW 14 placeholders for columns 1 and 2 */}
                <div style={{ gridColumn: '1 / 2', gridRow: '14 / 15' }} className="bg-[#15803d]/90 border-r border-[#cda250]/10" />
                <div style={{ gridColumn: '2 / 3', gridRow: '14 / 15' }} className="bg-[#15803d]/90 border-r border-[#cda250]/10" />

                {/* ROW 14: Column bets (2 TO 1) aligned with the three columns of numbers */}
                {[
                  { key: 'col1', label: '2 to 1', colStart: 3 },
                  { key: 'col2', label: '2 to 1', colStart: 4 },
                  { key: 'col3', label: '2 to 1', colStart: 5 }
                ].map((col) => (
                  <div 
                    key={col.key}
                    onClick={(e) => placeBetOnCell(col.key, e)}
                    style={{
                      gridColumnStart: col.colStart,
                      gridRowStart: 14
                    }}
                    className={`bg-[#15803d]/90 hover:bg-[#166534] ${col.colStart === 5 ? '' : 'border-r border-[#cda250]/15'} text-center font-sans font-extrabold text-white cursor-pointer relative transition-all flex items-center justify-center text-xs sm:text-sm py-2`}
                  >
                    <span>{col.label}</span>
                    {currentBets[col.key] && (
                      <CasinoChip 
                        value={currentBets[col.key]}
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 animate-scaleUp w-9 h-9"
                      />
                    )}
                  </div>
                ))}

              </div>

            </div>

          </div>

          {/* PERSISTENT CHIP SELECTION TRAY */}
          <div className="bg-[#050506]/98 border-t border-zinc-850 py-2.5 px-4 flex items-center justify-between shrink-0 select-none z-20 rounded-b-[26px]">
            <div className="flex flex-col">
              <span className="text-[8.5px] font-sans font-black text-zinc-500 tracking-wider uppercase">Betting Chip</span>
              <span className="text-xs font-mono font-black text-[#cda250]">₹{selectedChip}</span>
            </div>
            <div className="flex items-center gap-3">
              {[3, 10, 50, 100, 500, 1000, 5000].map((val) => {
                const isActive = selectedChip === val;
                return (
                  <button
                    key={val}
                    onClick={() => {
                      triggerSound('chip');
                      setSelectedChip(val);
                    }}
                    className={`relative w-[34px] h-[34px] sm:w-[40px] sm:h-[40px] cursor-pointer shrink-0 transition-all active:scale-90 ${
                      isActive 
                        ? 'scale-110 z-10' 
                        : 'opacity-70 hover:opacity-100 hover:scale-105'
                    }`}
                    title={`Select ₹${val} chip`}
                  >
                    <CasinoChip value={val} isSelected={isActive} />
                  </button>
                );
              })}
            </div>
            <div className="text-[8px] sm:text-[9px] font-sans font-extrabold text-[#cda250] tracking-widest uppercase bg-[#cda250]/10 px-2.5 py-1 rounded-full border border-[#cda250]/20">
              Tray
            </div>
          </div>
        </section>
      </div>

          {/* RIGHT SIDEBAR: Circular Control Actions vertical ribbon (Matches 2nd image precisely with vertical chip selector, now FLOATING & STICKY) */}
          <div className={`fixed right-1.5 sm:right-3.5 top-[55%] -translate-y-1/2 flex flex-col items-center justify-between py-2.5 bg-black/95 border border-zinc-800/90 rounded-[28px] px-1 sm:px-1.5 shadow-[0_8px_32px_rgba(0,0,0,0.95)] z-50 backdrop-blur-md transition-all duration-500 ease-in-out ${
            isExpanded ? 'translate-x-0 opacity-100 pointer-events-auto' : 'translate-x-[150%] opacity-0 pointer-events-none'
          }`}>

                {/* Main Action Stack (Matches 2nd image precisely with vertical drawer layout) */}
                <div className="flex flex-col items-center gap-2.5 relative">
                  
                  {/* UNDO */}
                  <div className="flex flex-col items-center">
                    <span className="text-[7.5px] font-sans font-bold text-zinc-400 tracking-wider uppercase mb-1">UNDO</span>
                    <button 
                      onClick={handleUndo}
                      className="w-8.5 h-8.5 sm:w-10 sm:h-10 rounded-full border border-zinc-850 bg-zinc-900/85 text-zinc-100 hover:text-white hover:border-zinc-700 hover:bg-zinc-800 flex items-center justify-center shadow-md transition-all active:scale-90 cursor-pointer"
                      title="Undo last bet"
                    >
                      <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </button>
                  </div>

                  {/* ACTIVE CHIP (Triggers VERTICAL Drawer of All Chips) */}
                  <div className="relative py-1 flex flex-col items-center">
                    <button
                      onClick={() => {
                        triggerSound('chip');
                        setChipMenuOpen(!chipMenuOpen);
                      }}
                      className="relative w-[36px] h-[36px] sm:w-[44px] sm:h-[44px] cursor-pointer shrink-0 transition-all active:scale-95 hover:scale-105"
                      title="Select Chip Value"
                    >
                      <CasinoChip value={selectedChip} isSelected={chipMenuOpen} />
                    </button>
                    <span className="text-[7.5px] font-sans font-bold text-zinc-400 tracking-wider uppercase mt-1">CHIP</span>

                    {/* FLOATING VERTICAL CHIPS DOCK POPUP (Rendered beside the ribbon vertically with gorgeous sliding motion) */}
                    <AnimatePresence>
                      {chipMenuOpen && (
                        <motion.div 
                          initial={{ opacity: 0, x: -15, scale: 0.95 }}
                          animate={{ opacity: 1, x: 0, scale: 1 }}
                          exit={{ opacity: 0, x: -15, scale: 0.95 }}
                          className="absolute right-[44px] sm:right-[50px] top-1/2 -translate-y-1/2 bg-[#050506]/95 border border-[#cda250]/30 rounded-[28px] py-3 px-1.5 flex flex-col items-center gap-2.5 shadow-[0_10px_35px_rgba(0,0,0,0.95)] z-50 backdrop-blur-md min-h-[250px]"
                        >
                          {CHIP_VALUES.map((val) => {
                            const isActive = selectedChip === val;
                            return (
                              <button
                                key={val}
                                onClick={() => {
                                  triggerSound('chip');
                                  setSelectedChip(val);
                                  setChipMenuOpen(false); // Close upon selecting a chip
                                }}
                                className={`relative w-[28px] h-[28px] sm:w-[34px] sm:h-[34px] cursor-pointer shrink-0 transition-all active:scale-90 ${
                                  isActive 
                                    ? 'scale-110 z-10' 
                                    : 'opacity-75 hover:opacity-100 hover:scale-105'
                                }`}
                              >
                                <CasinoChip value={val} isSelected={isActive} />
                              </button>
                            );
                          })}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* DOUBLE */}
                  <div className="flex flex-col items-center">
                    <button 
                      onClick={handleDoubleBets}
                      className="w-8.5 h-8.5 sm:w-10 sm:h-10 rounded-full border border-zinc-850 bg-zinc-900/85 text-zinc-100 hover:text-white hover:border-zinc-700 hover:bg-zinc-800 flex items-center justify-center shadow-md transition-all active:scale-90 cursor-pointer"
                      title="Double bets"
                    >
                      <span className="text-[10px] sm:text-[11px] font-sans font-black leading-none uppercase">x2</span>
                    </button>
                    <span className="text-[7.5px] font-sans font-bold text-zinc-400 tracking-wider uppercase mt-1">DOUBLE</span>
                  </div>

                  {/* REBET */}
                  <div className="flex flex-col items-center">
                    <button 
                      onClick={handleRebet}
                      className="w-8.5 h-8.5 sm:w-10 sm:h-10 rounded-full border border-zinc-850 bg-zinc-900/85 text-zinc-100 hover:text-white hover:border-zinc-700 hover:bg-zinc-800 flex items-center justify-center shadow-md transition-all active:scale-90 cursor-pointer"
                      title="Repeat last bets"
                    >
                      <RefreshCw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </button>
                    <span className="text-[7.5px] font-sans font-bold text-zinc-400 tracking-wider uppercase mt-1">REBET</span>
                  </div>

                  {/* CLEAR */}
                  <div className="flex flex-col items-center">
                    <button 
                      onClick={handleClearBets}
                      className="w-8.5 h-8.5 sm:w-10 sm:h-10 rounded-full border border-zinc-850 bg-zinc-900/85 text-zinc-100 hover:text-white hover:border-zinc-700 hover:bg-zinc-800 flex items-center justify-center shadow-md transition-all active:scale-90 cursor-pointer"
                      title="Clear bets"
                    >
                      <X className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </button>
                    <span className="text-[7.5px] font-sans font-bold text-zinc-400 tracking-wider uppercase mt-1">CLEAR</span>
                  </div>
                  
                </div>
              </div>

            </div>

      {/* 7. STICKY DYNAMIC LIVE FOOTER BAR (Matches attached image precisely, removing game title and clock as requested) */}
      <footer className="fixed bottom-0 left-0 right-0 w-full bg-transparent border-t-0 py-2.5 px-4 sm:px-12 flex items-center justify-between select-none z-50 shadow-none">
        {/* Left: Total Bet & Balance stacked */}
        <div className="flex flex-col text-[11px] sm:text-[13px] leading-tight font-sans tracking-tight">
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <span className="text-zinc-400 font-medium">Total Bet</span>
            <span className="text-[#f5c542] font-black">₹{totalBetsAmount.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2.5 mt-0.5 sm:mt-1">
            <span className="text-zinc-400 font-medium">Balance</span>
            <span className="text-[#f5c542] font-black">₹{user.walletBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
          </div>
        </div>

        {/* Right: Limit range formatted stacked */}
        <div className="flex flex-col items-end text-right text-[11px] sm:text-[13px] leading-tight font-sans font-black text-[#f5c542]">
          <span>₹20-</span>
          <span>200,000</span>
        </div>
      </footer>

    </div>
  );
}
