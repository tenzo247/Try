import { useState, useEffect, useRef, FormEvent, MouseEvent } from 'react';
import { apiFetch } from './utils/api';
import { motion, AnimatePresence } from 'motion/react';
import { Game, UserProfile, Transaction } from './types';
import { INITIAL_GAMES, INITIAL_LEADERBOARD } from './data/mockData';
import dbJson from './data/db.json';

// Component Tabs
import LobbyTab from './components/LobbyTab';
import SportsBettingSection from './components/SportsBettingSection';
import LuckyWheelTab from './components/LuckyWheelTab';
import BankTab from './components/BankTab';
import ReferralTab from './components/ReferralTab';
import AccountTab from './components/AccountTab';
import GameSimulation from './components/GameSimulation';
import LoginGate from './components/LoginGate';
import AdminPanel from './components/AdminPanel';
import { 
  playClick, 
  playHover, 
  playWin, 
  setAmbientMuted, 
  unlockAudio, 
  getMutedStatus,
  setVolume,
  getVolume
} from './utils/audio';

// Lucide Icons
import {
  Wallet,
  PiggyBank,
  Gamepad2,
  HelpCircle,
  Settings,
  Bell,
  MessageCircle,
  Share2,
  CheckCircle,
  User,
  Info,
  LogOut,
  LogIn,
  Loader2,
  Trophy,
  Compass,
  Coins,
  Volume2,
  VolumeX,
  Eye,
  EyeOff,
  Plus,
  Shield,
  Globe,
  Zap,
  ArrowLeft,
  X,
  AlertTriangle
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from './lib/supabase';

const getGameCoverData = (gameId: string, gameName: string, customImage?: string): {
  title: string;
  subtitle: string;
  image: string;
  glowColor: string;
  glowShadow: string;
  accentClass: string;
  glowBorderClass: string;
} => {
  const normalizedId = (gameId || '').toLowerCase();
  const normalizedName = (gameName || '').toLowerCase();
  const fallbackImg = customImage || '';

  // Aviator
  if (normalizedId.includes('aviator') || normalizedName.includes('aviator')) {
    return {
      title: 'AVIATOR',
      subtitle: 'RED FIGHTER JET',
      image: fallbackImg,
      glowColor: '#10B981',
      glowShadow: 'rgba(16, 185, 129, 0.6)',
      accentClass: 'text-[#10B981]',
      glowBorderClass: 'border-[#10B981]/30 hover:border-[#10B981]/60 group-hover:shadow-[0_0_25px_rgba(255,51,51,0.45)]'
    };
  }
  // Mines
  if (normalizedId.includes('mine') || normalizedName.includes('mine')) {
    return {
      title: 'MINES OUTPOST',
      subtitle: 'RED DIAMOND MINE',
      image: fallbackImg,
      glowColor: '#10B981',
      glowShadow: 'rgba(16, 185, 129, 0.6)',
      accentClass: 'text-[#10B981]',
      glowBorderClass: 'border-[#10B981]/30 hover:border-[#10B981]/60 group-hover:shadow-[0_0_25px_rgba(255,51,51,0.45)]'
    };
  }

  // Crash
  if (normalizedId.includes('crash') || normalizedName.includes('crash')) {
    return {
      title: 'CRASH ENGINE',
      subtitle: 'SPACE ROCKET LAUNCH',
      image: fallbackImg,
      glowColor: '#FF6200',
      glowShadow: 'rgba(255, 98, 0, 0.6)',
      accentClass: 'text-[#FF6200]',
      glowBorderClass: 'border-[#FF6200]/30 hover:border-[#FF6200]/60 group-hover:shadow-[0_0_25px_rgba(255,98,0,0.45)]'
    };
  }
  // Dragon Tiger
  if (normalizedId.includes('dragon') || normalizedName.includes('dragon') || normalizedName.includes('tiger')) {
    return {
      title: 'DRAGON TIGER',
      subtitle: 'NEON COMBAT DUEL',
      image: fallbackImg,
      glowColor: '#FFB300',
      glowShadow: 'rgba(255, 179, 0, 0.6)',
      accentClass: 'text-[#FFB300]',
      glowBorderClass: 'border-[#FFB300]/30 hover:border-[#FFB300]/60 group-hover:shadow-[0_0_25px_rgba(255,179,0,0.45)]'
    };
  }
  // Lucky Jet
  if (normalizedId.includes('jet') || normalizedName.includes('jet')) {
    return {
      title: 'LUCKY JET',
      subtitle: 'JET SPEED TRAILS',
      image: fallbackImg,
      glowColor: '#00E5FF',
      glowShadow: 'rgba(0, 229, 255, 0.6)',
      accentClass: 'text-[#00E5FF]',
      glowBorderClass: 'border-[#00E5FF]/30 hover:border-[#00E5FF]/60 group-hover:shadow-[0_0_25px_rgba(0,229,255,0.45)]'
    };
  }
  // Dice
  if (normalizedId.includes('dice') || normalizedName.includes('dice')) {
    return {
      title: 'LUCKY DICE',
      subtitle: 'LUXURY GLOWING DICE',
      image: fallbackImg,
      glowColor: '#10B981',
      glowShadow: 'rgba(255, 63, 63, 0.6)',
      accentClass: 'text-[#10B981]',
      glowBorderClass: 'border-[#10B981]/30 hover:border-[#10B981]/60 group-hover:shadow-[0_0_25px_rgba(255,63,63,0.45)]'
    };
  }
  // Roulette
  if (normalizedId.includes('roulette') || normalizedName.includes('roulette')) {
    return {
      title: 'NEON ROULETTE',
      subtitle: 'PREMIUM CASINO WHEEL',
      image: fallbackImg,
      glowColor: '#E040FB',
      glowShadow: 'rgba(224, 64, 251, 0.6)',
      accentClass: 'text-[#E040FB]',
      glowBorderClass: 'border-[#E040FB]/30 hover:border-[#E040FB]/60 group-hover:shadow-[0_0_25px_rgba(224,64,251,0.45)]'
    };
  }
  // Poker
  if (normalizedId.includes('poker') || normalizedName.includes('poker')) {
    return {
      title: 'ROYAL POKER',
      subtitle: 'PREMIUM CHIPS & CARDS',
      image: fallbackImg,
      glowColor: '#9C27B0',
      glowShadow: 'rgba(156, 39, 176, 0.6)',
      accentClass: 'text-[#9C27B0]',
      glowBorderClass: 'border-[#9C27B0]/30 hover:border-[#9C27B0]/60 group-hover:shadow-[0_0_25px_rgba(156,39,176,0.45)]'
    };
  }
  // Teen Patti
  if (normalizedId.includes('patti') || normalizedName.includes('patti') || normalizedName.includes('teen')) {
    return {
      title: 'TEEN PATTI',
      subtitle: 'ROYAL INDIAN CARDS',
      image: fallbackImg,
      glowColor: '#FFD700',
      glowShadow: 'rgba(255, 215, 0, 0.6)',
      accentClass: 'text-[#FFD700]',
      glowBorderClass: 'border-[#FFD700]/30 hover:border-[#FFD700]/60 group-hover:shadow-[0_0_25px_rgba(255,215,0,0.45)]'
    };
  }
  // Blackjack
  if (normalizedId.includes('blackjack') || normalizedName.includes('blackjack')) {
    return {
      title: 'BLACKJACK VIP',
      subtitle: 'GOLD & BLACK SUITE',
      image: fallbackImg,
      glowColor: '#3F51B5',
      glowShadow: 'rgba(63, 81, 181, 0.6)',
      accentClass: 'text-[#3F51B5]',
      glowBorderClass: 'border-[#3F51B5]/30 hover:border-[#3F51B5]/60 group-hover:shadow-[0_0_25px_rgba(63,81,181,0.45)]'
    };
  }
  // Baccarat
  if (normalizedId.includes('baccarat') || normalizedName.includes('baccarat')) {
    return {
      title: 'BACCARAT PLATINUM',
      subtitle: 'LUXURY CASINO TABLE',
      image: fallbackImg,
      glowColor: '#059669',
      glowShadow: 'rgba(255, 87, 34, 0.6)',
      accentClass: 'text-[#059669]',
      glowBorderClass: 'border-[#059669]/30 hover:border-[#059669]/60 group-hover:shadow-[0_0_25px_rgba(255,87,34,0.45)]'
    };
  }
  // Slots
  if (normalizedId.includes('slot') || normalizedName.includes('slot') || normalizedId.includes('starburst') || normalizedName.includes('starburst') || normalizedId.includes('book') || normalizedName.includes('book')) {
    return {
      title: (gameName || 'SLOTS').toUpperCase(),
      subtitle: 'PREMIUM SLOT MACHINE',
      image: '', // Remove background image of the slot
      glowColor: '#10B981',
      glowShadow: 'rgba(16, 185, 129, 0.6)',
      accentClass: 'text-[#10B981]',
      glowBorderClass: 'border-[#10B981]/30 hover:border-[#10B981]/60 group-hover:shadow-[0_0_25px_rgba(255,51,51,0.45)]'
    };
  }
  // Chicken Road
  if (normalizedId.includes('chicken') || normalizedName.includes('chicken')) {
    return {
      title: (gameName || 'CHICKEN ROAD').toUpperCase(),
      subtitle: 'PREMIUM ROAD GAME',
      image: fallbackImg,
      glowColor: '#10B981',
      glowShadow: 'rgba(16, 185, 129, 0.6)',
      accentClass: 'text-[#10B981]',
      glowBorderClass: 'border-[#10B981]/30 hover:border-[#10B981]/60 group-hover:shadow-[0_0_25px_rgba(255,51,51,0.45)]'
    };
  }

  // Andar Bahar
  if (normalizedId.includes('andar') || normalizedName.includes('andar') || normalizedName.includes('bahar')) {
    return {
      title: 'ANDAR BAHAR',
      subtitle: 'ELEGANT INDIAN CARDS',
      image: fallbackImg,
      glowColor: '#D8B15A',
      glowShadow: 'rgba(216, 177, 90, 0.6)',
      accentClass: 'text-[#D8B15A]',
      glowBorderClass: 'border-[#D8B15A]/30 hover:border-[#D8B15A]/60 group-hover:shadow-[0_0_25px_rgba(216,177,90,0.45)]'
    };
  }

  // Fishing Game
  if (normalizedId.includes('fish') || normalizedName.includes('fish')) {
    return {
      title: 'NEON FISHING',
      subtitle: 'NEON UNDERWATER WORLD',
      image: fallbackImg,
      glowColor: '#00E5FF',
      glowShadow: 'rgba(0, 229, 255, 0.6)',
      accentClass: 'text-[#00E5FF]',
      glowBorderClass: 'border-[#00E5FF]/30 hover:border-[#00E5FF]/60 group-hover:shadow-[0_0_25px_rgba(0,229,255,0.45)]'
    };
  }
  // Fruit Party
  if (normalizedId.includes('fruit') || normalizedName.includes('fruit')) {
    return {
      title: 'FRUIT PARTY',
      subtitle: 'LUXURY GLOWING FRUITS',
      image: fallbackImg,
      glowColor: '#8BC34A',
      glowShadow: 'rgba(139, 195, 74, 0.6)',
      accentClass: 'text-[#8BC34A]',
      glowBorderClass: 'border-[#8BC34A]/30 hover:border-[#8BC34A]/60 group-hover:shadow-[0_0_25px_rgba(139,195,74,0.45)]'
    };
  }
  // Fortune Wheel
  if (normalizedId.includes('wheel') || normalizedName.includes('wheel')) {
    return {
      title: 'FORTUNE WHEEL 3D',
      subtitle: 'SPIN OF CYBERPUNK',
      image: fallbackImg,
      glowColor: '#10B981',
      glowShadow: 'rgba(16, 185, 129, 0.6)',
      accentClass: 'text-[#10B981]',
      glowBorderClass: 'border-[#10B981]/30 hover:border-[#10B981]/60 group-hover:shadow-[0_0_25px_rgba(255,51,51,0.45)]'
    };
  }

  // Default Fallback
  return {
    title: (gameName || 'PREMIUM GAME').toUpperCase(),
    subtitle: 'AAA CYBER LAUNCHER',
    image: fallbackImg,
    glowColor: '#10B981',
    glowShadow: 'rgba(16, 185, 129, 0.6)',
    accentClass: 'text-[#10B981]',
    glowBorderClass: 'border-[#10B981]/30 hover:border-[#10B981]/60 group-hover:shadow-[0_0_25px_rgba(255,51,51,0.45)]'
  };
};

interface TickerWinItem {
  user: string;
  game: string;
  multiplier: string;
  win: number;
}

const TICKER_GAMES_POOL = [
  "Aviator", "Lightning Roulette", "Crossfire Chicken", 
  "Mines Outpost", "Andar Bahar", "Jhandi Munda"
];

const TICKER_USERS_POOL = [
  "rud***", "ana***", "vip***", "tee***", "ama***", "vik***", "sam***", "deb***", "pri***", "rah***", "ans***", "gur***", "nit***", "moh***", "raj***", "san***", "dee***", "shv***", "div***", "kab***"
];

function generateRandomTickerWin(): TickerWinItem {
  const user = TICKER_USERS_POOL[Math.floor(Math.random() * TICKER_USERS_POOL.length)] + Math.floor(Math.random() * 90 + 10);
  const game = TICKER_GAMES_POOL[Math.floor(Math.random() * TICKER_GAMES_POOL.length)];
  const isHighMult = Math.random() < 0.15;
  const multVal = isHighMult ? (Math.random() * 150 + 40) : (Math.random() * 18 + 1.2);
  const multiplier = multVal.toFixed(1) + "x";
  const bet = Math.floor(Math.random() * 1500) + 100;
  const win = Math.floor(bet * multVal);
  return { user, game, multiplier, win };
}

export default function App() {
  // Navigation tabs state
  const [activeTab, setActiveTab] = useState<'bank' | 'games' | 'wheel' | 'refer' | 'account'>('games');
  const [showAdminPanel, setShowAdminPanel] = useState<boolean>(false);
  const [showGameExitConfirm, setShowGameExitConfirm] = useState<boolean>(false);
  const [gamesSubView, setGamesSubView] = useState<'lobby' | 'sports'>('lobby');
  const [selectedCategory, setSelectedCategory] = useState<string>('casino');
  const [bankPresetTab, setBankPresetTab] = useState<'deposit' | 'withdraw'>('deposit');
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [volumeValue, setVolumeValue] = useState<number>(0.7);
  const [headerShowBalance, setHeaderShowBalance] = useState<boolean>(true);
  const [scrolledPastHero, setScrolledPastHero] = useState<boolean>(true);
  const [isUpiPortalActive, setIsUpiPortalActive] = useState<boolean>(false);
  
  const [tickerWins, setTickerWins] = useState<TickerWinItem[]>(() => 
    Array.from({ length: 8 }, generateRandomTickerWin)
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setTickerWins(prev => {
        const next = [...prev];
        const indexToReplace = Math.floor(Math.random() * next.length);
        next[indexToReplace] = generateRandomTickerWin();
        return next;
      });
    }, 4000);
    return () => clearInterval(interval);
  }, []);
  
  // Header and Footer visibility on scroll
  const [isHeaderVisible, setIsHeaderVisible] = useState<boolean>(true);
  const [isFooterVisible, setIsFooterVisible] = useState<boolean>(true);
  const lastScrollTopRef = useRef<number>(0);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Independent page scrolls and refresh system
  const [refreshKeys, setRefreshKeys] = useState<Record<string, number>>({
    lobby: 0,
    sports: 0,
    bank: 0,
    wheel: 0,
    refer: 0,
    account: 0
  });

  const triggerRefresh = (key: string) => {
    setRefreshKeys(prev => ({
      ...prev,
      [key]: (prev[key] || 0) + 1
    }));
  };

  const handleMainScroll = (e: any) => {
    // Keep header and footer always sticky and visible on scroll
    setIsHeaderVisible(true);
    setIsFooterVisible(true);
  };

  useEffect(() => {
    // Capture referral links (using ref or code query parameters) and store securely in localStorage
    const params = new URLSearchParams(window.location.search);
    const refCode = params.get('ref') || params.get('code');
    if (refCode) {
      console.log("[Referral System] Extracted referral code from link:", refCode);
      localStorage.setItem('referred_by_code', refCode);
    }

    // Dynamic Supabase configuration fetching from custom config manager
    apiFetch("/api/db/credentials")
      .then(r => r.json())
      .then(data => {
        if (data.status === "ok" && data.supabaseUrl && data.supabaseAnonKey) {
          (window as any).SUPABASE_DYNAMIC_URL = data.supabaseUrl;
          (window as any).SUPABASE_DYNAMIC_ANON_KEY = data.supabaseAnonKey;
          (window as any).SUPABASE_FORCE_RECREATE = true;
          console.log("[Dynamic DB] Successfully loaded client-side database credentials from server config.");
        }
      })
      .catch(e => console.warn("[Dynamic DB] Dynamic credentials fetch failed or skipped:", e));

    return () => {
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);
  
  // Login Gate State Check
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    const item = localStorage.getItem('tenzo_bet_logged_in');
    return item === 'true';
  });
  
  const [showLoginModal, setShowLoginModal] = useState<boolean>(false);
  
  // High fidelity user state
  const [user, setUser] = useState<UserProfile>(() => {
    const loggedIn = localStorage.getItem('tenzo_bet_logged_in') === 'true';
    // Attempt local storage cache
    const cached = localStorage.getItem('tenzo_bet_user');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed && typeof parsed === 'object' && parsed.username) {
          return {
            ...parsed,
            isBalanceLoading: loggedIn
          };
        }
      } catch (e) {
        // Fallback
      }
    }
    return {
      username: 'Player',
      avatar: '',
      vipLevel: 1,
      vipExp: 0,
      vipExpMax: 1000,
      walletBalance: 0,
      bonusBalance: 0,
      referralBalance: 0,
      totalReferralEarning: 0,
      totalDeposited: 0,
      totalWithdrawn: 0,
      referralCode: 'TENZO_ROYAL_77',
      dailyStreak: 0,
      checkedInToday: false,
      balanceVersion: 0,
      isBalanceLoading: loggedIn
    };
  });

  // Favorite games tracking
  const [favorites, setFavorites] = useState<string[]>(['aviator', 'roulette']);

  // Dynamic ledger actions
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    return [
      {
        id: 'tx-1',
        type: 'deposit',
        amount: 50000,
        timestamp: '11:45 AM',
        status: 'SUCCESS',
        description: 'Instant UPI Deposit received'
      },
      {
        id: 'tx-2',
        type: 'win',
        amount: 14200,
        timestamp: '11:02 AM',
        status: 'SUCCESS',
        description: 'Fortune hand won on Aviator'
      },
      {
        id: 'tx-3',
        type: 'withdraw',
        amount: 12000,
        timestamp: 'Yesterday',
        status: 'SUCCESS',
        description: 'IMPS Vault payout completed'
      }
    ];
  });

  // Unique Unified Data & Settlement accounts synchronized for all pages
  const [sharedBanks, setSharedBanks] = useState<any[]>(() => {
    const saved = localStorage.getItem('tenzo_saved_bank_accounts') || localStorage.getItem('tenzo_linked_banks');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const filtered = parsed.filter((item: any) => {
            const accNum = String(item.accountNumber || item.number || '');
            const holder = String(item.holderName || item.holder || '');
            return !accNum.includes('501004819') && !holder.toLowerCase().includes('debupam');
          });
          if (filtered.length > 0) {
            return filtered.map((item: any) => ({
              id: item.id || 'bank-1',
              bankName: item.bankName || 'BANK',
              accountNumber: item.accountNumber || item.number || '',
              number: item.number || item.accountNumber || '',
              holderName: item.holderName || item.holder || '',
              holder: item.holder || item.holderName || '',
              ifscCode: item.ifscCode || item.ifsc || '',
              ifsc: item.ifsc || item.ifscCode || '',
              isDefault: true,
              isPrimary: true
            }));
          }
        }
      } catch (e) {}
    }
    return [];
  });

  const [sharedUpis, setSharedUpis] = useState<any[]>(() => {
    const saved = localStorage.getItem('tenzo_saved_upi_accounts') || localStorage.getItem('tenzo_linked_upis');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const filtered = parsed.filter((item: any) => {
            const vpa = String(item.upiId || item.vpa || '');
            return !vpa.toLowerCase().includes('debupam');
          });
          if (filtered.length > 0) {
            return filtered.map((item: any) => ({
              id: item.id || 'upi-1',
              nickname: item.nickname || 'Primary UPI',
              upiId: item.upiId || item.vpa || '',
              vpa: item.vpa || item.upiId || '',
              isDefault: true,
              isPrimary: true
            }));
          }
        }
      } catch (e) {}
    }
    return [];
  });

  // Cross-Tab/Screen Persistent settlement configurations
  useEffect(() => {
    const serialized = JSON.stringify(sharedBanks);
    localStorage.setItem('tenzo_saved_bank_accounts', serialized);
    localStorage.setItem('tenzo_linked_banks', serialized);
  }, [sharedBanks]);

  useEffect(() => {
    const serialized = JSON.stringify(sharedUpis);
    localStorage.setItem('tenzo_saved_upi_accounts', serialized);
    localStorage.setItem('tenzo_linked_upis', serialized);
  }, [sharedUpis]);

  // Active game overlay state
  const [activePlayGame, setActivePlayGame] = useState<Game | null>(null);
  const [isDatabaseConnected, setIsDatabaseConnected] = useState<boolean>(false);

  // High fidelity 3D Loading Game states (4-second smooth progress animation)
  const [loadingGame, setLoadingGame] = useState<Game | null>(null);
  const [loadingProgress, setLoadingProgress] = useState<number>(0);
  const [livePing, setLivePing] = useState<number>(12);

  useEffect(() => {
    if (!loadingGame) return;
    const interval = setInterval(() => {
      setLivePing(Math.floor(Math.random() * 5) + 11); // Fluctuate between 11ms and 15ms
    }, 1200);
    return () => clearInterval(interval);
  }, [loadingGame]);

  // Settings structure synchronized from server db
  const [globalSettings, setGlobalSettings] = useState<any>(() => {
    const s = (dbJson as any)?.global_settings || {};
    return {
      referral_commission_percentage: s.referral_commission_percentage ?? 10,
      automatic_deposit_approval: s.automatic_deposit_approval ?? false,
      hero_poster_url: s.hero_poster_url ?? '',
      hero_heading: s.hero_heading ?? '🔥 Adani Casino VIP Mega Booster',
      hero_subheading: s.hero_subheading ?? 'Earn 200% match bonus on your next UPI deposit today!',
      hero_cta_type: s.hero_cta_type ?? 'deposit',
      deposit_upi_id: s.deposit_upi_id ?? 'payouts@okaxis',
      deposit_receiver_name: s.deposit_receiver_name ?? 'RoyalWinPro'
    };
  });

  // State arrays for dynamic hero banners and game card icons
  const [heroImages, setHeroImages] = useState<any[]>(() => (dbJson as any)?.hero_images || []);
  const [gameIcons, setGameIcons] = useState<any[]>(() => (dbJson as any)?.game_icons || []);

  // Games state synchronized from server db
  const [games, setGames] = useState<Game[]>(() => {
    const fileGames = (dbJson as any)?.games;
    if (Array.isArray(fileGames) && fileGames.length > 0) {
      return fileGames.map((g: any) => ({
        id: g.id,
        name: g.name,
        category: g.category,
        image: g.image || '',
        isHot: g.isHot ?? g.enabled ?? false,
        livePlayers: g.live_players ?? g.livePlayers ?? 100,
        rtp: g.rtp ?? 97,
        jackpotAmount: g.jackpotAmount ?? 10000000,
        featured: g.featured ?? false,
        sort_order: g.sort_order ?? 0
      }));
    }
    return INITIAL_GAMES;
  });

  const processAndSetGames = (dbGames: any[]) => {
    if (!Array.isArray(dbGames)) return;
    const mappedDbGames = dbGames.map((g: any) => ({
      ...g,
      id: g.slug || g.id,
      name: g.game_name || g.name || '',
      category: g.category || 'slots',
      image: g.icon_url || g.banner_url || g.thumbnail_url || g.image || '',
      rtp: parseFloat(g.rtp_percentage || g.rtp || '97'),
      livePlayers: g.live_players || g.livePlayers || 2500,
      featured: g.is_featured ?? g.featured ?? false,
      sort_order: g.sort_order !== undefined ? parseInt(g.sort_order) : 0,
    }));

    const initGamesMap = new Map<string, any>(INITIAL_GAMES.map((g: any) => [g.id, g]));
    const mergedGames: any[] = [];
    const processedIds = new Set<string>();

    mappedDbGames.forEach((dbGame: any) => {
      const initGame = initGamesMap.get(dbGame.id);
      if (initGame) {
        mergedGames.push({
          ...initGame,
          name: dbGame.name || initGame.name,
          image: dbGame.image || initGame.image,
          rtp: dbGame.rtp || initGame.rtp,
          livePlayers: dbGame.livePlayers || initGame.livePlayers,
          featured: dbGame.featured ?? initGame.featured,
          sort_order: dbGame.sort_order,
        });
        processedIds.add(dbGame.id);
      }
    });

    INITIAL_GAMES.forEach((initGame) => {
      if (!processedIds.has(initGame.id)) {
        mergedGames.push({
          ...initGame,
          sort_order: 999
        });
      }
    });

    mergedGames.sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
    setGames(mergedGames);
  };

  // Miscellaneous modal states
  const [manualRefreshTrigger, setManualRefreshTrigger] = useState<number>(0);
  const [depositRipples, setDepositRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const [showSupport, setShowSupport] = useState<boolean>(false);
  const [chatInput, setChatInput] = useState<string>('');
  const [chatMessages, setChatMessages] = useState<{ sender: 'user' | 'agent'; text: string }[]>([
    { sender: 'agent', text: 'Welcome to Adani Casino VIP Concierge! How can we assist your cashouts or deposits today?' }
  ]);

  const [showNotification, setShowNotification] = useState<boolean>(false);

  const [balanceChange, setBalanceChange] = useState<{ type: 'increase' | 'decrease'; diff: number } | null>(null);
  const prevBalanceRef = useRef<number>(user.walletBalance);

  useEffect(() => {
    if (prevBalanceRef.current !== user.walletBalance) {
      const diff = user.walletBalance - prevBalanceRef.current;
      if (diff > 0) {
        setBalanceChange({ type: 'increase', diff });
      } else if (diff < 0) {
        setBalanceChange({ type: 'decrease', diff: Math.abs(diff) });
      }
      prevBalanceRef.current = user.walletBalance;

      const timer = setTimeout(() => {
        setBalanceChange(null);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [user.walletBalance]);

  const lastLocalUpdateRef = useRef<number>(0);

  // Prevent background scroll when login modal is open
  useEffect(() => {
    if (showLoginModal) {
      document.body.classList.add('overflow-hidden');
    } else {
      document.body.classList.remove('overflow-hidden');
    }
    return () => {
      document.body.classList.remove('overflow-hidden');
    };
  }, [showLoginModal]);

  // Cache user data
  useEffect(() => {
    localStorage.setItem('tenzo_bet_user', JSON.stringify(user));
  }, [user]);

  // Listen to Supabase Auth State Changes to keep the token updated
  useEffect(() => {
    if (!isSupabaseConfigured()) {
      console.log("[Supabase Client] Skipping direct client-side auth state listeners because Supabase is not configured yet.");
      return;
    }
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session) {
        localStorage.setItem('tenzo_bet_token', session.access_token);
        localStorage.setItem('tenzo_bet_logged_in', 'true');
      } else if (event === 'SIGNED_OUT') {
        localStorage.removeItem('tenzo_bet_token');
        localStorage.setItem('tenzo_bet_logged_in', 'false');
      }
    });
    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Real-time synchronization loop with db.json
  useEffect(() => {
    let active = true;
    const syncWithBackend = async () => {
      try {
        let token = localStorage.getItem('tenzo_bet_token');
        if (isSupabaseConfigured()) {
          try {
            const { data: { session } } = await supabase.auth.getSession();
            if (session && session.access_token) {
              const freshToken = session.access_token;
              if (freshToken !== token) {
                token = freshToken;
                localStorage.setItem('tenzo_bet_token', token);
              }
            }
          } catch (e) {
            console.warn("Error auto-refreshing Supabase session in poller:", e);
          }
        }

        const headers: Record<string, string> = {};
        if (token) {
          headers['Authorization'] = `Bearer ${token}`;
        }
        const referredByCode = localStorage.getItem('referred_by_code');
        if (referredByCode) {
          headers['x-referred-by'] = referredByCode;
        }
        const res = await apiFetch('/api/db', { headers });
        if (res.status === 401) {
          console.warn("Session token returned 401. Persistent login is active, bypassing automatic logout to keep the user signed in.");
          // We bypass handleLogout() to keep the user logged in forever!
        }
        if (!res.ok) {
          throw new Error(`Server returned HTTP ${res.status}`);
        }
        const data = await res.json();
        if (typeof data !== 'object' || data === null || data.status !== 'ok') {
          throw new Error("Invalid response JSON structure from API");
        }
        if (data.status === 'ok' && active) {
          setIsDatabaseConnected(data.isPgActive || data.isSupabaseActive || false);
          if (data.db.global_settings) {
            setGlobalSettings(data.db.global_settings);
          }
          if (data.db.games) {
            processAndSetGames(data.db.games);
          }
          if (data.db.hero_images) {
            setHeroImages(data.db.hero_images);
          }
          if (data.db.game_icons) {
            setGameIcons(data.db.game_icons);
          }
          const dbUsers = data.db.users || [];
          const matchedDBUser = dbUsers[0];
          if (matchedDBUser) {
            setUser((prev) => {
              const currentVer = prev.balanceVersion || 0;
              const incomingVer = matchedDBUser.balance_version || 0;

              // Only accept wallet/bonus balance from server if the server has processed
              // the latest state or has external edits (e.g. approved depositor / admin overrides)
              const isDatabaseNewerOrEqual = incomingVer >= currentVer;

              const dbLastCheckedIn = matchedDBUser.last_checked_in_at ? new Date(matchedDBUser.last_checked_in_at).getTime() : 0;
              const dbCheckedInToday = dbLastCheckedIn > 0 && (Date.now() - dbLastCheckedIn < 24 * 60 * 60 * 1000);

              return {
                ...prev,
                username: matchedDBUser.username,
                avatar: matchedDBUser.avatar || prev.avatar,
                walletBalance: isDatabaseNewerOrEqual ? matchedDBUser.balance : prev.walletBalance,
                bonusBalance: isDatabaseNewerOrEqual ? matchedDBUser.bonus_balance : prev.bonusBalance,
                referralBalance: matchedDBUser.referral_balance !== undefined ? Number(matchedDBUser.referral_balance) : prev.referralBalance,
                totalReferralEarning: matchedDBUser.total_referral_earning !== undefined ? Number(matchedDBUser.total_referral_earning) : prev.totalReferralEarning,
                balanceVersion: Math.max(currentVer, incomingVer),
                vipLevel: Number(matchedDBUser.vip_level || prev.vipLevel),
                referralCode: matchedDBUser.referral_code || prev.referralCode,
                email: matchedDBUser.email || prev.email,
                phone: matchedDBUser.phone || prev.phone,
                dailyStreak: matchedDBUser.daily_streak !== undefined ? Number(matchedDBUser.daily_streak) : prev.dailyStreak,
                checkedInToday: matchedDBUser.last_checked_in_at !== undefined ? dbCheckedInToday : prev.checkedInToday,
                rigged_loss_active: matchedDBUser.rigged_loss_active !== undefined ? Boolean(matchedDBUser.rigged_loss_active) : prev.rigged_loss_active,
                loss_threshold: matchedDBUser.loss_threshold !== undefined ? Number(matchedDBUser.loss_threshold) : prev.loss_threshold,
                isBalanceLoading: false
              };
            });
          } else {
            setUser((prev) => {
              if (prev.isBalanceLoading) {
                return { ...prev, isBalanceLoading: false };
              }
              return prev;
            });
          }

          // Pull live transaction log entries for the connected user
          const dbDeposits = (data.db.deposits || [])
            .map((d: any, idx: number) => ({
              id: `db-dep-${idx}-${d.created_at}`,
              type: 'deposit' as const,
              amount: d.amount,
              timestamp: new Date(d.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              status: d.status,
              description: d.utr_number ? `UPI Reference: ${d.utr_number}` : `Instant Deposit: ${d.payment_method || 'UPI_AUTO'}`
            }));

          const dbWithdrawals = (data.db.withdrawals || [])
            .map((w: any, idx: number) => ({
              id: `db-wth-${idx}-${w.created_at}`,
              type: 'withdraw' as const,
              amount: w.amount,
              timestamp: new Date(w.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              status: w.status,
              description: `A/C release: ${w.account_number || w.upi_id || 'Transfer'}`,
              realWthId: w.withdrawal_id
            }));

          // Merge them with initial ledger so experience is rich
          const mergedLogs = [...dbDeposits, ...dbWithdrawals];
          if (mergedLogs.length > 0) {
            setTransactions((prev) => {
              const nonDb = prev.filter(t => !t.id.startsWith('db-'));
              return [...mergedLogs, ...nonDb].slice(0, 30);
            });
          }
        }
      } catch (err) {
        console.warn("Lobby sync failed with database endpoint, attempting client-side Supabase direct fallback:", err);
        if (active) {
          try {
            if (isSupabaseConfigured()) {
              const { data: { user: authUser } } = await supabase.auth.getUser();
              if (authUser) {
                const { data: profile } = await supabase.from('profiles').select('*').eq('id', authUser.id).maybeSingle();
                const { data: wallet } = await supabase.from('wallets').select('*').eq('id', authUser.id).maybeSingle();
                
                if (profile && wallet) {
                  setUser((prev) => ({
                    ...prev,
                    username: profile.username || prev.username,
                    avatar: profile.avatar || prev.avatar,
                    walletBalance: Number(wallet.balance ?? prev.walletBalance),
                    bonusBalance: Number(wallet.bonus_balance ?? prev.bonusBalance),
                    vipLevel: Number(profile.vip_level ?? prev.vipLevel),
                    isBalanceLoading: false
                  }));
                  return;
                }
              }
            }
          } catch (sbErr) {
            console.warn("Direct Supabase query fallback failed:", sbErr);
          }
          setUser((prev) => {
            if (prev.isBalanceLoading) {
              return { ...prev, isBalanceLoading: false };
            }
            return prev;
          });
        }
      }
    };

    syncWithBackend();
    const poller = setInterval(syncWithBackend, 4000);
    return () => {
      active = false;
      clearInterval(poller);
    };
  }, [user.username, manualRefreshTrigger]);

  // Handle auto-visibility of header control components depending on current view context
  useEffect(() => {
    if (activeTab !== 'games' || gamesSubView === 'sports') {
      setScrolledPastHero(true);
    } else {
      setScrolledPastHero(false);
    }
  }, [activeTab, gamesSubView]);

  // Synchronize audio state and listen for browser interaction gestures to unlock AudioContext
  useEffect(() => {
    setAmbientMuted(isMuted);
  }, [isMuted]);

  useEffect(() => {
    setVolume(volumeValue);
  }, [volumeValue]);

  useEffect(() => {
    const handleGesture = () => {
      unlockAudio();
    };
    window.addEventListener('click', handleGesture);
    window.addEventListener('pointerdown', handleGesture);
    window.addEventListener('keydown', handleGesture);
    return () => {
      window.removeEventListener('click', handleGesture);
      window.removeEventListener('pointerdown', handleGesture);
      window.removeEventListener('keydown', handleGesture);
    };
  }, []);

  const handleUpdateUser = async (updated: UserProfile) => {
    lastLocalUpdateRef.current = Date.now();

    // Calculate deltas relative to the user prop at the moment the child component called us
    const walletDelta = updated.walletBalance - user.walletBalance;
    const bonusDelta = updated.bonusBalance - user.bonusBalance;
    const vipExpDelta = (updated.vipExp || 0) - (user.vipExp || 0);
    const totalDepositedDelta = (updated.totalDeposited || 0) - (user.totalDeposited || 0);
    const totalWithdrawnDelta = (updated.totalWithdrawn || 0) - (user.totalWithdrawn || 0);

    setUser((prev) => {
      const nextVer = (prev.balanceVersion || 0) + 1;
      const newWalletBalance = Math.max(0, prev.walletBalance + walletDelta);
      const newBonusBalance = Math.max(0, prev.bonusBalance + bonusDelta);
      const newVipExp = Math.max(0, (prev.vipExp || 0) + vipExpDelta);
      const newTotalDeposited = Math.max(0, (prev.totalDeposited || 0) + totalDepositedDelta);
      const newTotalWithdrawn = Math.max(0, (prev.totalWithdrawn || 0) + totalWithdrawnDelta);

      // Simple level-up check if VIP Exp overflows max
      let newVipLevel = updated.vipLevel !== user.vipLevel ? updated.vipLevel : prev.vipLevel;
      let newVipExpMax = prev.vipExpMax || 1000;
      if (newVipExp >= newVipExpMax) {
        newVipLevel += 1;
        newVipExpMax = Math.floor(newVipExpMax * 1.5);
      }

      // Asynchronously trigger server side sync using exact generated version tag
      const token = localStorage.getItem('tenzo_bet_token');
      const authHeaders: Record<string, string> = {
        'Content-Type': 'application/json'
      };
      if (token) authHeaders['Authorization'] = `Bearer ${token}`;

      apiFetch('/api/client/update-balance', {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          username: updated.username || prev.username,
          balance: newWalletBalance,
          bonusBalance: newBonusBalance,
          balanceVersion: nextVer
        })
      }).then(async (res) => {
        if (res.status === 401) {
          console.warn("Update balance returned 401. Persistent session is active, bypassing automatic logout.");
          return;
        }
        try {
          const data = await res.json();
          if (data && data.status === 'ok' && typeof data.rigged_loss_active === 'boolean') {
            setUser((curr) => ({
              ...curr,
              rigged_loss_active: data.rigged_loss_active
            }));
          }
        } catch (e) {
          console.warn("Error parsing update-balance response:", e);
        }
      }).catch((err) => {
        console.warn("Failed to update database balance via API:", err);
      });

      if (isSupabaseConfigured()) {
        supabase.auth.getUser().then(({ data: { user: authUser } }) => {
          if (authUser) {
            supabase.from('wallets').update({
              balance: newWalletBalance,
              bonus_balance: newBonusBalance,
              balance_version: nextVer
            }).eq('id', authUser.id).then().catch((e: any) => console.warn("Supabase wallet update skipped/failed:", e));
          }
        }).catch(() => {});
      }

      return {
        ...prev,
        ...updated,
        walletBalance: newWalletBalance,
        bonusBalance: newBonusBalance,
        vipExp: newVipExp,
        vipExpMax: newVipExpMax,
        vipLevel: newVipLevel,
        totalDeposited: newTotalDeposited,
        totalWithdrawn: newTotalWithdrawn,
        balanceVersion: nextVer
      };
    });
  };

  const handleLogin = (userObj: any, token: string) => {
    localStorage.setItem('tenzo_bet_token', token);
    setUser({
      username: userObj.username,
      avatar: userObj.avatar || '',
      vipLevel: Number(userObj.vip_level || 1),
      vipExp: 220,
      vipExpMax: 1000,
      walletBalance: Number(userObj.balance || 0),
      bonusBalance: Number(userObj.bonus_balance || 0),
      totalReferralEarning: 24500,
      totalDeposited: Number(userObj.balance || 0),
      totalWithdrawn: 0,
      referralCode: 'TENZO_ROYAL_77',
      dailyStreak: 3,
      checkedInToday: false,
      balanceVersion: Number(userObj.balance_version || 0),
      isBalanceLoading: true,
      email: userObj.email || '',
      phone: userObj.phone || ''
    });
    setIsLoggedIn(true);
    localStorage.setItem('tenzo_bet_logged_in', 'true');
    setShowLoginModal(false);
  };

  const handleManualRefresh = async () => {
    setManualRefreshTrigger((prev) => prev + 1);
    try {
      const token = localStorage.getItem('tenzo_bet_token');
      const headers: Record<string, string> = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const referredByCode = localStorage.getItem('referred_by_code');
      if (referredByCode) {
        headers['x-referred-by'] = referredByCode;
      }
      const res = await apiFetch('/api/db', { headers });
      if (res.ok) {
        const data = await res.json();
        if (data && data.status === 'ok') {
          setIsDatabaseConnected(data.isPgActive || data.isSupabaseActive || false);
          if (data.db.global_settings) {
            setGlobalSettings(data.db.global_settings);
          }
          if (data.db.games) {
            processAndSetGames(data.db.games);
          }
          if (data.db.hero_images) {
            setHeroImages(data.db.hero_images);
          }
          if (data.db.game_icons) {
            setGameIcons(data.db.game_icons);
          }
          const dbUsers = data.db.users || [];
          const matchedDBUser = dbUsers[0];
          if (matchedDBUser) {
            setUser((prev) => {
              const currentVer = prev.balanceVersion || 0;
              const incomingVer = matchedDBUser.balance_version || 0;
              const isDatabaseNewerOrEqual = incomingVer >= currentVer;
              return {
                ...prev,
                username: matchedDBUser.username,
                avatar: matchedDBUser.avatar || prev.avatar,
                walletBalance: isDatabaseNewerOrEqual ? matchedDBUser.balance : prev.walletBalance,
                bonusBalance: isDatabaseNewerOrEqual ? matchedDBUser.bonus_balance : prev.bonusBalance,
                referralBalance: matchedDBUser.referral_balance !== undefined ? Number(matchedDBUser.referral_balance) : prev.referralBalance,
                totalReferralEarning: matchedDBUser.total_referral_earning !== undefined ? Number(matchedDBUser.total_referral_earning) : prev.totalReferralEarning,
                balanceVersion: Math.max(currentVer, incomingVer),
                vipLevel: Number(matchedDBUser.vip_level || prev.vipLevel),
                referralCode: matchedDBUser.referral_code || prev.referralCode,
                email: matchedDBUser.email || prev.email,
                phone: matchedDBUser.phone || prev.phone,
                isBalanceLoading: false
              };
            });
          }
        }
      }
    } catch (err) {
      console.warn("Manual refresh failed with database endpoint:", err);
    }
  };

  const handleLogout = () => {
    playClick();
    setIsLoggedIn(false);
    setUser({
      username: 'Guest777',
      avatar: 'casual',
      vipLevel: 1,
      vipExp: 100,
      vipExpMax: 500,
      walletBalance: 0,
      bonusBalance: 0,
      totalReferralEarning: 0,
      totalDeposited: 0,
      totalWithdrawn: 0,
      referralCode: 'TENZO_ROYAL_77',
      dailyStreak: 0,
      checkedInToday: false,
      balanceVersion: 0,
      isBalanceLoading: false
    });
    localStorage.removeItem('tenzo_bet_token');
    localStorage.removeItem('tenzo_bet_user');
    localStorage.setItem('tenzo_bet_logged_in', 'false');
    if (activeTab === 'account' || activeTab === 'bank') {
      setActiveTab('games');
    }
  };

  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) => 
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Open the game immediately
  const handleSelectGame = (game: Game) => {
    if (!isLoggedIn) {
      playClick();
      setShowLoginModal(true);
      return;
    }

    playClick();
    setActivePlayGame(game);
  };

  const handleAddTransaction = (newTx: Transaction) => {
    setTransactions((prev) => [newTx, ...prev]);
  };

  // Support Chat simulator responses
  const handleSendChat = (e: FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput.trim();
    const newMsgs = [...chatMessages, { sender: 'user' as const, text: userMsg }];
    setChatMessages(newMsgs);
    setChatInput('');

    setTimeout(() => {
      let automatedRes = "Our VIP desk represents 24/7 dedicated support. For manual sandboxed UPI validations, your payout typically settles on the ledger in under 5 minutes.";
      if (userMsg.toLowerCase().includes('withdraw') || userMsg.toLowerCase().includes('cash')) {
        automatedRes = "To withdraw, visit the Bank tab, choose your preferred IMPS/USDT method, input the amount and submit. Payouts complete swiftly.";
      } else if (userMsg.toLowerCase().includes('fail') || userMsg.toLowerCase().includes('error')) {
        automatedRes = "If a slot hand hits a networking bottleneck, the certified Provably Fair SHA-256 algorithm rolls back or auto-saves game states. Rest assured, your funds are safe!";
      }

      setChatMessages((prev) => [...prev, { sender: 'agent' as const, text: automatedRes }]);
    }, 1000);
  };

  const formatBalance = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const isSportsViewActive = activeTab === 'games' && gamesSubView === 'sports';
  const hasFloatingHeader = !isSportsViewActive && !activePlayGame && !loadingGame && activeTab !== 'wheel' && !showAdminPanel && !isUpiPortalActive;

  useEffect(() => {
    const themeColor = isSportsViewActive ? '#FAFAFA' : '#0b0c0e';
    const metaTag = document.querySelector('meta[name="theme-color"]');
    if (metaTag) {
      metaTag.setAttribute('content', themeColor);
    } else {
      const newMeta = document.createElement('meta');
      newMeta.name = 'theme-color';
      newMeta.content = themeColor;
      document.head.appendChild(newMeta);
    }
  }, [isSportsViewActive]);

  // Immediately push out and collapse mobile browser address bar / search bar on load or scroll
  useEffect(() => {
    const hideAddressBar = () => {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;
      if (!isStandalone) {
        // Apply slight extra height so mobile browsers have scroll potential to trigger address bar collapse
        document.documentElement.style.height = '100.1vh';
        document.documentElement.style.minHeight = '100.1vh';
        document.body.style.height = '100.1vh';
        
        setTimeout(() => {
          window.scrollTo({ top: 1, left: 0, behavior: 'instant' as any });
        }, 120);
      }
    };

    // Trigger on load
    hideAddressBar();

    // Re-trigger on user interaction to ensure collapse
    const handleInteraction = () => {
      hideAddressBar();
      window.removeEventListener('touchstart', handleInteraction);
      window.removeEventListener('click', handleInteraction);
    };

    window.addEventListener('touchstart', handleInteraction, { passive: true });
    window.addEventListener('click', handleInteraction);

    return () => {
      window.removeEventListener('touchstart', handleInteraction);
      window.removeEventListener('click', handleInteraction);
    };
  }, []);

  return (
    <div className={`h-[100dvh] w-full max-w-full overflow-hidden ${isSportsViewActive ? 'bg-[#FAFAFA] text-[#111111]' : 'bg-[#111111] text-white'} flex flex-col items-center select-none transition-colors duration-300`}>
      {/* Container sizing redesigned to be full-screen, removing the old max-w-md mobile frame limit! */}
      <div className={`w-full max-w-full h-full overflow-hidden ${isSportsViewActive ? 'bg-[#FAFAFA]' : 'bg-[#111111]'} flex flex-col relative transition-colors duration-300`}>
        
        {/* Absolute Background Layered Premium System - kept completely black as requested */}
        {!isSportsViewActive && (
          <div className="absolute inset-0 bg-[#111111] pointer-events-none z-0" />
        )}

        {/* 1. STICKY / FIXED VIP HEADER WITH NEW PREMIUM THEME */}
        {hasFloatingHeader && (
          <motion.header
            initial={{ y: 0, opacity: 1 }}
            animate={{
              y: isHeaderVisible ? 0 : (activeTab === 'games' ? -130 : -110),
              opacity: isHeaderVisible ? 1 : 0
            }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className={`fixed top-0 left-0 right-0 z-[9999] ${activeTab === 'games' ? 'h-[105px]' : 'h-[84px]'} bg-[#111111]/90 backdrop-blur-md px-4 flex items-center justify-between select-none border-b border-zinc-800 rounded-none shadow-[0_4px_30px_rgba(0,0,0,0.95)] transition-all duration-300`}
          >
            {/* Left logo and branding with flexible bottom bar */}
            <div className="relative flex items-center gap-3 h-full">
              {/* Flexible bar at the bottom matching the green/gold logo color, extending exactly to the brand name's last point */}
              <div 
                className={`absolute bottom-0 left-[-16px] right-0 h-[1.5px] bg-gradient-to-r ${activeTab === 'bank' ? 'from-[#F5C024]/20 to-[#e0b020]/20' : 'from-[#10B981]/20 to-[#059669]/20'} transform skew-x-12 origin-bottom-left`} 
                style={{
                  boxShadow: activeTab === 'bank' ? '0 0 4px rgba(245, 192, 36, 0.15)' : '0 0 4px rgba(16, 185, 129, 0.15)'
                }}
              >
                {/* Real-time to-and-fro glowing scanner pulse with expansion & contraction illusion */}
                <motion.div 
                  className={`absolute top-1/2 -translate-y-1/2 bg-gradient-to-r ${activeTab === 'bank' ? 'from-transparent via-[#F5C024] via-white via-[#e0b020] to-transparent' : 'from-transparent via-[#10B981] via-white via-[#059669] to-transparent'}`}
                  animate={{
                    left: ['-15%', '85%'],
                    width: ['25%', '55%', '25%'],
                    height: ['2px', '5px', '2px'],
                    opacity: [0.6, 1, 0.6]
                  }}
                  transition={{
                    repeat: Infinity,
                    repeatType: 'reverse',
                    duration: 2.4,
                    ease: 'easeInOut'
                  }}
                  style={{
                    filter: activeTab === 'bank' ? 'blur(0.3px) drop-shadow(0 0 5px rgba(245, 192, 36, 0.95)) drop-shadow(0 0 10px rgba(224, 176, 32, 0.6))' : 'blur(0.3px) drop-shadow(0 0 5px rgba(16, 185, 129, 0.95)) drop-shadow(0 0 10px rgba(5, 150, 105, 0.6))',
                  }}
                />
              </div>
              {activeTab !== 'games' && (
                <button
                  onClick={() => {
                    playClick();
                    if (typeof setIsUpiPortalActive === 'function') {
                      setIsUpiPortalActive(false);
                    }
                    setActiveTab('games');
                    setGamesSubView('lobby');
                  }}
                  className="w-9 h-9 rounded-lg bg-zinc-900/90 border border-zinc-800 flex items-center justify-center text-zinc-300 hover:text-white hover:border-zinc-700 hover:bg-zinc-800/60 active:scale-95 transition-all outline-none cursor-pointer shadow-md shadow-black/40"
                  aria-label="Back to Lobby"
                >
                  <ArrowLeft className="w-4.5 h-4.5" />
                </button>
              )}

              <div className="relative flex items-center gap-3.5 select-none cursor-pointer" onClick={() => { if (isLoggedIn) { setActiveTab('games'); setGamesSubView('lobby'); } }}>
                {/* No ambient glow behind the logo */}
                
                {/* Styled Green/Gold Diamond A Logo for ADANI CASINO */}
                {globalSettings?.logo_url ? (
                  <img
                    src={globalSettings.logo_url}
                    alt="Logo"
                    className="w-[58px] h-[58px] object-contain shrink-0 filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <svg className="w-[58px] h-[58px] shrink-0 filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                    {/* Outer Diamond Border in Gold Gradient */}
                    <path 
                      d="M 50 5 L 95 50 L 50 95 L 5 50 Z" 
                      stroke="url(#adani-logo-gold)" 
                      strokeWidth="6" 
                      strokeLinejoin="round"
                    />
                    {/* Inner Elegant geometric A shape */}
                    <path 
                      d="M 50 20 L 75 75 H 61 L 50 52 L 39 52 L 25 75 H 11 Z" 
                      fill="url(#adani-logo-gold)" 
                    />
                    <path 
                      d="M 50 35 L 56 48 H 44 Z" 
                      fill="#FFFFFF" 
                    />
                    <defs>
                      <linearGradient id="adani-logo-green" x1="5" y1="5" x2="95" y2="95" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#FCD34D" />
                        <stop offset="100%" stopColor="#F5C024" />
                      </linearGradient>
                      <linearGradient id="adani-logo-gold" x1="5" y1="5" x2="95" y2="95" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#FCD34D" />
                        <stop offset="100%" stopColor="#F5C024" />
                      </linearGradient>
                    </defs>
                  </svg>
                )}
                {/* White + Gold branding */}
                <div className="flex flex-col justify-center">
                  <span className="font-sans font-bold italic text-[20px] tracking-wider text-white leading-none">ADANI</span>
                  <span className="font-sans font-black italic text-[12px] tracking-[0.16em] text-[#F5C024] uppercase leading-none mt-1">CASINO</span>
                </div>
              </div>
            </div>

            {/* Right: Wallet/Login/Logout Section */}
            <div className={`flex shrink-0 select-none ${activeTab === 'games' ? 'flex-col gap-3.5 items-end justify-center py-1' : 'items-center gap-2'}`}>
              {isLoggedIn ? (
                (activeTab === 'account' || activeTab === 'refer') ? (
                  null
                ) : activeTab === 'bank' ? (
                  <>
                    {/* Premium Wallet Balance Card (Shifted to the rightmost slot) */}
                    <motion.div
                      layoutId="wallet-balance-card"
                      className="relative flex items-center justify-between bg-gradient-to-b from-[#1a1a1a] to-[#0d0d0d] border border-white/10 border-t-[#F5C024] rounded-lg px-2.5 shadow-[0_4px_12px_rgba(0,0,0,0.5),_inset_0_1px_0_rgba(255,255,255,0.1)] h-[32px] w-[115px] select-none shrink-0 gap-1 overflow-hidden"
                    >
                      {/* Subtle gold linear accent lighting from the side */}
                      <div className="absolute top-0 right-0 w-8 h-full bg-gradient-to-l from-[#F5C024]/10 to-transparent pointer-events-none" />
                      <Wallet className="w-3.5 h-3.5 text-[#F5C024] shrink-0 filter drop-shadow-[0_0_4px_rgba(245,192,36,0.6)]" />
                      <div className="relative flex flex-col items-center justify-center min-w-0 flex-1 leading-none">
                        <span className="text-[7px] font-mono uppercase tracking-widest text-zinc-500 font-black block leading-none mb-0.5 text-center">BALANCE</span>
                        <div className="relative flex items-center justify-center min-w-0 leading-none">
                          {user.isBalanceLoading ? (
                            <div className="flex items-center gap-1">
                              <span className="relative flex h-1.5 w-1.5">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#F5C024]"></span>
                              </span>
                              <span className="font-sans font-bold text-[7px] uppercase tracking-wider text-zinc-400 leading-none">...</span>
                            </div>
                          ) : (
                            <span className="font-sans font-black text-[11px] tracking-wide inline-block text-white leading-none whitespace-nowrap text-center">
                              {formatBalance(user.walletBalance)}
                            </span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  </>
                ) : (
                  <>
                    {/* Premium Wallet Balance Card */}
                    <motion.div
                      layoutId="wallet-balance-card"
                      className="relative flex items-center justify-between bg-gradient-to-b from-[#1a1a1a] to-[#0d0d0d] border border-white/10 border-t-[#F5C024] rounded-lg px-2.5 shadow-[0_4px_12px_rgba(0,0,0,0.5),_inset_0_1px_0_rgba(255,255,255,0.1)] h-[32px] w-[115px] select-none shrink-0 gap-1 overflow-hidden"
                    >
                      {/* Subtle gold linear accent lighting from the side */}
                      <div className="absolute top-0 right-0 w-8 h-full bg-gradient-to-l from-[#F5C024]/10 to-transparent pointer-events-none" />
                      <Wallet className="w-3.5 h-3.5 text-[#F5C024] shrink-0 filter drop-shadow-[0_0_4px_rgba(245,192,36,0.6)]" />
                      <div className="relative flex flex-col items-center justify-center min-w-0 flex-1 leading-none">
                        <span className="text-[7px] font-mono uppercase tracking-widest text-zinc-500 font-black block leading-none mb-0.5 text-center">BALANCE</span>
                        <div className="relative flex items-center justify-center min-w-0 leading-none">
                          {user.isBalanceLoading ? (
                            <div className="flex items-center gap-1">
                              <span className="relative flex h-1.5 w-1.5">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#F5C024]"></span>
                              </span>
                              <span className="font-sans font-bold text-[7px] uppercase tracking-wider text-zinc-400 leading-none">...</span>
                            </div>
                          ) : (
                            <span className="font-sans font-black text-[11px] tracking-wide inline-block text-white leading-none whitespace-nowrap text-center">
                              {formatBalance(user.walletBalance)}
                            </span>
                          )}
                        </div>
                      </div>
                    </motion.div>

                    {/* Theme Deposit Button matching the site logo color */}
                    <motion.button
                      layoutId="deposit-btn"
                      onClick={(e: MouseEvent<HTMLButtonElement>) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const x = e.clientX - rect.left;
                        const y = e.clientY - rect.top;
                        const id = Date.now() + Math.random();
                        
                        setDepositRipples((prev) => [...prev, { id, x, y }]);
                        setTimeout(() => {
                          setDepositRipples((prev) => prev.filter((r) => r.id !== id));
                        }, 500);

                        playClick();
                        setBankPresetTab('deposit');
                        setActiveTab('bank');
                      }}
                      whileTap={{ scale: 0.95 }}
                      className="relative overflow-hidden bg-gradient-to-r from-[#FFE259] to-[#FFA751] hover:from-[#FFF099] hover:to-[#FFB76B] border-[#FFE259]/20 text-zinc-950 text-[10px] font-sans font-black rounded-lg border transition-all duration-300 cursor-pointer flex items-center justify-center shrink-0 h-[32px] w-[115px] deposit-btn-premium"
                      style={
                        ({
                          '--laser-glow': 'rgba(245, 192, 36, 0.5)',
                          '--btn-glow-1': 'rgba(255, 167, 81, 0.15)',
                          '--btn-glow-2': 'rgba(255, 167, 81, 0.4)',
                          '--btn-glow-3': 'rgba(255, 167, 81, 0.55)',
                        } as React.CSSProperties)
                      }
                    >
                      {/* Interactive Ripple Elements */}
                      <AnimatePresence>
                        {depositRipples.map((ripple) => (
                          <motion.span
                            key={ripple.id}
                            initial={{ scale: 0, opacity: 0.6 }}
                            animate={{ scale: 4, opacity: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.4, ease: 'easeOut' }}
                            style={{
                              position: 'absolute',
                              left: ripple.x,
                              top: ripple.y,
                              width: '40px',
                              height: '40px',
                              marginLeft: '-20px',
                              marginTop: '-20px',
                              borderRadius: '9999px',
                              backgroundColor: 'rgba(255, 255, 255, 0.75)',
                              pointerEvents: 'none',
                              zIndex: 5,
                            }}
                          />
                        ))}
                      </AnimatePresence>

                      {/* Laser horizontal line track inside the middle of the button */}
                      <div className="deposit-btn-track">
                        <div className="deposit-btn-laser" />
                      </div>

                      {/* Foreground Text */}
                      <span className="relative z-10 tracking-widest uppercase text-[9px] font-black select-none pointer-events-none">DEPOSIT</span>
                    </motion.button>
                  </>
                )
              ) : !showLoginModal && (
                /* Glowing premium Login button when logged out */
                <motion.button
                  onClick={() => {
                    playClick();
                    setShowLoginModal(true);
                  }}
                  whileTap={{ scale: 0.95 }}
                  className="relative overflow-hidden bg-gradient-to-r from-[#FCD34D] to-[#F5C024] hover:from-[#FFE259] hover:to-[#FFA751] text-zinc-950 text-[10px] font-sans font-black px-5 rounded-lg border border-[#F5C024]/20 shadow-[0_2px_8px_rgba(245,192,36,0.35)] hover:shadow-[0_4px_12px_rgba(245,192,36,0.5)] transition-all duration-300 cursor-pointer flex items-center justify-center shrink-0 h-[32px] w-[115px]"
                >
                  <span className="tracking-widest uppercase text-[9px] font-black">LOGIN</span>
                </motion.button>
              )}
            </div>
          </motion.header>
        )}



          <>

        {/* 2. TAB VIEWS WRAPPER WITH MOTION TRANSITIONS */}
        <main 
          className="flex-1 select-none relative z-10 w-full overflow-hidden flex flex-col min-h-0"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeTab === 'games' ? `games-${gamesSubView}` : activeTab}-${refreshKeys[activeTab === 'games' ? gamesSubView : activeTab] || 0}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onScroll={handleMainScroll}
              className={`w-full flex-1 overflow-y-auto scroll-smooth ${isSportsViewActive ? 'px-0 pt-0 pb-0' : `max-w-6xl mx-auto px-4 ${hasFloatingHeader ? (activeTab === 'games' ? 'pt-[115px]' : 'pt-[110px]') : 'pt-3'} ${activeTab === 'bank' ? 'pb-6' : 'pb-[110px]'}`}`}
            >
              {activeTab === 'games' && (
                gamesSubView === 'sports' ? (
                  <SportsBettingSection
                    user={user}
                    onUpdateUser={handleUpdateUser}
                    onAddTransaction={handleAddTransaction}
                    onOpenAviator={() => handleSelectGame(games[0] || INITIAL_GAMES[0])}
                    onBackToLobby={() => setGamesSubView('lobby')}
                    onNavigateBank={(tab) => {
                      if (!isLoggedIn) {
                        setShowLoginModal(true);
                        return;
                      }
                      setBankPresetTab(tab);
                      setActiveTab('bank');
                    }}
                    bankAccounts={sharedBanks}
                    onUpdateBankAccounts={setSharedBanks}
                    upiAccounts={sharedUpis}
                    onUpdateUpiAccounts={setSharedUpis}
                  />
                ) : (
                  <LobbyTab
                    games={games}
                    selectedCategory={selectedCategory}
                    onSelectCategory={setSelectedCategory}
                    onSelectGame={handleSelectGame}
                    favorites={favorites}
                    onToggleFavorite={handleToggleFavorite}
                    user={user}
                    onUpdateUser={handleUpdateUser}
                    onAddTransaction={handleAddTransaction}
                    onNavigateBank={(tab) => {
                      if (!isLoggedIn) {
                        setShowLoginModal(true);
                        return;
                      }
                      setBankPresetTab(tab);
                      setActiveTab('bank');
                    }}
                    transactions={transactions}
                    onEnterSportsbook={() => setGamesSubView('sports')}
                    globalSettings={globalSettings}
                    heroImages={heroImages}
                    gameIcons={gameIcons}
                    isDatabaseConnected={isDatabaseConnected}
                    onRefresh={handleManualRefresh}
                  />
                )
              )}

              {activeTab === 'bank' && (
                <BankTab
                  user={user}
                  onUpdateUser={handleUpdateUser}
                  transactions={transactions}
                  onAddTransaction={handleAddTransaction}
                  defaultTab={bankPresetTab}
                  onBack={() => {
                    setIsUpiPortalActive(false);
                    setActiveTab('games');
                  }}
                  bankAccounts={sharedBanks}
                  onUpdateBankAccounts={setSharedBanks}
                  upiAccounts={sharedUpis}
                  onUpdateUpiAccounts={setSharedUpis}
                  globalSettings={globalSettings}
                  onTrackingStatusChange={(status) => {
                    setIsUpiPortalActive(status !== 'idle');
                  }}
                />
              )}

              {activeTab === 'wheel' && (
                <LuckyWheelTab
                  user={user}
                  onUpdateUser={handleUpdateUser}
                  onAddTransaction={handleAddTransaction}
                  globalSettings={globalSettings}
                />
              )}

              {activeTab === 'refer' && (
                <ReferralTab
                  user={user}
                  leaderboard={INITIAL_LEADERBOARD}
                  onUpdateUser={handleUpdateUser}
                  onAddTransaction={handleAddTransaction}
                />
              )}

              {activeTab === 'account' && (
                <AccountTab
                  user={user}
                  onUpdateUser={handleUpdateUser}
                  onAddTransaction={handleAddTransaction}
                  onLogout={handleLogout}
                  transactions={transactions}
                  onNavigate={(tab, subTab) => {
                    playClick();
                    setActiveTab(tab);
                    if (subTab) {
                      setBankPresetTab(subTab);
                    }
                  }}
                  bankAccounts={sharedBanks}
                  onUpdateBankAccounts={setSharedBanks}
                  upiAccounts={sharedUpis}
                  onUpdateUpiAccounts={setSharedUpis}
                  onShowAdmin={() => setShowAdminPanel(true)}
                  globalSettings={globalSettings}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>



        {/* 3. PREMIUM MINIMALIST STICKY NAVIGATION FOOTER */}
        {!isSportsViewActive && activeTab !== 'bank' && activeTab !== 'account' && !activePlayGame && (
          <motion.div 
            initial={{ y: 0, opacity: 1 }}
            animate={{ 
              y: isFooterVisible ? 0 : 100, 
              opacity: isFooterVisible ? 1 : 0 
            }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="fixed bottom-0 inset-x-0 mx-auto w-full max-w-[480px] z-40 select-none pb-safe bg-[#111111]/95 backdrop-blur-[24px] border-t border-x border-zinc-800/80 rounded-t-[20px] shadow-[0_-8px_30px_rgba(0,0,0,0.85)]"
          >
            {/* Minimal solid shadow underneath the bar */}
            <div className="absolute -inset-1 bg-black/45 rounded-t-[20px] blur-md pointer-events-none -z-30" />

            {/* Sticky Live Wins Ticker integrated seamlessly */}
            <div className="w-full bg-black/40 border-b border-zinc-900/40 py-1 px-4 flex items-center gap-2 select-none h-6.5 overflow-hidden mb-1.5">
              <div className="flex items-center gap-1 shrink-0">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F5C024] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#F5C024]"></span>
                </span>
                <span className="text-[7.5px] font-sans font-black uppercase tracking-widest text-[#F5C024] whitespace-nowrap">
                  LIVE WINS
                </span>
              </div>
              <div className="relative flex-1 overflow-hidden h-full flex items-center">
                <div className="absolute left-0 top-0 bottom-0 w-4 bg-gradient-to-r from-[#111111] to-transparent pointer-events-none z-10" />
                <div className="absolute right-0 top-0 bottom-0 w-4 bg-gradient-to-l from-[#111111] to-transparent pointer-events-none z-10" />
                <div 
                  className="animate-marquee flex items-center gap-6 text-[8px] font-mono font-medium text-stone-300 uppercase tracking-wide h-full"
                  style={{ animationDuration: '32s' }}
                >
                  {tickerWins.concat(tickerWins).map((item, itemIdx) => (
                    <div key={itemIdx} className="flex items-center gap-1.5 whitespace-nowrap shrink-0">
                      <span className="text-stone-500 font-sans font-bold text-[8px]">{item.user}</span>
                      <span className="text-[#F5C024] font-sans font-black tracking-tight">{formatBalance(item.win)}</span>
                      <span className="text-stone-400 text-[8px]">on</span>
                      <span className="text-white font-sans font-extrabold text-[8px]">{item.game}</span>
                      <span className="px-1 py-0.5 text-[7px] font-sans font-black bg-amber-500/15 text-[#F5C024] border border-[#F5C024]/10 rounded leading-none">
                        {item.multiplier}
                      </span>
                      <span className="text-stone-700 font-bold">•</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <nav className="relative w-full h-[64px] flex items-center justify-between px-2 overflow-visible">
              {/* Dark luxury background overlay */}
              <div className="absolute inset-0 bg-gradient-to-b from-[#111111]/95 to-[#050505]/98 rounded-t-[20px] -z-10" />
              
              {/* Subtle top light reflection highlight */}
              <div className="absolute top-0 inset-x-5 h-[1px] bg-gradient-to-r from-transparent via-[#F5C024]/30 to-transparent pointer-events-none" />
              
              {/* Subtle diagonal reflection shine */}
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-[#F5C024]/3 to-transparent pointer-events-none rounded-t-[20px]" />

              {[
                { id: 'games', label: 'Games', icon: <Gamepad2 className="w-[19px] h-[19px]" /> },
                { id: 'sports', label: 'Sports', icon: <Trophy className="w-[17px] h-[17px]" /> },
                { id: 'wheel', label: 'Wheel', icon: null },
                { id: 'refer', label: 'Refer', icon: <Share2 className="w-[17px] h-[17px]" /> },
                { id: 'account', label: 'Account', icon: <User className="w-[17px] h-[17px]" /> }
              ].map((navItem) => {
                const isTabActive = navItem.id === 'sports'
                  ? (activeTab === 'games' && gamesSubView === 'sports')
                  : (navItem.id === 'games'
                    ? (activeTab === 'games' && gamesSubView === 'lobby')
                    : activeTab === navItem.id);

                if (navItem.id === 'wheel') {
                  const isWheelActive = activeTab === 'wheel';
                  return (
                    <div key="wheel-center" className="relative flex flex-col items-center justify-center w-[60px] select-none shrink-0 h-full">
                      {/* Pulse ring animation container */}
                      <motion.div
                        className="absolute -inset-1 rounded-full pointer-events-none -z-10"
                        animate={isWheelActive ? {
                          scale: [1, 1.05, 1]
                        } : {
                          scale: 1
                        }}
                        transition={{
                          repeat: Infinity,
                          duration: 3.5,
                          ease: 'easeInOut'
                        }}
                      />
                      
                      {/* Interactive circular Wheel button */}
                      <motion.button
                        onClick={() => {
                          playClick();
                          if (!isLoggedIn) {
                            setShowLoginModal(true);
                            return;
                          }
                          setActiveTab('wheel');
                          triggerRefresh('wheel');
                        }}
                        onMouseEnter={() => playHover()}
                        whileTap={{ scale: 0.90, translateY: 0.5 }}
                        className={`w-[36px] h-[36px] rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 relative overflow-hidden shadow-[0_4px_12px_rgba(0,0,0,0.6),_inset_0_1px_1px_rgba(255,255,255,0.15)] border ${
                          isWheelActive 
                            ? 'bg-gradient-to-tr from-[#F5C024] to-[#D4A313] border-[#F5C024]'
                            : 'bg-gradient-to-b from-[#1c1c1c] to-[#0d0d0d] border-[#F5C024]/25 hover:border-[#F5C024]/50'
                        }`}
                      >
                        {/* Premium Lucky Wheel decorative spokes inside background */}
                        <svg className={`absolute inset-0 w-full h-full opacity-35 pointer-events-none animate-spin-slow`} viewBox="0 0 100 100">
                          <circle cx="50" cy="50" r="45" stroke={isWheelActive ? '#ffffff' : '#F5C024'} strokeWidth="1" fill="none" />
                          <line x1="50" y1="5" x2="50" y2="95" stroke={isWheelActive ? '#ffffff' : '#F5C024'} strokeWidth="1" />
                          <line x1="5" y1="50" x2="95" y2="50" stroke={isWheelActive ? '#ffffff' : '#F5C024'} strokeWidth="1" />
                          <line x1="18" y1="18" x2="82" y2="82" stroke={isWheelActive ? '#ffffff' : '#F5C024'} strokeWidth="1" />
                          <line x1="18" y1="82" x2="82" y2="18" stroke={isWheelActive ? '#ffffff' : '#F5C024'} strokeWidth="1" />
                        </svg>
                        
                        {/* Inner polished surface */}
                        <div className={`absolute inset-0.5 rounded-full flex items-center justify-center transition-all duration-300 shadow-[inset_0_0.5px_0.5px_rgba(255,255,255,0.1)] ${
                          isWheelActive 
                            ? 'bg-gradient-to-b from-[#3a0a14] to-[#140206] border border-black/30' 
                            : 'bg-gradient-to-b from-[#1c1c1c] to-[#080808] border border-white/5'
                        }`}>
                          {/* Embossed Compass icon */}
                          <Compass className={`w-4 h-4 transition-all duration-300 drop-shadow-[0_1.5px_3px_rgba(0,0,0,0.85)] ${
                            isWheelActive ? 'text-[#F5C024] scale-110' : 'text-white/60 hover:text-white'
                          }`} />
                        </div>
                        
                        {/* Curved gloss overlay on the glass button */}
                        <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-transparent pointer-events-none rounded-full" />
                      </motion.button>
                      
                      {/* Balanced, highly readable label text */}
                      <span className={`font-sans text-[9.5px] font-semibold tracking-wide transition-colors mt-0.5 ${
                        isWheelActive ? 'text-white font-bold' : 'text-white/65'
                      }`}>
                        Wheel
                      </span>
                    </div>
                  );
                }

                return (
                  <motion.button
                    key={navItem.id}
                    onClick={() => {
                      playClick();
                      if (!isLoggedIn && navItem.id !== 'games' && navItem.id !== 'sports') {
                        setShowLoginModal(true);
                        return;
                      }
                      if (navItem.id === 'sports') {
                        setActiveTab('games');
                        setGamesSubView('sports');
                        triggerRefresh('sports');
                      } else if (navItem.id === 'games') {
                        setActiveTab('games');
                        setGamesSubView('lobby');
                        setSelectedCategory('all');
                        triggerRefresh('lobby');
                      } else {
                        setActiveTab(navItem.id as any);
                        triggerRefresh(navItem.id);
                      }
                    }}
                    whileTap={{ scale: 0.94 }}
                    onMouseEnter={() => playHover()}
                    className="relative flex-1 flex flex-col items-center justify-center gap-1 py-0.5 transition-all duration-300 cursor-pointer h-full"
                  >
                    {/* Premium icon with high contrast active/inactive states */}
                    <div className={`transition-all duration-300 flex items-center justify-center ${
                      isTabActive 
                        ? 'text-[#F5C024] scale-105' 
                        : 'text-white/60 hover:text-white'
                    }`}>
                      {navItem.icon}
                    </div>

                    {/* High readability label text */}
                    <span className={`font-sans text-[9.5px] font-semibold tracking-wide transition-all duration-300 ${
                      isTabActive ? 'text-white font-bold' : 'text-white/65'
                    }`}>
                      {navItem.label}
                    </span>

                    {/* Soft active underline */}
                    <AnimatePresence>
                      {isTabActive && (
                        <motion.span 
                          layoutId="activeTabUnderline"
                          initial={{ opacity: 0, width: 0 }}
                          animate={{ opacity: 1, width: 18 }}
                          exit={{ opacity: 0, width: 0 }}
                          transition={{ duration: 0.25, ease: 'easeOut' }}
                          className="absolute bottom-0.5 h-[2px] rounded-full bg-[#F5C024]"
                        />
                      )}
                    </AnimatePresence>
                  </motion.button>
                );
              })}
            </nav>
          </motion.div>
        )}

        {/* --- DYNAMIC MODALS --- */}

        {/* AA. Premium High Stakes 3D Loading Overlay */}
        <AnimatePresence>
          {loadingGame && (() => {
            const matchedGame = games.find(g => g.id === loadingGame.id);
            const coverData = getGameCoverData(loadingGame.id, loadingGame.name, matchedGame?.image);
            
            // Dynamic message based on progress
            const getLoadingStatusMessage = (progress: number) => {
              if (progress < 15) return "Initializing...";
              if (progress < 30) return "Loading Assets...";
              if (progress < 45) return "Connecting Secure Server...";
              if (progress < 60) return "Synchronizing Data...";
              if (progress < 75) return "Verifying Account...";
              if (progress < 90) return "Preparing Game...";
              return "Launching...";
            };

            return (
              <div className="fixed inset-0 z-50 bg-[#0c0d10] flex flex-col items-center justify-center overflow-y-auto select-none font-sans text-white p-4">
                
                {/* 1. Cyberpunk grid background pattern */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:16px_16px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-60 pointer-events-none z-0" />

                {/* Ambient backdrop glowing spots - changed blue to emerald green */}
                <div className="absolute top-[10%] left-[5%] w-72 h-72 rounded-full bg-[#10B981]/5 blur-[120px] pointer-events-none" />
                <div className="absolute bottom-[10%] right-[5%] w-72 h-72 rounded-full bg-[#10B981]/5 blur-[120px] pointer-events-none" />

                {/* Outer container */}
                <div className="relative flex flex-col items-center max-w-sm w-full space-y-5 text-center font-sans z-10">
                  
                  {/* GAME COVER ARTWORK (16:9.5 aspect ratio with brackets, static layout, no shadow) */}
                  <div 
                    className="relative w-full aspect-[16/9.5] rounded-3xl overflow-hidden border border-[#10B981]/20 bg-[#111317] group transform-gpu"
                  >
                    <img 
                      src={coverData.image || undefined} 
                      alt={loadingGame.name} 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover filter brightness-95"
                    />

                    {/* Ambient Target HUD Overlay over image */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                      <div className="w-40 h-40 rounded-full border border-[#10B981]/5 flex items-center justify-center">
                        <div className="w-24 h-24 rounded-full border border-dashed border-[#10B981]/10 flex items-center justify-center">
                          <div className="w-12 h-12 rounded-full border border-[#10B981]/15" />
                        </div>
                      </div>
                    </div>

                    {/* Static high-contrast scanline line */}
                    <div
                      className="absolute inset-x-0 top-1/2 h-[1px] bg-gradient-to-r from-transparent via-[#10B981]/25 to-transparent"
                    />

                    {/* Soft dark vignette gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0c0d10] via-transparent to-black/35 pointer-events-none" />

                    {/* Cyberpunk corner bracket neon accents */}
                    <div className="absolute top-3 left-3 w-3 h-3 border-t-2 border-l-2 border-[#10B981]/70" />
                    <div className="absolute top-3 right-3 w-3 h-3 border-t-2 border-r-2 border-[#10B981]/70" />
                    <div className="absolute bottom-3 left-3 w-3 h-3 border-b-2 border-l-2 border-[#10B981]/70" />
                    <div className="absolute bottom-3 right-3 w-3 h-3 border-b-2 border-r-2 border-[#10B981]/70" />
                  </div>

                  {/* GAME TITLE & SUBTITLE */}
                  <div className="flex flex-col items-center text-center space-y-1">
                    <h2 className="font-sans font-black text-[28px] tracking-[0.12em] text-white uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)] leading-none">
                      {coverData.title}
                    </h2>
                    <div className="h-[1px] w-16 bg-gradient-to-r from-transparent via-[#10B981]/50 to-transparent" />
                    <p className="text-[10px] text-[#10B981] font-mono tracking-[0.25em] uppercase font-black">
                      {coverData.subtitle}
                    </p>
                  </div>

                  {/* STATUS CARD (Divided into 3 columns, glowing glass backdrop) */}
                  <div className="w-full rounded-[20px] bg-[#0A122C]/40 backdrop-blur-md border border-white/5 py-3 px-3 flex items-center justify-between shadow-[0_8px_32px_rgba(0,0,0,0.35)] divide-x divide-white/10 text-center">
                    {/* Column 1: Secure */}
                    <div className="flex-1 flex flex-col items-center gap-1.5">
                      <div className="w-7 h-7 rounded-full bg-[#0E203E]/80 border border-[#10B981]/20 flex items-center justify-center text-[#10B981] shadow-[0_0_10px_rgba(255,51,51,0.15)]">
                        <Shield className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-[9px] font-black uppercase tracking-wider text-[#10B981]">SECURE</span>
                      <span className="text-[8px] text-white/50 font-mono uppercase tracking-tight">ENCRYPTION</span>
                    </div>

                    {/* Column 2: Server */}
                    <div className="flex-1 flex flex-col items-center gap-1.5 pl-1">
                      <div className="w-7 h-7 rounded-full bg-[#0E203E]/80 border border-[#10B981]/20 flex items-center justify-center text-[#10B981] shadow-[0_0_10px_rgba(255,51,51,0.15)]">
                        <Globe className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-[9px] font-black uppercase tracking-wider text-[#10B981]">SERVER</span>
                      <span className="text-[8px] text-white/50 font-mono uppercase tracking-tight">GLOBAL</span>
                    </div>

                    {/* Column 3: Ping */}
                    <div className="flex-1 flex flex-col items-center gap-1.5 pl-1">
                      <div className="w-7 h-7 rounded-full bg-[#0E203E]/80 border border-[#10B981]/20 flex items-center justify-center text-[#10B981] shadow-[0_0_10px_rgba(255,51,51,0.15)]">
                        <Zap className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-[9px] font-black uppercase tracking-wider text-[#10B981]">PING</span>
                      <span className="text-[8px] text-white/50 font-mono uppercase tracking-tight">{livePing}MS</span>
                    </div>
                  </div>

                  {/* LOADING INDICATOR (Circular ring flanked by HUD arrows) */}
                  <div className="flex items-center justify-between w-full gap-3 px-1">
                    {/* Left HUD side */}
                    <div className="flex-1 flex flex-col items-center text-center space-y-1">
                      <div className="flex items-center gap-0.5 text-[#10B981] opacity-75 text-[8px] tracking-widest font-black">
                        <span>≫</span><span>≫</span><span>≫</span><span>≫</span><span>≫</span>
                      </div>
                      <span className="text-[8px] text-[#10B981] font-black uppercase tracking-wider">PREPARING</span>
                      <span className="text-[7px] text-white/40 font-mono uppercase tracking-widest">GAME ENGINE</span>
                    </div>

                    {/* Circular ring with rotating rings */}
                    <div className="relative flex items-center justify-center w-[100px] h-[100px] shrink-0">
                      {/* Bold black loader with no arrow inside a pristine white circular container */}
                      <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center shadow-[0_4px_24px_rgba(255,255,255,0.25)] relative">
                        <div className="absolute inset-1.5 rounded-full border-[5px] border-zinc-200 border-t-black animate-spin" />
                        <div className="flex flex-col items-center justify-center z-10">
                          <span className="font-sans font-black text-base text-black tracking-tighter leading-none">
                            {loadingProgress}%
                          </span>
                          <span className="text-[6.5px] text-zinc-500 font-mono tracking-wider uppercase font-black mt-0.5">
                            LOADING
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right HUD side */}
                    <div className="flex-1 flex flex-col items-center text-center space-y-1">
                      <div className="flex items-center gap-0.5 text-[#10B981] opacity-75 text-[8px] tracking-widest font-black">
                        <span>≪</span><span>≪</span><span>≪</span><span>≪</span><span>≪</span>
                      </div>
                      <span className="text-[8px] text-[#10B981] font-black uppercase tracking-wider">ESTIMATED TIME</span>
                      <span className="text-[7px] text-white/40 font-mono uppercase tracking-widest">3 - 5 SEC</span>
                    </div>
                  </div>

                  {/* DYNAMIC PROGRESS BLOCK STATUS MESSAGE */}
                  <div className="w-full space-y-3.5">
                    <div className="h-4 flex items-center justify-center overflow-hidden">
                      <AnimatePresence mode="wait">
                        <motion.p 
                          key={getLoadingStatusMessage(loadingProgress)}
                          initial={{ opacity: 0, y: 5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -5 }}
                          className="text-[10px] text-neutral-300 tracking-widest uppercase font-black font-mono text-center text-[#10B981]/90"
                        >
                          {getLoadingStatusMessage(loadingProgress)}
                        </motion.p>
                      </AnimatePresence>
                    </div>

                    {/* Segmented green micro indicator progress block array */}
                    <div className="w-full flex items-center justify-between gap-1 px-1">
                      {[...Array(16)].map((_, index) => {
                        const isFilled = loadingProgress >= ((index + 1) / 16) * 100;
                        return (
                          <div
                            key={index}
                            className={`h-1.5 flex-1 rounded-sm transition-all duration-300 ${
                              isFilled 
                                ? 'bg-gradient-to-r from-[#10B981] to-[#064e3b] shadow-[0_0_6px_#10B981]' 
                                : 'bg-[#0E1E45]/60 border border-white/5'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>

                  {/* BOTTOM STATUS PANEL */}
                  <div className="w-full rounded-xl bg-[#0A122C]/30 border border-white/5 p-3 flex items-center justify-between gap-3 shadow-[inset_0_1px_1px_rgba(255,255,255,0.03)] backdrop-blur-sm">
                    <div className="flex items-center gap-2.5 text-left">
                      <div className="relative flex items-center justify-center w-8 h-8 rounded-lg bg-[#0E203E] border border-white/10 text-[#10B981]">
                        <Shield className="w-4 h-4" />
                        <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#10B981]"></span>
                        </span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] text-white font-sans font-black tracking-wider uppercase leading-none">
                          CONNECTING SECURE SERVER
                        </span>
                        <span className="text-[7.5px] text-white/50 font-mono uppercase mt-1">
                          Please wait while we set things up...
                        </span>
                      </div>
                    </div>

                    {/* Animated Waveform widget */}
                    <div className="flex items-center gap-[2px] h-5 px-1 shrink-0">
                      {[...Array(8)].map((_, i) => (
                        <motion.div
                          key={i}
                          className="w-[1.5px] bg-[#10B981] rounded-full"
                          animate={{
                            height: [5, Math.random() * 12 + 4, 5]
                          }}
                          transition={{
                            repeat: Infinity,
                            duration: 0.5 + i * 0.08,
                            ease: 'easeInOut'
                          }}
                        />
                      ))}
                    </div>
                  </div>

                </div>

              </div>
            );
          })()}
        </AnimatePresence>

        {/* A. Playable Game-Simulation Overlay */}
        <AnimatePresence>
          {activePlayGame && (
            <GameSimulation
              game={activePlayGame}
              user={user}
              onUpdateUser={handleUpdateUser}
              onAddTransaction={handleAddTransaction}
              onClose={() => setShowGameExitConfirm(true)}
              globalSettings={globalSettings}
              isDatabaseConnected={isDatabaseConnected}
            />
          )}
        </AnimatePresence>

        {/* Game Exit Confirmation Dialog Modal */}
        <AnimatePresence>
          {showGameExitConfirm && (
            <div className="fixed inset-0 z-[100000] flex items-center justify-center bg-black/95 backdrop-blur-sm p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="w-full max-w-xs bg-zinc-950 border border-zinc-800 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.8)] overflow-hidden p-6 text-center space-y-6"
              >
                <div className="space-y-2">
                  <h3 className="font-sans font-extrabold text-base text-white tracking-tight">
                    Are you sure you want to exit?
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Your current game progress will be closed.
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      playClick();
                      setShowGameExitConfirm(false);
                    }}
                    className="flex-1 py-2.5 text-center text-xs font-sans font-black uppercase tracking-wider rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 transform active:scale-95 transition-all cursor-pointer"
                  >
                    No
                  </button>
                  <button
                    onClick={() => {
                      playClick();
                      setShowGameExitConfirm(false);
                      setActivePlayGame(null);
                    }}
                    className="flex-1 py-2.5 text-center text-xs font-sans font-black uppercase tracking-wider rounded-lg bg-red-600 hover:bg-red-500 text-white shadow-[0_3px_12px_rgba(220,38,38,0.2)] transform active:scale-95 transition-all cursor-pointer"
                  >
                    Yes
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* B. Secure VIP Support Modal */}
        <AnimatePresence>
          {showSupport && (
            <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-md p-4">
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                className="w-full max-w-sm bg-[#133c26] rounded-2xl border border-[#10B981]/25 shadow-2xl overflow-hidden flex flex-col h-[400px]"
              >
                <div className="bg-[#16402d] p-4 flex items-center justify-between border-b border-[#10B981]/15">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#10B981] animate-pulse" />
                    <span className="text-xs font-bold uppercase tracking-wider text-[#10B981] font-orbitron">
                      Adani Casino Concierge (24/7)
                    </span>
                  </div>
                  <button 
                    onClick={() => setShowSupport(false)}
                    className="text-white/60 hover:text-white font-bold text-xs"
                  >
                    Close
                  </button>
                </div>

                <div className="flex-1 p-4 overflow-y-auto space-y-3 font-sans text-xs flex flex-col justify-end no-scrollbar">
                  {chatMessages.map((msg, index) => (
                    <div 
                      key={index} 
                      className={`max-w-[80%] p-2.5 rounded-xl text-left leading-normal ${
                        msg.sender === 'user' 
                          ? 'ml-auto bg-[#10B981]/10 text-white border border-[#10B981]/25' 
                          : 'mr-auto bg-black/45 text-white/80'
                      }`}
                    >
                      {msg.text}
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendChat} className="p-3 bg-black/30 border-t border-white/5 flex gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Type your support ticket..."
                    className="flex-grow bg-[#16402d] text-sm text-white rounded-lg px-3 py-2 border border-white/10 focus:outline-none focus:border-[#10B981]"
                  />
                  <button type="submit" className="p-2 px-4 bg-gradient-to-r from-[#10B981] to-[#064e3b] text-white font-bold rounded-lg text-xs hover:brightness-110">
                    Send
                  </button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Admin Dashboard Overlay */}
        <AnimatePresence>
          {showAdminPanel && (
            <AdminPanel
              onClose={() => setShowAdminPanel(false)}
              currentUser={user}
              games={games}
              onRefreshData={() => {
                apiFetch('/api/db')
                  .then(r => r.json())
                  .then(data => {
                    if (data.status === 'ok' && data.db) {
                      setIsDatabaseConnected(data.isPgActive || data.isSupabaseActive || false);
                      if (data.db.global_settings) {
                        setGlobalSettings(data.db.global_settings);
                      }
                      if (data.db.hero_images) {
                        setHeroImages(data.db.hero_images);
                      }
                      if (data.db.game_icons) {
                        setGameIcons(data.db.game_icons);
                      }
                      if (data.db.games) {
                        processAndSetGames(data.db.games);
                      }
                    }
                  })
                  .catch(err => console.warn("Failed sync from admin trigger:", err));
              }}
              globalSettings={globalSettings}
            />
          )}
        </AnimatePresence>

        {/* C. Quick Notification Toast */}

        {/* E. Login Modal Overlay */}
        <AnimatePresence>
          {showLoginModal && (
            <div className="fixed inset-0 z-[10000] overflow-y-auto bg-black/90 backdrop-blur-sm">
              <div className="relative min-h-screen w-full flex items-center justify-center p-4">
                <LoginGate 
                  onLogin={handleLogin} 
                  globalSettings={globalSettings} 
                  onClose={() => {
                    playClick();
                    setShowLoginModal(false);
                  }}
                />
              </div>
            </div>
          )}
        </AnimatePresence>

          </>

      </div>
    </div>
  );
}
