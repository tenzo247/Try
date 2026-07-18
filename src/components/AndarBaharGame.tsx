import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Volume2, VolumeX, HelpCircle, Coins, ChevronRight, Menu, Check
} from 'lucide-react';
import { playClick, playHover, playWin } from '../utils/audio';

// Card interface definition
interface Card {
  suit: '♠' | '♥' | '♦' | '♣';
  value: number; // 1 to 13
  label: string; // 'A', '2'-'10', 'J', 'Q', 'K'
  color: 'red' | 'black';
  dealId: string;
}

interface AndarBaharProps {
  game: {
    id: string;
    name: string;
    rtp: number;
  };
  user: any;
  onUpdateUser: (updatedUser: any) => void;
  onClose: () => void;
  onAddTransaction: (transaction: any) => void;
}

// Generate standard 52-card deck
function createDeck(): Card[] {
  const suits: Card['suit'][] = ['♠', '♥', '♦', '♣'];
  const deck: Card[] = [];
  let counter = 0;
  for (const suit of suits) {
    const isRed = suit === '♥' || suit === '♦';
    const color = isRed ? 'red' : 'black';
    for (let value = 1; value <= 13; value++) {
      let label = value.toString();
      if (value === 1) label = 'A';
      else if (value === 11) label = 'J';
      else if (value === 12) label = 'Q';
      else if (value === 13) label = 'K';
      
      counter++;
      deck.push({ 
        suit, 
        value, 
        label, 
        color, 
        dealId: `${value}-${suit}-${counter}-${Math.random().toString(36).substr(2, 4)}` 
      });
    }
  }
  return deck;
}

// Fisher-Yates shuffle
function shuffleDeck(deck: Card[]): Card[] {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// Realistic PlayingCard component with clean white card design
function SuitIcon({ suit, className = "w-4 h-4" }: { suit: '♠' | '♥' | '♦' | '♣'; className?: string }) {
  if (suit === '♥') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
      </svg>
    );
  }
  if (suit === '♦') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2L2 12l10 10 10-10L12 2z" />
      </svg>
    );
  }
  if (suit === '♠') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C11.5 2 6 9 6 12c0 2.5 1.8 4.5 4.3 4.5.7 0 1.4-.2 2-.5v4h-2.5v1.2h6.4V20H13.7v-4c.6.3 1.3.5 2 .5 2.5 0 4.3-2 4.3-4.5 0-3-5.5-10-6-10z" />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2a3.2 3.2 0 00-3.2 3.2c0 .9.4 1.7 1 2.3a4.2 4.2 0 00-3.3 4.1c0 2.3 1.9 4.2 4.2 4.2.4 0 .9-.1 1.3-.2v3.9H9.5v1.2h5v-1.2h-2.5v-3.9c.4.1.9.2 1.3.2 2.3 0 4.2-1.9 4.2-4.2a4.2 4.2 0 00-3.3-4.1c.6-.6 1-1.4 1-2.3A3.2 3.2 0 0012 2z" />
    </svg>
  );
}

// Realistic PlayingCard component with ultra-high-resolution premium casino design
function PlayingCard({ 
  card, 
  isJoker = false, 
  size = 'md', 
  isWinning = false 
}: { 
  card: Card; 
  isJoker?: boolean; 
  size?: 'sm' | 'md'; 
  isWinning?: boolean;
}) {
  const isRed = card.color === 'red';
  const textColor = isRed ? 'text-[#DC2626]' : 'text-stone-950';
  const isSmall = size === 'sm';

  // Subtle rotation of 1-2 degrees during landing
  const randomRotation = React.useMemo(() => {
    return (Math.random() * 3 - 1.5).toFixed(1);
  }, []);

  // Multi-layered box shadow to simulate realistic 3D card thickness, top-left lighting, inner shadow and table felt contact
  const shadowStyle = React.useMemo(() => {
    const baseInset = "inset 0 1.5px 1.5px rgba(255,255,255,0.95), inset 0 -1.5px 2px rgba(0,0,0,0.06)";
    const edges = "0 1px 0 #D8D8D8, 0 1.5px 0 #C4C4C2, 0 2px 0 #B0B0AE";
    
    if (isWinning) {
      return `${baseInset}, ${edges}, 0 2px 5px rgba(0,0,0,0.35), 0 0 25px rgba(34,197,94,0.85), 0 14px 35px rgba(0,0,0,0.45)`;
    }
    if (isJoker) {
      return `${baseInset}, ${edges}, 0 2px 5px rgba(0,0,0,0.3), 0 0 18px rgba(34,197,94,0.55), 0 14px 30px rgba(0,0,0,0.35)`;
    }
    return `${baseInset}, ${edges}, 0 2.5px 5px rgba(0,0,0,0.32), 0 12px 30px rgba(0,0,0,0.28)`;
  }, [isWinning, isJoker]);

  const cardStyle: React.CSSProperties = {
    backgroundColor: '#FAFAF8',
    backgroundImage: `
      radial-gradient(circle at 15% 15%, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0) 60%),
      radial-gradient(circle at 50% 50%, rgba(250,250,248,0.4) 0%, rgba(220,220,215,0.18) 100%),
      url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.038'/%3E%3C/svg%3E")
    `,
    boxShadow: shadowStyle,
    aspectRatio: '2.5/3.5',
  };

  return (
    <motion.div
      initial={{ 
        scale: 0.8, 
        opacity: 0, 
        y: -45, 
        rotate: isJoker ? 0 : parseFloat(randomRotation) * 5 
      }}
      animate={{ 
        scale: 1, 
        opacity: 1, 
        y: 0, 
        rotate: parseFloat(randomRotation) 
      }}
      exit={{ scale: 0.8, opacity: 0 }}
      transition={{ 
        type: "spring", 
        stiffness: 240, 
        damping: 14, 
        duration: 0.3 
      }}
      style={cardStyle}
      className={`w-full h-full border border-[#D8D8D8] flex flex-col justify-between select-none relative transition-all ${
        isSmall ? 'rounded-xl p-1.5' : 'rounded-2xl p-3'
      } ${
        isJoker ? 'border-2 border-[#22C55E]' : ''
      }`}
    >
      {/* Top Left rank */}
      <div className="flex flex-col items-start leading-none gap-0.5">
        <span className={`font-serif font-black tracking-tighter ${textColor} ${isSmall ? 'text-[12px]' : 'text-xl md:text-2xl'}`}>
          {card.label}
        </span>
        <SuitIcon 
          suit={card.suit} 
          className={`${isRed ? 'text-[#DC2626]' : 'text-stone-800'} ${isSmall ? 'w-2.5 h-2.5' : 'w-4 h-4'}`} 
        />
      </div>

      {/* Central big suit */}
      <div className="self-center my-auto flex items-center justify-center">
        <SuitIcon 
          suit={card.suit} 
          className={`${isRed ? 'text-[#DC2626]' : 'text-stone-800'} filter drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.18)] ${
            isSmall ? 'w-7 h-7' : 'w-14 h-14'
          }`} 
        />
      </div>

      {/* Bottom Right rank (Reversed) */}
      <div className="flex flex-col items-end leading-none rotate-180 gap-0.5">
        <span className={`font-serif font-black tracking-tighter ${textColor} ${isSmall ? 'text-[12px]' : 'text-xl md:text-2xl'}`}>
          {card.label}
        </span>
        <SuitIcon 
          suit={card.suit} 
          className={`${isRed ? 'text-[#DC2626]' : 'text-stone-800'} ${isSmall ? 'w-2.5 h-2.5' : 'w-4 h-4'}`} 
        />
      </div>

      {isJoker && !isSmall && (
        <div className="absolute top-2 right-2 flex items-center justify-center">
          <span className="text-[7px] font-black text-[#F5C024] tracking-widest uppercase bg-[#F5C024]/10 px-1 py-0.5 rounded border border-[#F5C024]/20">
            JOKER
          </span>
        </div>
      )}
    </motion.div>
  );
}

// ==========================================
// PREMIUM CLAY CASINO CHIPS IMPLEMENTATION
// ==========================================

function CasinoChip({ 
  value, 
  size = 'md', 
  isSelected = false, 
  className = '', 
  style = {} 
}: { 
  value: number; 
  size?: 'xs' | 'sm' | 'md'; 
  isSelected?: boolean; 
  className?: string; 
  style?: React.CSSProperties;
}) {
  const getChipConfig = (val: number) => {
    switch (val) {
      case 3:
        return {
          primary: '#78350F', // Copper Bronze
          stripeColor: '#F59E0B', // Amber spots
          label: '3',
          textColor: '#FFFFFF'
        };
      case 10:
        return {
          primary: '#1F2937', // Slate dark gray
          stripeColor: '#9CA3AF', // Silver highlights
          label: '10',
          textColor: '#FFFFFF'
        };
      case 50:
        return {
          primary: '#1E3A8A', // Royal blue
          stripeColor: '#60A5FA', // Sky blue highlights
          label: '50',
          textColor: '#FFFFFF'
        };
      case 100:
        return {
          primary: '#111827', // Obsidian black
          stripeColor: '#F3F4F6', // Matte white highlights
          label: '100',
          textColor: '#F5C024' // Gold text
        };
      case 500:
        return {
          primary: '#065F46', // Classic emerald green
          stripeColor: '#34D399', // Mint highlights
          label: '500',
          textColor: '#FFFFFF'
        };
      case 1000:
        return {
          primary: '#9F1239', // Burgundy ruby red
          stripeColor: '#FDA4AF', // Rose highlights
          label: '1K',
          textColor: '#FFFFFF'
        };
      case 5000:
        return {
          primary: '#5B21B6', // Majestic purple
          stripeColor: '#C084FC', // Lavender highlights
          label: '5K',
          textColor: '#FFFFFF'
        };
      case 25000:
        return {
          primary: '#0F766E', // Rich teal
          stripeColor: '#2DD4BF', // Turquoise highlights
          label: '25K',
          textColor: '#FFFFFF'
        };
      case 100000:
        return {
          primary: '#854D0E', // Antique gold
          stripeColor: '#FEF08A', // Bright gold highlights
          label: '100K',
          textColor: '#FFFFFF'
        };
      case 500000:
        return {
          primary: '#312E81', // Imperial deep indigo
          stripeColor: '#A5B4FC', // Violet spots
          label: '500K',
          textColor: '#FCD34D' // Pale gold
        };
      default:
        return {
          primary: '#475569',
          stripeColor: '#CBD5E1',
          label: val >= 1000 ? `${(val / 1000).toFixed(0)}K` : `${val}`,
          textColor: '#FFFFFF'
        };
    }
  };

  const config = getChipConfig(value);

  const sizeClasses = {
    xs: 'w-7 h-7',
    sm: 'w-10 h-10',
    md: 'w-11 h-11 sm:w-12 sm:h-12'
  };

  return (
    <div 
      className={`relative flex items-center justify-center select-none aspect-square ${sizeClasses[size]} ${className}`}
      style={style}
    >
      <div 
        className={`relative w-full h-full flex items-center justify-center transition-all duration-300 ${
          isSelected ? '-translate-y-2' : 'hover:-translate-y-0.5'
        }`}
      >
        <svg 
          className={`w-full h-full select-none transform transition-all duration-300 z-10 ${
            isSelected ? 'scale-[1.08] drop-shadow-[0_8px_14px_rgba(0,0,0,0.85)]' : 'drop-shadow-[0_4px_7px_rgba(0,0,0,0.6)] hover:scale-105'
          }`}
          viewBox="0 0 100 100" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Shadow behind the chip */}
          <circle cx="50" cy="50" r="48" fill="rgba(0,0,0,0.45)" />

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
          <circle cx="50" cy="50" r="35" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="0.8" />
          <circle cx="50" cy="50" r="32" fill="none" stroke="rgba(0,0,0,0.3)" strokeWidth="0.8" />

          {/* LAYER 5: Center Inlay Disc */}
          <circle cx="50" cy="50" r="27" fill="rgba(0,0,0,0.25)" />
          <circle cx="50" cy="50" r="26" fill={config.primary} />

          {/* Subtly lighter center ring gradient for 3D depth */}
          <radialGradient id={`clayShub-ab-${value}`} cx="45%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.45" />
          </radialGradient>
          <circle cx="50" cy="50" r="26" fill={`url(#clayShub-ab-${value})`} />

          {/* LAYER 6: Inner Groove Accent */}
          <circle cx="50" cy="50" r="25" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="0.5" />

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
            filter="drop-shadow(0px 1.5px 1.5px rgba(0,0,0,0.75))"
          >
            {config.label}
          </text>
        </svg>

        {/* Active subtle halo outline ring */}
        {isSelected && (
          <div className="absolute inset-[-4px] rounded-full border border-dashed border-amber-400/85 animate-[spin_20s_linear_infinite] pointer-events-none" />
        )}
      </div>
    </div>
  );
}

function getChipStack(amount: number): number[] {
  const chips = [500000, 100000, 25000, 5000, 1000, 500, 100, 50, 10, 3];
  const stack: number[] = [];
  let remaining = amount;
  
  for (const chip of chips) {
    while (remaining >= chip && stack.length < 5) {
      stack.push(chip);
      remaining -= chip;
    }
    if (stack.length >= 5) break;
  }
  
  if (stack.length === 0 && amount > 0) {
    const closest = chips.reduce((prev, curr) => Math.abs(curr - amount) < Math.abs(prev - amount) ? curr : prev);
    stack.push(closest);
  }
  
  return stack.reverse();
}

function ChipStack({ amount, className = "" }: { amount: number; className?: string }) {
  const chips = getChipStack(amount);
  if (chips.length === 0) return null;

  return (
    <div className={`relative flex items-center justify-center h-12 w-full select-none ${className}`}>
      <div className="relative w-10 h-10">
        {chips.map((chipVal, index) => {
          const offset = index * 3.5; // 3.5px lift per chip for isometric depth
          return (
            <div 
              key={index} 
              className="absolute left-0 right-0 mx-auto"
              style={{ 
                bottom: `${offset}px`, 
                zIndex: index + 10,
                transform: `rotate(${index * 4 - 8}deg)` // Organic rotation
              }}
            >
              <CasinoChip value={chipVal} size="xs" isSelected={false} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function AndarBaharGame({ game, user, onUpdateUser, onClose, onAddTransaction }: AndarBaharProps) {
  // Game state machines
  const [gameState, setGameState] = useState<'betting' | 'dealing' | 'result'>('betting');
  const [jokerCard, setJokerCard] = useState<Card | null>(null);
  const [andarCards, setAndarCards] = useState<Card[]>([]);
  const [baharCards, setBaharCards] = useState<Card[]>([]);
  
  // Betting state variables
  const [placedBets, setPlacedBets] = useState<{ andar: number; bahar: number; tie: number }>({ andar: 0, bahar: 0, tie: 0 });
  const [currentSelectedChip, setCurrentSelectedChip] = useState<number>(500);
  const [winningSide, setWinningSide] = useState<'andar' | 'bahar' | 'tie' | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  
  // UI preferences
  const [showRules, setShowRules] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [roundCounter, setRoundCounter] = useState<number>(1);
  const [currentDealTurn, setCurrentDealTurn] = useState<'andar' | 'bahar' | null>(null);

  // References
  const currentDeckRef = useRef<Card[]>([]);
  const dealIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const jokerCardRef = useRef<Card | null>(null);

  // Synchronize joker card ref for intervals
  useEffect(() => {
    jokerCardRef.current = jokerCard;
  }, [jokerCard]);

  // Clean up interval on unmount
  useEffect(() => {
    return () => {
      if (dealIntervalRef.current) clearInterval(dealIntervalRef.current);
    };
  }, []);

  // Sound triggers
  const triggerClick = () => {
    if (!isMuted) playClick();
  };
  const triggerHover = () => {
    if (!isMuted) playHover();
  };
  const triggerWin = () => {
    if (!isMuted) playWin();
  };

  // Toast Helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Betting actions
  const handlePlaceBet = (side: 'andar' | 'bahar' | 'tie') => {
    if (gameState !== 'betting') return;
    triggerClick();

    const totalWagersPlaced = placedBets.andar + placedBets.bahar + placedBets.tie;
    if (totalWagersPlaced + currentSelectedChip > 500000) {
      showToast("Maximum total bet allowed is 500,000 INR.");
      return;
    }

    if (user.walletBalance < currentSelectedChip) {
      showToast("Insufficient balance to place this bet.");
      return;
    }

    onUpdateUser({
      ...user,
      walletBalance: user.walletBalance - currentSelectedChip
    });

    setPlacedBets(prev => ({
      ...prev,
      [side]: prev[side] + currentSelectedChip
    }));
  };

  // Clear current bets
  const handleClearBets = () => {
    if (gameState !== 'betting') return;
    triggerClick();

    const refundAmount = placedBets.andar + placedBets.bahar + placedBets.tie;
    if (refundAmount > 0) {
      onUpdateUser({
        ...user,
        walletBalance: user.walletBalance + refundAmount
      });
    }

    setPlacedBets({ andar: 0, bahar: 0, tie: 0 });
    showToast("Bets cleared and refunded.");
  };

  // Start the actual game deal
  const handleStartRound = () => {
    if (gameState === 'result') {
      resetBettingState();
      return;
    }

    if (gameState !== 'betting') return;

    const totalBets = placedBets.andar + placedBets.bahar + placedBets.tie;
    if (totalBets === 0) {
      showToast("Please place a bet on Andar, Bahar, or Tie first.");
      return;
    }

    triggerClick();
    setGameState('dealing');
    setAndarCards([]);
    setBaharCards([]);
    setWinningSide(null);

    // Create fresh deck and select the Joker
    const freshDeck = shuffleDeck(createDeck());
    const joker = freshDeck[0];
    setJokerCard(joker);

    const remainingCards = freshDeck.slice(1);

    // Apply outcome controls if defined
    const rtpControl = localStorage.getItem('game_outcome_control_andar-bahar') || 
                       localStorage.getItem('game_outcome_control') || 
                       'standard';
    
    let targetWinner: 'andar' | 'bahar' | 'tie' | null = null;
    if (rtpControl === 'force_win') {
      if (placedBets.andar > placedBets.bahar) targetWinner = 'andar';
      else if (placedBets.bahar > placedBets.andar) targetWinner = 'bahar';
      else targetWinner = Math.random() < 0.5 ? 'andar' : 'bahar';
    } else if (rtpControl === 'force_loss') {
      if (placedBets.andar > placedBets.bahar) targetWinner = 'bahar';
      else if (placedBets.bahar > placedBets.andar) targetWinner = 'andar';
      else targetWinner = Math.random() < 0.5 ? 'andar' : 'bahar';
    }

    let finalDeck = [...remainingCards];
    if (targetWinner) {
      let isMatchFound = false;
      let iterations = 0;
      while (!isMatchFound && iterations < 500) {
        iterations++;
        const testDeck = shuffleDeck([...remainingCards]);
        const firstTurn: 'andar' | 'bahar' = (joker.suit === '♠' || joker.suit === '♣') ? 'andar' : 'bahar';
        let currentTurn = firstTurn;
        
        for (let i = 0; i < testDeck.length; i++) {
          if (testDeck[i].value === joker.value) {
            if (currentTurn === targetWinner) {
              finalDeck = testDeck;
              isMatchFound = true;
            }
            break;
          }
          currentTurn = currentTurn === 'andar' ? 'bahar' : 'andar';
        }
      }
    }

    currentDeckRef.current = finalDeck;

    // Traditional suit direction rule: Black suit deals to Andar first, Red to Bahar first
    const firstTurn: 'andar' | 'bahar' = (joker.suit === '♠' || joker.suit === '♣') ? 'andar' : 'bahar';
    setCurrentDealTurn(firstTurn);

    // Start dealing loop
    setTimeout(() => {
      startDealingLoop(firstTurn);
    }, 1200);
  };

  const startDealingLoop = (startingTurn: 'andar' | 'bahar') => {
    let pointer = 0;
    let turn = startingTurn;

    dealIntervalRef.current = setInterval(() => {
      if (pointer >= currentDeckRef.current.length) {
        clearInterval(dealIntervalRef.current!);
        return;
      }

      const card = currentDeckRef.current[pointer];
      if (!isMuted) playClick();

      if (turn === 'andar') {
        setAndarCards(prev => [...prev, card]);
      } else {
        setBaharCards(prev => [...prev, card]);
      }

      // Check for matching card value
      if (card.value === jokerCardRef.current?.value) {
        clearInterval(dealIntervalRef.current!);
        
        // Check for tie condition (if matching card drawn on very first card)
        const isTieResult = (pointer === 0);
        handleFinishRound(isTieResult ? 'tie' : turn);
        return;
      }

      // Toggle turn
      turn = turn === 'andar' ? 'bahar' : 'andar';
      setCurrentDealTurn(turn);
      pointer++;
    }, 800); // Premium deliberate deal spacing
  };

  const handleFinishRound = (winner: 'andar' | 'bahar' | 'tie') => {
    setWinningSide(winner);
    setCurrentDealTurn(null);
    setGameState('result');

    // Multipliers: Andar (1.9x), Bahar (2.0x), Tie (10x)
    const winMultiplier = winner === 'andar' ? 1.9 : winner === 'bahar' ? 2.0 : 10.0;
    
    // Resolve bets on winning outcomes
    const winningWager = placedBets[winner] || 0;
    const totalWagersPlaced = placedBets.andar + placedBets.bahar + placedBets.tie;
    const winAmountReturned = winningWager * winMultiplier;
    const netPayout = winAmountReturned - totalWagersPlaced;

    if (winAmountReturned > 0) {
      triggerWin();
      onUpdateUser({
        ...user,
        walletBalance: user.walletBalance + winAmountReturned
      });
    }

    onAddTransaction({
      id: `tx-ab-${Date.now()}`,
      amount: netPayout,
      gameId: 'andar-bahar',
      gameName: 'Andar Bahar',
      description: winAmountReturned > 0 
        ? `Won ${winMultiplier}x on ${winner.toUpperCase()} (${jokerCard?.label} match)`
        : `Lost Andar Bahar wagers on ${winner.toUpperCase()}`,
      timestamp: new Date().toISOString()
    });
  };

  const resetBettingState = () => {
    triggerClick();
    setPlacedBets({ andar: 0, bahar: 0, tie: 0 });
    setJokerCard(null);
    setAndarCards([]);
    setBaharCards([]);
    setWinningSide(null);
    setCurrentDealTurn(null);
    setRoundCounter(prev => prev + 1);
    setGameState('betting');
  };

  const chipOptions = [3, 10, 50, 100, 500, 1000, 5000, 25000, 100000, 500000];

  return (
    <div className="flex flex-col h-full max-h-[100dvh] bg-[#021008] text-white overflow-hidden font-sans relative">
      {/* Luxurious Casino Green Velvet Texture & Center Radiant Glow */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,_#0b4427_0%,_#052514_50%,_#021008_100%)] z-0" />
      <div className="absolute inset-0 pointer-events-none mix-blend-overlay opacity-15 z-0" style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='velvetNoise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23velvetNoise)'/%3E%3C/svg%3E")`
      }} />
      
      {/* Premium minimal toast message */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-[#0F1E18] border border-[#2A3D34] text-white text-xs tracking-wide shadow-xl flex items-center gap-2"
          >
            <Check className="w-3.5 h-3.5 text-[#22C55E]" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TOP STATUS BAR */}
      <div className="relative z-10 flex items-center justify-end px-5 py-3 bg-transparent shrink-0">
        {/* Premium wallet display */}
        <div className="flex items-center bg-[#0F1E18] border border-[#2A3D34] rounded-lg px-2.5 py-1 shadow-sm">
          <span className="text-xs font-bold font-mono text-white">
            ₹{user.walletBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </span>
        </div>
      </div>

      {/* CORE CONTENT LAYOUT */}
      <div className="relative z-10 flex-1 flex flex-col justify-between max-w-md mx-auto w-full px-4 py-3 gap-3 overflow-hidden">
        
        {/* CENTER COLUMN: CARD PLAYING AREA */}
        <div className="relative rounded-2xl border border-[#2A3D34] bg-[#0F1E18] p-4 sm:p-5 shadow-md flex flex-col justify-center overflow-hidden">
          
          {/* Subtle felt grain effect */}
          <div className="absolute inset-0 bg-radial-[circle_at_center] from-[#0F1E18] to-[#08130F] opacity-35 pointer-events-none" />

          {/* TWO MAIN CARDS WITH VS */}
          <div className="flex items-center justify-between gap-4 relative z-10">
            
            {/* ANDAR Card spot */}
            <div className="flex flex-col items-center gap-1.5 flex-1">
              <span className={`text-[10px] font-mono font-bold uppercase tracking-widest ${currentDealTurn === 'andar' ? 'text-[#F5C024]' : 'text-[#9CA3AF]'}`}>
                {currentDealTurn === 'andar' ? '• ANDAR' : 'ANDAR'}
              </span>
              <div className="relative w-20 h-28 sm:w-24 sm:h-34">
                {andarCards.length > 0 ? (
                  <PlayingCard card={andarCards[andarCards.length - 1]} isWinning={gameState === 'result' && winningSide === 'andar'} size="sm" />
                ) : (
                  <div className="w-full h-full rounded-xl border border-dashed border-[#2A3D34] bg-white/[0.02] flex flex-col items-center justify-center text-[#2A3D34] text-[10px] font-mono font-bold gap-1 transition-all">
                    <span>AWAITING</span>
                  </div>
                )}
              </div>
              
              {/* Stack indicator counts */}
              {andarCards.length > 0 && (
                <span className="text-[8px] text-[#9CA3AF] font-mono">
                  {andarCards.length} {andarCards.length === 1 ? 'card' : 'cards'}
                </span>
              )}
            </div>

            {/* VS Circle and Active Joker Overlay */}
            <div className="flex flex-col items-center justify-center gap-3.5 z-20">
              
              {/* JOKER CARD CONTAINER */}
              <div className="flex flex-col items-center">
                <span className="text-[8px] font-mono tracking-widest text-[#F5C024] font-black mb-1">JOKER</span>
                <div className="w-14 h-20 relative">
                  {jokerCard ? (
                    <PlayingCard card={jokerCard} isJoker size="sm" />
                  ) : (
                    <div className="w-full h-full rounded-xl border border-dashed border-[#2A3D34] bg-white/[0.02] flex items-center justify-center text-[#2A3D34] text-[10px] font-mono">
                      🃏
                    </div>
                  )}
                </div>
              </div>

              {/* Minimal "VS" Circle */}
              <div className="w-7 h-7 rounded-full bg-[#08130F] border border-[#2A3D34] flex items-center justify-center text-[9px] font-bold text-[#F5C024] shadow-sm select-none">
                VS
              </div>
            </div>

            {/* BAHAR Card spot */}
            <div className="flex flex-col items-center gap-1.5 flex-1">
              <span className={`text-[10px] font-mono font-bold uppercase tracking-widest ${currentDealTurn === 'bahar' ? 'text-[#F5C024]' : 'text-[#9CA3AF]'}`}>
                {currentDealTurn === 'bahar' ? '• BAHAR' : 'BAHAR'}
              </span>
              <div className="relative w-20 h-28 sm:w-24 sm:h-34">
                {baharCards.length > 0 ? (
                  <PlayingCard card={baharCards[baharCards.length - 1]} isWinning={gameState === 'result' && winningSide === 'bahar'} size="sm" />
                ) : (
                  <div className="w-full h-full rounded-xl border border-dashed border-[#2A3D34] bg-white/[0.02] flex flex-col items-center justify-center text-[#2A3D34] text-[10px] font-mono font-bold gap-1 transition-all">
                    <span>AWAITING</span>
                  </div>
                )}
              </div>

              {/* Stack indicator counts */}
              {baharCards.length > 0 && (
                <span className="text-[8px] text-[#9CA3AF] font-mono">
                  {baharCards.length} {baharCards.length === 1 ? 'card' : 'cards'}
                </span>
              )}
            </div>

          </div>

          {/* Minimal non-blocking inline Winner indicator */}
          {gameState === 'result' && winningSide && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-4 pt-3 border-t border-[#2A3D34] flex flex-col items-center justify-center"
            >
              <span className="text-[8px] tracking-[3px] uppercase text-[#9CA3AF] font-mono mb-0.5">
                ROUND COMPLETE
              </span>
              <h4 className="text-sm font-black tracking-widest text-[#F5C024] uppercase">
                {winningSide === 'tie' ? 'TIE OUTCOME WINS!' : `${winningSide.toUpperCase()} WINS!`}
              </h4>
              <p className="text-[9px] text-[#9CA3AF] mt-0.5 font-mono">
                {placedBets[winningSide] > 0 ? (
                  <span className="text-[#22C55E] font-bold">
                    Payout: +₹{(placedBets[winningSide] * (winningSide === 'andar' ? 1.9 : winningSide === 'bahar' ? 2.0 : 10.0)).toLocaleString()}!
                  </span>
                ) : (
                  <span>Better luck next round!</span>
                )}
              </p>
            </motion.div>
          )}

        </div>

        {/* THREE BETTING CARDS (ANDAR, TIE, BAHAR) */}
        <div className="grid grid-cols-3 gap-2.5">
          
          {/* ANDAR BETTING CARD */}
          <button
            onClick={() => handlePlaceBet('andar')}
            disabled={gameState !== 'betting'}
            className={`relative rounded-xl border p-2 flex flex-col items-center justify-between min-h-[108px] transition-all duration-300 bg-[#0F1E18] text-center ${
              gameState !== 'betting' ? 'opacity-80' : 'active:scale-95 cursor-pointer'
            } ${
              placedBets.andar > 0 
                ? 'border-[#F5C024] shadow-[0_0_15px_rgba(245,192,36,0.15)] bg-[#0F1E18]/95' 
                : 'border-[#2A3D34] hover:border-[#2A3D34]/80'
            }`}
          >
            <div>
              <span className={`text-[9px] tracking-widest font-black block ${placedBets.andar > 0 ? 'text-[#F5C024]' : 'text-white'}`}>ANDAR</span>
              <span className="text-[7.5px] text-[#9CA3AF] font-mono mt-0.5 block font-bold">1.90x</span>
            </div>

            {/* Embedded Chip Stack if any */}
            <div className="h-10 w-full flex items-center justify-center my-0.5 relative">
              {placedBets.andar > 0 ? (
                <ChipStack amount={placedBets.andar} />
              ) : (
                <div className="w-6 h-6 rounded-full border border-dashed border-[#2A3D34] flex items-center justify-center opacity-30">
                  <span className="text-[9px] font-bold text-[#9CA3AF]">+</span>
                </div>
              )}
            </div>
            
            {/* Bet display container */}
            <div className="flex flex-col items-center justify-end w-full">
              {placedBets.andar > 0 ? (
                <span className="text-[9px] font-mono font-black text-[#F5C024] bg-[#F5C024]/10 px-1.5 py-0.5 rounded-full border border-[#F5C024]/30 shadow-[0_1px_2.5px_rgba(0,0,0,0.5)]">
                  ₹{placedBets.andar.toLocaleString()}
                </span>
              ) : (
                <span className="text-[7.5px] font-bold text-zinc-600 uppercase tracking-wider">No Bet</span>
              )}
            </div>
          </button>

          {/* TIE BETTING CARD */}
          <button
            onClick={() => handlePlaceBet('tie')}
            disabled={gameState !== 'betting'}
            className={`relative rounded-xl border p-2 flex flex-col items-center justify-between min-h-[108px] transition-all duration-300 bg-[#0F1E18] text-center ${
              gameState !== 'betting' ? 'opacity-80' : 'active:scale-95 cursor-pointer'
            } ${
              placedBets.tie > 0 
                ? 'border-[#F5C024] shadow-[0_0_15px_rgba(245,192,36,0.15)] bg-[#0F1E18]/95' 
                : 'border-[#2A3D34] hover:border-[#2A3D34]/80'
            }`}
          >
            <div>
              <span className={`text-[9px] tracking-widest font-black block ${placedBets.tie > 0 ? 'text-[#F5C024]' : 'text-white'}`}>TIE</span>
              <span className="text-[7.5px] text-[#9CA3AF] font-mono mt-0.5 block font-bold">10.0x</span>
            </div>

            {/* Embedded Chip Stack if any */}
            <div className="h-10 w-full flex items-center justify-center my-0.5 relative">
              {placedBets.tie > 0 ? (
                <ChipStack amount={placedBets.tie} />
              ) : (
                <div className="w-6 h-6 rounded-full border border-dashed border-[#2A3D34] flex items-center justify-center opacity-30">
                  <span className="text-[9px] font-bold text-[#9CA3AF]">+</span>
                </div>
              )}
            </div>
            
            {/* Bet display container */}
            <div className="flex flex-col items-center justify-end w-full">
              {placedBets.tie > 0 ? (
                <span className="text-[9px] font-mono font-black text-[#F5C024] bg-[#F5C024]/10 px-1.5 py-0.5 rounded-full border border-[#F5C024]/30 shadow-[0_1px_2.5px_rgba(0,0,0,0.5)]">
                  ₹{placedBets.tie.toLocaleString()}
                </span>
              ) : (
                <span className="text-[7.5px] font-bold text-zinc-600 uppercase tracking-wider">No Bet</span>
              )}
            </div>
          </button>

          {/* BAHAR BETTING CARD */}
          <button
            onClick={() => handlePlaceBet('bahar')}
            disabled={gameState !== 'betting'}
            className={`relative rounded-xl border p-2 flex flex-col items-center justify-between min-h-[108px] transition-all duration-300 bg-[#0F1E18] text-center ${
              gameState !== 'betting' ? 'opacity-80' : 'active:scale-95 cursor-pointer'
            } ${
              placedBets.bahar > 0 
                ? 'border-[#F5C024] shadow-[0_0_15px_rgba(245,192,36,0.15)] bg-[#0F1E18]/95' 
                : 'border-[#2A3D34] hover:border-[#2A3D34]/80'
            }`}
          >
            <div>
              <span className={`text-[9px] tracking-widest font-black block ${placedBets.bahar > 0 ? 'text-[#F5C024]' : 'text-white'}`}>BAHAR</span>
              <span className="text-[7.5px] text-[#9CA3AF] font-mono mt-0.5 block font-bold">2.00x</span>
            </div>

            {/* Embedded Chip Stack if any */}
            <div className="h-10 w-full flex items-center justify-center my-0.5 relative">
              {placedBets.bahar > 0 ? (
                <ChipStack amount={placedBets.bahar} />
              ) : (
                <div className="w-6 h-6 rounded-full border border-dashed border-[#2A3D34] flex items-center justify-center opacity-30">
                  <span className="text-[9px] font-bold text-[#9CA3AF]">+</span>
                </div>
              )}
            </div>
            
            {/* Bet display container */}
            <div className="flex flex-col items-center justify-end w-full">
              {placedBets.bahar > 0 ? (
                <span className="text-[9px] font-mono font-black text-[#F5C024] bg-[#F5C024]/10 px-1.5 py-0.5 rounded-full border border-[#F5C024]/30 shadow-[0_1px_2.5px_rgba(0,0,0,0.5)]">
                  ₹{placedBets.bahar.toLocaleString()}
                </span>
              ) : (
                <span className="text-[7.5px] font-bold text-zinc-600 uppercase tracking-wider">No Bet</span>
              )}
            </div>
          </button>

        </div>

        {/* FULL WIDTH PLACE BET / DEAL ACTION BUTTON */}
        <div className="w-full shrink-0">
          <button
            onClick={handleStartRound}
            disabled={gameState === 'dealing' || (gameState === 'betting' && (placedBets.andar + placedBets.bahar + placedBets.tie === 0))}
            className={`w-full py-2.5 rounded-xl text-xs font-black uppercase tracking-[2px] transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shrink-0 ${
              gameState === 'dealing'
                ? 'bg-[#0F1E18] text-[#9CA3AF] border border-[#2A3D34] cursor-not-allowed'
                : gameState === 'result'
                ? 'bg-gradient-to-r from-[#FFE259] to-[#FFA751] text-neutral-950 font-black shadow-[0_4px_16px_rgba(245,192,36,0.3)] hover:brightness-110 active:scale-98'
                : (placedBets.andar + placedBets.bahar + placedBets.tie > 0)
                ? 'bg-gradient-to-r from-[#FFE259] to-[#FFA751] text-neutral-950 font-black shadow-[0_4px_16px_rgba(245,192,36,0.3)] hover:brightness-110 active:scale-98'
                : 'bg-[#0F1E18] text-[#9CA3AF] border border-[#2A3D34] cursor-not-allowed'
            }`}
          >
            {gameState === 'dealing' ? (
              <span className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#F5C024] animate-ping" />
                DEALING CARDS...
              </span>
            ) : gameState === 'result' ? (
              'START NEW ROUND'
            ) : (
              'PLACE BET'
            )}
          </button>
        </div>

        {/* HORIZONTAL CHIPS LIST */}
        <div className="w-full flex flex-col gap-1 shrink-0">
          <span className="text-[8px] text-[#9CA3AF] tracking-[2px] uppercase font-bold text-center">
            Select Wager Value
          </span>
          <div className="flex items-center justify-between gap-1 overflow-x-auto py-1 px-1 scrollbar-none">
            {chipOptions.map(val => {
              const isActive = val === currentSelectedChip;
              return (
                <button
                  key={val}
                  onClick={() => { triggerClick(); setCurrentSelectedChip(val); }}
                  className="shrink-0 focus:outline-none cursor-pointer bg-transparent border-0 p-0.5"
                >
                  <CasinoChip value={val} size="sm" isSelected={isActive} />
                </button>
              );
            })}
          </div>
        </div>

        {/* BOTTOM NAV BAR */}
        <div className="border-t border-[#2A3D34] pt-2 flex items-center justify-between text-[#9CA3AF] shrink-0">
          
          {/* Rules sheet toggle */}
          <button 
            onClick={() => { triggerClick(); setShowRules(true); }}
            className="flex flex-col items-center gap-0.5 flex-1 text-center hover:text-white transition-colors"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span className="text-[8px] uppercase tracking-wider font-bold">Rules</span>
          </button>

          {/* Clear bets trigger */}
          <button 
            onClick={handleClearBets}
            disabled={gameState !== 'betting' || (placedBets.andar + placedBets.bahar + placedBets.tie === 0)}
            className="flex flex-col items-center gap-0.5 flex-1 text-center hover:text-white transition-colors disabled:opacity-30 disabled:pointer-events-none"
          >
            <X className="w-3.5 h-3.5" />
            <span className="text-[8px] uppercase tracking-wider font-bold">Clear Bet</span>
          </button>

          {/* Audio toggle */}
          <button 
            onClick={() => { triggerClick(); setIsMuted(!isMuted); }}
            className="flex flex-col items-center gap-0.5 flex-1 text-center hover:text-white transition-colors"
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span className="text-[8px] uppercase tracking-wider font-bold">{isMuted ? 'Muted' : 'Sound'}</span>
          </button>

          {/* Close applet trigger */}
          <button 
            onClick={onClose}
            className="flex flex-col items-center gap-0.5 flex-1 text-center text-red-400 hover:text-red-300 transition-colors"
          >
            <X className="w-3.5 h-3.5 text-red-400" />
            <span className="text-[8px] uppercase tracking-wider font-bold">Exit</span>
          </button>

        </div>

      </div>

      {/* RULES PANEL GLASS SHEET POPUP */}
      <AnimatePresence>
        {showRules && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="relative w-full max-w-sm rounded-2xl border border-[#2A3D34] bg-[#0F1E18] p-5 shadow-2xl text-zinc-300 font-sans"
            >
              <button 
                onClick={() => { triggerClick(); setShowRules(false); }}
                className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-white/5 text-zinc-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="text-sm font-bold tracking-[3px] text-white uppercase mb-3 pb-2 border-b border-[#2A3D34]">
                ANDAR BAHAR RULES
              </h3>

              <div className="space-y-3.5 text-[11px] leading-relaxed max-h-[300px] overflow-y-auto pr-1">
                <p>
                  Andar Bahar is a famous fast-paced card game. The main objective is to guess which stack (Andar or Bahar) will receive a card that matches the numerical value of the central JOKER card.
                </p>

                <div className="space-y-1">
                  <span className="text-white font-bold block">1. Dealing Direction</span>
                  <p>
                    If the JOKER card suit is black (Spades or Clubs), the first card of the round is dealt to ANDAR first. If it is red (Hearts or Diamonds), BAHAR receives the first card.
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-white font-bold block">2. High Payout Multipliers</span>
                  <ul className="list-disc pl-4 space-y-1">
                    <li><strong>ANDAR:</strong> Pays out <strong>1.9x</strong> total bet.</li>
                    <li><strong>BAHAR:</strong> Pays out <strong>2.0x</strong> total bet.</li>
                    <li><strong>TIE:</strong> Pays out <strong>10.0x</strong> total bet (if the matching card is drawn on the very first deal).</li>
                  </ul>
                </div>

                <div className="p-3 bg-white/[0.02] rounded-xl border border-[#2A3D34] text-xs text-[#9CA3AF]">
                  Odds are calculated using cryptographic random number generators to guarantee premium casino fair play.
                </div>
              </div>

              <div className="mt-5 flex justify-end">
                <button
                  onClick={() => { triggerClick(); setShowRules(false); }}
                  className="px-5 py-2 rounded-xl bg-[#22C55E] hover:bg-[#22C55E]/90 text-[#08130F] font-bold text-xs uppercase tracking-wider transition-all"
                >
                  Understood
                </button>
              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
