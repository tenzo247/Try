import React, { useState, useEffect, ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Game, UserProfile, Transaction } from '../types';
import rouletteImg from '../assets/images/roulette_wheel_3d_1782631951387.jpg';
import aviatorImg from '../assets/images/aviator_premium_cover_1782212437610.jpg';
import jhandiImg from '../assets/images/jhandi_roller.jpg';
import { Play, Heart, Flame, ShieldCheck, HelpCircle, Trophy, Users, Zap, ExternalLink, Activity, Lock, ArrowDownCircle, ArrowUpCircle, Wallet, Check, Clock, TrendingUp, Sparkles, Gift, Camera, Headphones, ChevronLeft, ChevronRight, Coins, Search, X, RotateCw, Dices } from 'lucide-react';
import { playClick, playHover, playWin } from '../utils/audio';

interface LobbyTabProps {
  games: Game[];
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  onSelectGame: (game: Game) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  user: UserProfile;
  onNavigateBank?: (tab: 'deposit' | 'withdraw') => void;
  transactions?: Transaction[];
  onEnterSportsbook?: () => void;
  onUpdateUser?: (updated: UserProfile) => void;
  onAddTransaction?: (tx: Transaction) => void;
  globalSettings?: any;
  heroImages?: any[];
  gameIcons?: any[];
  isDatabaseConnected?: boolean;
  onRefresh?: () => Promise<void>;
}

export default function LobbyTab({
  games,
  selectedCategory,
  onSelectCategory,
  onSelectGame,
  favorites,
  onToggleFavorite,
  user,
  onNavigateBank,
  transactions,
  onEnterSportsbook,
  onUpdateUser,
  onAddTransaction,
  globalSettings,
  heroImages = [],
  gameIcons = [],
  isDatabaseConnected = false,
  onRefresh
}: LobbyTabProps) {
  // Filter active hero images and sort by display_order
  const activeHeroes = (heroImages || [])
    .filter((img: any) => img.active)
    .sort((a: any, b: any) => (a.display_order ?? 0) - (b.display_order ?? 0));

  const [currentHeroIdx, setCurrentHeroIdx] = useState(0);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

  const defaultSlides = [
    {
      id: 'welcome',
      badge: 'PROMOTION',
      badgeColor: 'bg-amber-500/10 border-amber-500/20 text-amber-500',
      title: '200% WELCOME BONUS',
      subtitle: 'CLAIM YOUR EXTRA CASH BOOST ON FIRST DEPOSIT',
      highlight: 'UP TO ₹50,000 BONUS PLAYABLE ON ALL GAMES',
      ctaText: 'DEPOSIT NOW',
      ctaAction: () => onNavigateBank?.('deposit'),
      gradient: 'from-[#1a1300] via-[#080500] to-black',
      accentColor: 'text-[#F7C900]',
      buttonColor: 'bg-gradient-to-r from-[#FFE57F] via-[#FFD54F] to-[#FFC107] text-black shadow-[0_4px_14px_rgba(255,193,7,0.35)] hover:from-[#FFE082] hover:to-[#FFB300]',
      imageUrl: '',
      bgGraphic: (
        <div className="absolute right-0 bottom-0 top-0 w-[45%] bg-gradient-to-l from-[#FFD54F]/10 to-transparent flex items-center justify-center pointer-events-none overflow-hidden">
          <div className="w-[150%] h-[150%] bg-[#FFD54F]/5 rounded-full blur-[80px] animate-pulse" />
          <Coins className="w-40 h-40 text-[#FFD54F]/10 rotate-12 stroke-[1] shrink-0 translate-x-12" />
        </div>
      )
    },
    {
      id: 'aviator',
      badge: 'HOT GAME',
      badgeColor: 'bg-amber-500/10 border-amber-500/20 text-amber-500',
      title: 'CHASE THE MULTIPLIER',
      subtitle: 'AVIATOR JET TAKE-OFF IS LIVE NOW',
      highlight: 'FLY HIGH AND CASH OUT BEFORE THE CRASH TO WIN 100x+',
      ctaText: 'PLAY AVIATOR',
      ctaAction: () => {
        const aviatorGame = games.find(g => g.id === 'aviator') || games[0];
        if (aviatorGame) onSelectGame(aviatorGame);
      },
      gradient: 'from-[#1a0004] via-[#050001] to-black',
      accentColor: 'text-[#F5C024]',
      buttonColor: 'bg-gradient-to-r from-[#FCD34D] to-[#F5C024] text-black font-black shadow-[0_4px_14px_rgba(245,192,36,0.35)] hover:from-[#ffe259] hover:to-[#ffa751]',
      imageUrl: '',
      bgGraphic: (
        <div className="absolute right-0 bottom-0 top-0 w-[45%] bg-gradient-to-l from-[#F5C024]/10 to-transparent flex items-center justify-center pointer-events-none overflow-hidden">
          <div className="w-[150%] h-[150%] bg-[#F5C024]/5 rounded-full blur-[80px]" />
          <span className="text-[120px] text-[#F5C024]/10 select-none transform rotate-12 shrink-0 translate-x-8 italic font-black font-sans leading-none">✈</span>
        </div>
      )
    },
    {
      id: 'sports',
      badge: 'SPORTSBOOK',
      badgeColor: 'bg-amber-500/10 border-amber-500/20 text-amber-500',
      title: 'PREMIUM SPORTS BETTING',
      subtitle: 'BEST ODDS ON CRICKET, SOCCER & TENNIS',
      highlight: 'PLACE FLASH BETS AND INSTANT PREDICTIONS LIVE',
      ctaText: 'BET ON SPORTS',
      ctaAction: () => onEnterSportsbook?.(),
      gradient: 'from-[#1a1500] via-[#050400] to-black',
      accentColor: 'text-[#F5C024]',
      buttonColor: 'bg-gradient-to-r from-[#FCD34D] to-[#F5C024] text-black font-black shadow-[0_4px_14px_rgba(245,192,36,0.35)] hover:from-[#ffe259] hover:to-[#ffa751]',
      imageUrl: '',
      bgGraphic: (
        <div className="absolute right-0 bottom-0 top-0 w-[45%] bg-gradient-to-l from-[#F5C024]/10 to-transparent flex items-center justify-center pointer-events-none overflow-hidden">
          <div className="w-[150%] h-[150%] bg-[#F5C024]/5 rounded-full blur-[80px]" />
          <TrendingUp className="w-36 h-36 text-[#F5C024]/10 -rotate-12 stroke-[1] shrink-0 translate-x-12" />
        </div>
      )
    }
  ];

  const slidesToUse = activeHeroes.length > 0
    ? activeHeroes.map((hero: any, index: number) => ({
        id: hero.id || `custom-${index}`,
        badge: hero.badge_text || 'PROMOTION',
        badgeColor: 'bg-[#F5C024]/10 border-[#F5C024]/20 text-[#F5C024]',
        title: hero.heading || globalSettings?.hero_heading || 'PREMIUM PROMOTION',
        subtitle: hero.subheading || globalSettings?.hero_subheading || 'JOIN THE ACTION TODAY',
        highlight: hero.highlight_text || '',
        ctaText: hero.cta_type === 'deposit' ? 'DEPOSIT NOW' : 'PLAY NOW',
        ctaAction: () => {
          const ctaType = hero.cta_type || 'deposit';
          if (ctaType === 'deposit') {
            onNavigateBank?.('deposit');
          } else {
            let targetId = 'aviator';
            if (ctaType === 'chicken') targetId = 'crossfire-chicken';
            if (ctaType === 'wheel') targetId = 'neon-wheel';
            const targetGame = games.find(g => g.id === targetId) || games[0];
            if (targetGame) onSelectGame(targetGame);
          }
        },
        imageUrl: hero.image_url,
        gradient: 'from-[#111] via-black to-[#111]',
        accentColor: 'text-[#F5C024]',
        buttonColor: 'bg-gradient-to-r from-[#FCD34D] to-[#F5C024] text-black font-black shadow-[0_4px_14px_rgba(245,192,36,0.35)]',
        bgGraphic: null
      }))
    : (globalSettings?.hero_poster_url && globalSettings.hero_poster_url !== '""' && globalSettings.hero_poster_url.trim() !== ''
        ? [{
            id: 'poster-hero',
            badge: 'PROMOTION',
            badgeColor: 'bg-[#F5C024]/10 border-[#F5C024]/20 text-[#F5C024]',
            title: globalSettings.hero_heading || 'PREMIUM PROMOTION',
            subtitle: globalSettings.hero_subheading || 'JOIN THE ACTION TODAY',
            highlight: '',
            ctaText: globalSettings.hero_cta_type === 'deposit' ? 'DEPOSIT NOW' : 'PLAY NOW',
            ctaAction: () => {
              const ctaType = globalSettings.hero_cta_type || 'deposit';
              if (ctaType === 'deposit') {
                onNavigateBank?.('deposit');
              } else {
                let targetId = 'aviator';
                const targetGame = games.find(g => g.id === targetId) || games[0];
                if (targetGame) onSelectGame(targetGame);
              }
            },
            imageUrl: globalSettings.hero_poster_url,
            gradient: 'from-[#111] via-black to-[#111]',
            accentColor: 'text-[#F5C024]',
            buttonColor: 'bg-gradient-to-r from-[#FCD34D] to-[#F5C024] text-black font-black shadow-[0_4px_14px_rgba(245,192,36,0.35)]',
            bgGraphic: null
          }]
        : []
      );

  const hasHeroContent = slidesToUse.length > 0;

  useEffect(() => {
    if (slidesToUse.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentHeroIdx((prev) => (prev + 1) % slidesToUse.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [slidesToUse.length]);

  const activeSlide = slidesToUse.length > 0 ? slidesToUse[currentHeroIdx % slidesToUse.length] : null;
  const heroImage = activeSlide?.imageUrl || '';

  const handleHeroClick = () => {
    playClick();
    if (activeSlide?.ctaAction) {
      activeSlide.ctaAction();
    }
  };

  // Log successful fetches or loads of images to satisfy Requirement 12
  useEffect(() => {
    if (heroImage && !heroImage.includes("asset_hero")) {
      console.log(`[Lobby Fetch Success] Rendering Custom Hero Banner image URL: ${heroImage}`);
    }
  }, [heroImage]);

  useEffect(() => {
    if (games.length > 0) {
      games.forEach((game) => {
        const matchedIcon = (gameIcons || []).find(
          (icon: any) => icon.active && (
            icon.game_name?.toLowerCase() === game.name?.toLowerCase() ||
            icon.id?.toLowerCase() === game.id?.toLowerCase() ||
            icon.game_name?.toLowerCase() === game.id?.toLowerCase()
          )
        );
        const url = matchedIcon ? matchedIcon.icon_url : (game.image || '');
        if (url) {
          console.log(`[Lobby Fetch Success] Registered Game Card URL for "${game.name}": ${url}`);
        }
      });
    }
  }, [games, gameIcons]);

  // Reset error flag for a game if its image URL changes
  const prevUrlsRef = React.useRef<Record<string, string>>({});
  React.useEffect(() => {
    let hasChanged = false;
    const currentUrls: Record<string, string> = {};
    games.forEach(g => {
      currentUrls[g.id] = g.image || '';
      if (prevUrlsRef.current[g.id] !== (g.image || '')) {
        hasChanged = true;
      }
    });
    if (hasChanged) {
      setImageErrors({});
      prevUrlsRef.current = currentUrls;
    }
  }, [games]);

  // Find last deposit and last withdrawal
  const lastDeposit = transactions?.find(tx => tx.type === 'deposit' && tx.status === 'SUCCESS')?.amount ?? 50000;
  const lastWithdrawalTx = transactions?.find(tx => tx.type === 'withdraw');
  const lastWithdrawal = lastWithdrawalTx?.amount ?? 12000;

  // Selected top featured games for the interactive slider
  const slideGames = games.filter(g => ['aviator'].includes(g.id));
  const [currentSlide, setCurrentSlide] = useState(0);

  // States for dynamic switcher buttons
  const [lobbySubView, setLobbySubView] = useState<'all_games' | 'sports_betting'>('all_games');
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [activeSelectMatch, setActiveSelectMatch] = useState<any | null>(null);

  useEffect(() => {
    if (isSearchFocused) {
      document.body.classList.add('search-active');
    } else {
      document.body.classList.remove('search-active');
    }
    return () => {
      document.body.classList.remove('search-active');
    };
  }, [isSearchFocused]);
  const [selectedOddType, setSelectedOddType] = useState<'team1' | 'draw' | 'team2' | null>(null);
  const [lobbyBetStake, setLobbyBetStake] = useState<string>('1000');
  const [lobbyBetPlacedMessage, setLobbyBetPlacedMessage] = useState<string | null>(null);

  // Pull-to-refresh state variables
  const [startY, setStartY] = useState<number | null>(null);
  const [pullOffset, setPullOffset] = useState<number>(0);
  const [isRefreshingState, setIsRefreshingState] = useState<boolean>(false);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const scrollContainer = e.currentTarget.closest('.overflow-y-auto');
    const scrollTop = scrollContainer ? scrollContainer.scrollTop : 0;
    
    if (scrollTop <= 2 && !isRefreshingState) {
      setStartY(e.touches[0].clientY);
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (startY === null || isRefreshingState) return;

    const currentY = e.touches[0].clientY;
    const diffY = currentY - startY;

    if (diffY > 0) {
      const scrollContainer = e.currentTarget.closest('.overflow-y-auto');
      const scrollTop = scrollContainer ? scrollContainer.scrollTop : 0;
      if (scrollTop <= 2) {
        const maxPull = 80;
        const resistanceFactor = 0.4;
        const calculatedOffset = Math.min(diffY * resistanceFactor, maxPull);
        setPullOffset(calculatedOffset);

        if (e.cancelable) {
          e.preventDefault();
        }
      }
    } else {
      setPullOffset(0);
      setStartY(null);
    }
  };

  const handleTouchEnd = async () => {
    if (startY === null) return;
    setStartY(null);

    if (pullOffset >= 50) {
      setIsRefreshingState(true);
      setPullOffset(50);

      if (onRefresh) {
        try {
          await onRefresh();
        } catch (error) {
          console.warn(error);
        }
      } else {
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }

      setIsRefreshingState(false);
      setPullOffset(0);
    } else {
      setPullOffset(0);
    }
  };

  // Animating/increasing Jackpot Counter following video level (1,081,585 starting)
  const [jackpot, setJackpot] = useState<number>(1082255);
  const [liveTicker, setLiveTicker] = useState<{ name: string; game: string; prize: number } | null>(null);

  // Live winners dictionary to rotate ticker
  const tickers = [
    { name: 'Rudra_KingPin', game: 'Aviator', prize: 125000 },
    { name: 'Ananya_Boss', game: 'Lightning Roulette', prize: 50000 },
    { name: 'VIP_Gamer77', game: 'Crossfire Chicken', prize: 84000 },
    { name: 'Jhandi_Don', game: 'Jhandi Munda', prize: 200000 },
    { name: 'Aman_ProPlayer', game: 'Mines Outpost', prize: 154000 }
  ];

  useEffect(() => {
    // Steadily tick the Mega Jackpot up just like the video simulation rate
    const interval = setInterval(() => {
      setJackpot((v) => v + Math.floor(Math.random() * 24) + 6);
    }, 4500);

    // Dynamic live ticker changing smoothly
    let idx = 0;
    setLiveTicker(tickers[0]);
    const tickerInterval = setInterval(() => {
      idx = (idx + 1) % tickers.length;
      setLiveTicker(tickers[idx]);
    }, 5000);

    // Automatic slide rotation every 4.5 seconds
    const slideInterval = setInterval(() => {
      if (slideGames.length > 0) {
        setCurrentSlide((prev) => (prev + 1) % slideGames.length);
      }
    }, 4500);

    return () => {
      clearInterval(interval);
      clearInterval(tickerInterval);
      clearInterval(slideInterval);
    };
  }, [slideGames.length]);

  // Split games into casino and dice
  const getCategorizedGames = () => {
    let baseGames = games.filter((g) => g);

    if (selectedCategory === 'favorites') {
      baseGames = baseGames.filter(g => g && favorites.includes(g.id));
    }
    
    // Apply search term if active
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();
      baseGames = baseGames.filter(g => 
        (g.name || '').toLowerCase().includes(term) || 
        (g.category || '').toLowerCase().includes(term) ||
        (g.id || '').toLowerCase().includes(term)
      );
    }

    const casino = baseGames.filter(g => g.category !== 'dice');
    const dice = baseGames.filter(g => g.category === 'dice');

    return { casino, dice };
  };

  const { casino: casinoGames, dice: diceGames } = getCategorizedGames();
  const filteredGames = [...casinoGames, ...diceGames];

  const renderGameCard = (game: Game, idx: number) => {
    // Get premium badge mappings
    const getGameBadge = (id: string, name: string) => {
      const lowerId = (id || '').toLowerCase();
      const lowerName = (name || '').toLowerCase();
      if (lowerId.includes('aviator') || lowerName.includes('aviator')) {
        return { icon: '✈', text: 'Aviator', color: 'text-emerald-500' };
      }
      if (lowerId.includes('patti') || lowerName.includes('patti')) {
        return { icon: '♠', text: 'Teen Patti', color: 'text-amber-500' };
      }
      if (lowerId.includes('mine') || lowerName.includes('mine')) {
        return { icon: '💎', text: 'Mines', color: 'text-cyan-400' };
      }
      if (lowerId.includes('slot') || lowerName.includes('slot') || lowerId.includes('starburst') || lowerId.includes('book')) {
        return { icon: '🎰', text: 'Slots', color: 'text-fuchsia-400' };
      }
      if (lowerId.includes('roulette') || lowerName.includes('roulette')) {
        return { icon: '🎲', text: 'Roulette', color: 'text-emerald-400' };
      }
      if (lowerId.includes('wingo') || lowerName.includes('wingo')) {
        return { icon: '🚀', text: 'Wingo', color: 'text-blue-400' };
      }
      if (lowerId.includes('rose') || lowerName.includes('rose')) {
        return { icon: '🌹', text: 'Rose', color: 'text-rose-500' };
      }
      if (lowerId.includes('rocket') || lowerId.includes('balloon')) {
        return { icon: '🚀', text: 'Crash', color: 'text-amber-400' };
      }
      if (lowerId.includes('blackjack')) {
        return { icon: '🃏', text: 'Blackjack', color: 'text-sky-400' };
      }
      if (lowerId.includes('lotto') || lowerId.includes('lottery')) {
        return { icon: '🎟️', text: 'Lottery', color: 'text-orange-400' };
      }
      if (lowerId.includes('fish') || lowerId.includes('hunter')) {
        return { icon: '🐟', text: 'Fishing', color: 'text-cyan-400' };
      }
      if (lowerId.includes('poker') || lowerId.includes('texas')) {
        return { icon: '♣', text: 'Poker', color: 'text-rose-500' };
      }
      if (lowerId.includes('sports') || lowerId.includes('shootout') || lowerId.includes('cup')) {
        return { icon: '⚽', text: 'Sports', color: 'text-amber-500' };
      }
      return { icon: '🎮', text: name, color: 'text-[#F5C024]' };
    };

    const customIcon = globalSettings?.[`icon_game_${game.id}`];
    const defaultBadge = getGameBadge(game.id, game.name);
    const badge = {
      icon: customIcon || defaultBadge.icon,
      text: defaultBadge.text,
      color: defaultBadge.color
    };

    // Resolve game icon URL - only when connected
    const getGameImageUrl = (gameItem: Game) => {
      // Remove all game icons/background images as requested by the user
      return '';
    };

    const gameImageUrl = getGameImageUrl(game);
    const isImageBroken = !gameImageUrl || !!imageErrors[game.id];

    // Helper to get fallback graphic/icon details - strictly no visual icons
    const getFallbackGraphic = (id: string, name: string) => {
      const lowerId = (id || '').toLowerCase();
      const lowerName = (name || '').toLowerCase();
      if (lowerId.includes('aviator') || lowerName.includes('aviator')) {
        return { icon: null, bg: 'from-red-950/60 to-zinc-950' };
      }
      if (lowerId.includes('mine') || lowerName.includes('mine')) {
        return { icon: null, bg: 'from-cyan-950/60 to-zinc-950' };
      }
      if (lowerId.includes('roulette') || lowerName.includes('roulette')) {
        return { icon: null, bg: 'from-violet-950/60 to-zinc-950' };
      }
      if (lowerId.includes('chicken') || lowerName.includes('chicken')) {
        return { icon: null, bg: 'from-amber-950/60 to-zinc-950' };
      }
      if (lowerId.includes('slot') || lowerName.includes('slot') || lowerId.includes('starburst') || lowerId.includes('book')) {
        return { icon: null, bg: 'from-fuchsia-950/35 to-zinc-950' };
      }
      return { icon: null, bg: 'from-zinc-900 to-zinc-950' };
    };

    const fallbackGraphic = getFallbackGraphic(game.id, game.name);

    return (
      <div
        key={game.id}
        onClick={() => {
          playClick();
          onSelectGame(game);
        }}
        onMouseEnter={() => playHover()}
        className="group relative aspect-[4/3] bg-[#111111] rounded-xl overflow-hidden border border-[#F5C024]/15 hover:border-[#F5C024]/60 transition-all duration-300 ease-out cursor-pointer select-none transform-gpu scale-100 hover:scale-[1.03]"
      >
        {isImageBroken ? (
          <>
            {/* Premium Inner Glow Border & Light Source on Hover */}
            <div className="absolute inset-0 rounded-xl border border-transparent group-hover:border-[#F5C024]/30 transition-all duration-300 pointer-events-none z-20" />
            <div className="absolute -inset-px rounded-xl bg-gradient-to-t from-[#F5C024]/0 to-[#F5C024]/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10" />

            {/* Fallback graphic */}
            <div className={`absolute inset-0 bg-gradient-to-br ${fallbackGraphic.bg} flex items-center justify-center`}>
              {/* Inner ambient glow */}
              <div className="absolute w-24 h-24 rounded-full bg-white/5 blur-2xl pointer-events-none" />
              {fallbackGraphic.icon}
            </div>

            {/* Dark gradient overlay for extreme depth */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent transition-all duration-300" />

            {/* Game Name in Lower Left Corner */}
            <div className="absolute bottom-2 left-2.5 z-10 pointer-events-none max-w-[70%]">
              <p className="text-[10px] sm:text-[11px] font-sans font-medium text-white tracking-wide drop-shadow-[0_1.5px_3px_rgba(0,0,0,0.95)] line-clamp-1">
                {game.name}
              </p>
            </div>

            {/* Promo Badge at the bottom right corner */}
            {idx % 3 === 1 && (
              <div className="absolute bottom-1.5 right-1.5 z-10 bg-[#B5007D] text-white text-[8px] font-sans font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider shadow-sm pointer-events-none scale-[0.85] origin-bottom-right">
                PROMO
              </div>
            )}

            {/* Premium Hover Overlay */}
            <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20 flex items-center justify-center backdrop-blur-sm">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#FCD34D] to-[#F5C024] text-black flex items-center justify-center shadow-[0_0_15px_rgba(245,192,36,0.6)] transform scale-75 group-hover:scale-100 transition-transform duration-300 ease-out">
                <Play className="w-4 h-4 fill-current ml-0.5 text-black" />
              </div>
            </div>
          </>
        ) : (
          <img
            src={gameImageUrl}
            alt=""
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            onError={(e) => {
              console.error(`[Image Load Failure] Game "${game.name}" (ID: ${game.id}) failed to load image from URL: "${gameImageUrl}"`, e);
              setImageErrors(prev => ({ ...prev, [game.id]: true }));
            }}
          />
        )}
      </div>
    );
  };

  const formatBalance = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Function to smoothly scroll container back to top
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div 
      className="space-y-4 select-none relative pb-10 pt-0"
    >
      {/* 1. HERO BANNER (Edge-to-Edge Full Size, Text-free for neat visual-only backdrop) */}
      {hasHeroContent && activeSlide && (
        <div className="relative mx-[-16px] w-[calc(100%+32px)] sm:mx-0 sm:w-full overflow-hidden sm:rounded-2xl border-y sm:border border-white/5 bg-[#0a0a0a] shadow-2xl select-none group min-h-[160px] sm:min-h-[200px] md:min-h-[220px] flex items-center cursor-pointer animate-fade-in" onClick={handleHeroClick}>
          
          {/* Carousel Slide Wrapper */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className={`absolute inset-0 w-full h-full bg-gradient-to-r ${activeSlide.gradient} flex items-center`}
            >
              {/* Custom Background Image if activeSlide.imageUrl exists */}
              {activeSlide.imageUrl && (
                <div 
                  className="absolute inset-0 w-full h-full bg-cover bg-center opacity-40 mix-blend-overlay"
                  style={{ backgroundImage: `url(${activeSlide.imageUrl})` }}
                />
              )}

              {/* Accent Graphic Elements */}
              {activeSlide.bgGraphic}

              {/* Glowing Corner Vignette */}
              <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/40 pointer-events-none" />
              <div className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-black to-transparent pointer-events-none" />
            </motion.div>
          </AnimatePresence>

          {/* Desktop Arrow Navigation */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              playClick();
              setCurrentHeroIdx((prev) => (prev - 1 + slidesToUse.length) % slidesToUse.length);
            }}
            className="absolute left-4 z-20 w-8 h-8 rounded-lg bg-black/60 hover:bg-black/95 text-white/75 hover:text-white border border-white/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 hidden md:flex cursor-pointer active:scale-95"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              playClick();
              setCurrentHeroIdx((prev) => (prev + 1) % slidesToUse.length);
            }}
            className="absolute right-4 z-20 w-8 h-8 rounded-lg bg-black/60 hover:bg-black/95 text-white/75 hover:text-white border border-white/10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 hidden md:flex cursor-pointer active:scale-95"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

        </div>
      )}


      {/* 2. DYNAMIC SEGMENTED VIEWS: CASINO VS SPORTS */}
      <section className="space-y-4 pb-2">

        {/* Dynamic Flash Bet placed overlay banner */}
        <AnimatePresence>
          {lobbyBetPlacedMessage && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.95 }}
              className="p-4 bg-[#161616] border border-[#F5C024]/40 rounded-2xl flex flex-col gap-1.5 shadow-[0_12px_24px_rgba(0,0,0,0.5)] relative select-none animate-pulse"
            >
              <div className="flex items-center gap-2 text-[#F5C024] font-sans font-black text-[12px] uppercase tracking-wider">
                <Check className="w-4 h-4 text-[#F5C024]" /> PREDICTION CONFIRMED
              </div>
              <p className="text-[10.5px] text-zinc-100 font-medium font-sans leading-relaxed">
                {lobbyBetPlacedMessage}
              </p>
              <div className="absolute right-3 top-3 text-[10px] text-[#F5C024] animate-pulse font-sans font-black">
                ₹ LIVE
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* View 1: Classic casino games grid */}
        {lobbySubView === 'all_games' && (
          <div className="space-y-6 min-h-[500px]">
            {filteredGames.length === 0 ? (
              <div className="py-12 text-center text-stone-500 font-sans text-xs bg-[#111111]/40 border border-white/5 rounded-2xl flex flex-col items-center justify-center gap-2">
                <Search className="w-8 h-8 text-zinc-600 animate-pulse" />
                <span>
                  {searchTerm.trim() 
                    ? `No games found matching "${searchTerm}".` 
                    : "No games found."}
                </span>
                <button
                  onClick={() => {
                    playClick();
                    setSearchTerm('');
                    onSelectCategory('all');
                  }}
                  className="mt-2 text-[10px] font-sans font-bold text-[#F5C024] hover:underline uppercase tracking-wider cursor-pointer"
                >
                  Reset filters & search
                </button>
              </div>
            ) : (
              /* Single elegant unified responsive grid of all games */
              <div className="grid grid-cols-2 min-[480px]:grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3.5 py-1.5 animate-fadeIn">
                {filteredGames.map((game, idx) => renderGameCard(game, idx))}
              </div>
            )}
          </div>
        )}

        {/* View 2: High-impact inline multiple matches list for sports betting */}
        {lobbySubView === 'sports_betting' && (
          <div className="space-y-3.5 animate-fadeIn">
            {/* Header with active counters */}
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] animate-pulse" />
                <h3 className="font-orbitron font-extrabold text-[10px] tracking-widest text-white uppercase">
                  LIVE & UPCOMING prediction EVENTS
                </h3>
              </div>
              <span className="text-[8px] font-sans text-neutral-400 font-bold uppercase shrink-0">
                4 Matches Available
              </span>
            </div>

            {/* List of multiple matches */}
            <div className="space-y-3">
              {[
                {
                  id: 'match-1',
                  sport: 'Cricket',
                  league: 'ICC MEN\'S T20 WORLD CUP',
                  team1: 'India',
                  team1Flag: '🇮🇳',
                  team2: 'Australia',
                  team2Flag: '🇦🇺',
                  status: 'LIVE - OVER 18.2',
                  score: 'IND 172/4 v AUS 158/6',
                  odds1: 1.65,
                  oddsDraw: 4.20,
                  odds2: 2.20,
                  isLive: true,
                },
                {
                  id: 'match-2',
                  sport: 'Cricket',
                  league: 'BILATERAL ODI SERIES',
                  team1: 'England',
                  team1Flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
                  team2: 'West Indies',
                  team2Flag: '🌴',
                  status: 'EST. STARTS IN 15 MINS',
                  score: 'Live Booster: 1.85x Match Runs',
                  odds1: 1.80,
                  oddsDraw: 5.10,
                  odds2: 2.10,
                  isLive: false,
                },
                {
                  id: 'match-3',
                  sport: 'Soccer',
                  league: 'LA LIGA CHAMPIONSHIP',
                  team1: 'Real Madrid',
                  team1Flag: '🇪🇸',
                  team2: 'Barcelona',
                  team2Flag: '⚽',
                  status: 'LIVE - 72ND MIN',
                  score: 'RMA 2 - 1 BAR',
                  odds1: 1.95,
                  oddsDraw: 3.60,
                  odds2: 2.60,
                  isLive: true,
                },
                {
                  id: 'match-4',
                  sport: 'Soccer',
                  league: 'UEFA CHAMPIONS LEAGUE',
                  team1: 'Manchester City',
                  team1Flag: '🇬🇧',
                  team2: 'Paris SG',
                  team2Flag: '🇫🇷',
                  status: 'TONIGHT 23:30',
                  score: 'Pre-Match Stakes Open',
                  odds1: 1.55,
                  oddsDraw: 4.50,
                  odds2: 3.80,
                  isLive: false,
                }
              ].map((match) => {
                const isSelected = activeSelectMatch?.id === match.id;
                return (
                  <div
                    key={match.id}
                    className={`bg-gradient-to-b from-[#161616] to-[#111111] rounded-2xl border ${
                      isSelected ? 'border-[#F5C024] shadow-[0_0_15px_rgba(245,192,36,0.3)]' : 'border-[#F5C024]/15'
                    } overflow-hidden p-3.5 space-y-3 transition-all duration-200 select-none`}
                  >
                    {/* Header Row: League details */}
                    <div className="flex items-center justify-between text-[7px] tracking-wider uppercase font-extrabold text-neutral-400">
                      <span className="flex items-center gap-1">
                        <span className="text-[#F5C024]">🏆</span> {match.league}
                      </span>
                      <span className={`px-2 py-0.5 rounded ${match.isLive ? 'bg-amber-600/25 text-[#F5C024] animate-pulse border border-[#F5C024]/25' : 'bg-[#111111] text-amber-400 border border-amber-400/10'}`}>
                        {match.status}
                      </span>
                    </div>

                    {/* Match Body: Team Names and Live Scores */}
                    <div className="flex items-center justify-between py-1 border-b border-[#F5C024]/15">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{match.team1Flag}</span>
                        <span className="text-white font-sans font-black text-xs">{match.team1}</span>
                        <span className="text-[8px] text-neutral-500 font-black">v</span>
                        <span className="text-lg">{match.team2Flag}</span>
                        <span className="text-white font-sans font-black text-xs">{match.team2}</span>
                      </div>
                      <div className="font-sans text-[10px] font-extrabold text-neutral-200 text-right uppercase tracking-[0.05em] select-none">
                        {match.score}
                      </div>
                    </div>

                    {/* Betting Odds: 3 Buttons Row */}
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() => {
                          playClick();
                          setActiveSelectMatch(match);
                          setSelectedOddType('team1');
                        }}
                        className={`py-2 px-1 rounded-xl text-center flex flex-col justify-center items-center gap-0.5 transition-all border cursor-pointer ${
                          isSelected && selectedOddType === 'team1'
                            ? 'bg-gradient-to-r from-[#FFE259] to-[#FFA751] border-[#F5C024] text-black shadow-md font-bold'
                            : 'bg-[#111111]/80 border-[#F5C024]/15 hover:border-[#F5C024]/30 text-white'
                        }`}
                      >
                        <span className="text-[7px] text-neutral-400 uppercase font-bold tracking-tight">1 ({match.team1})</span>
                        <span className="text-[12px] font-sans font-black font-rajdhani">{match.odds1.toFixed(2)}</span>
                      </button>

                      <button
                        onClick={() => {
                          playClick();
                          setActiveSelectMatch(match);
                          setSelectedOddType('draw');
                        }}
                        className={`py-2 px-1 rounded-xl text-center flex flex-col justify-center items-center gap-0.5 transition-all border cursor-pointer ${
                          isSelected && selectedOddType === 'draw'
                            ? 'bg-gradient-to-r from-[#FFE259] to-[#FFA751] border-[#F5C024] text-black shadow-md font-bold'
                            : 'bg-[#111111]/80 border-[#F5C024]/15 hover:border-[#F5C024]/30 text-white'
                        }`}
                      >
                        <span className="text-[7px] text-neutral-400 uppercase font-bold tracking-tight">Draw</span>
                        <span className="text-[12px] font-sans font-black font-rajdhani">{match.oddsDraw.toFixed(2)}</span>
                      </button>

                      <button
                        onClick={() => {
                          playClick();
                          setActiveSelectMatch(match);
                          setSelectedOddType('team2');
                        }}
                        className={`py-2 px-1 rounded-xl text-center flex flex-col justify-center items-center gap-0.5 transition-all border cursor-pointer ${
                          isSelected && selectedOddType === 'team2'
                            ? 'bg-gradient-to-r from-[#FFE259] to-[#FFA751] border-[#F5C024] text-black shadow-md font-bold'
                            : 'bg-[#111111]/80 border-[#F5C024]/15 hover:border-[#F5C024]/30 text-white'
                        }`}
                      >
                        <span className="text-[7px] text-neutral-400 uppercase font-bold tracking-tight">2 ({match.team2})</span>
                        <span className="text-[12px] font-sans font-black font-rajdhani">{match.odds2.toFixed(2)}</span>
                      </button>
                    </div>

                    {/* Expandable Bet Slip Input Form */}
                    {isSelected && selectedOddType && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="bg-black/65 border border-[#F5C024]/20 rounded-xl p-3.5 space-y-3 mt-1"
                      >
                        {/* Selected Bet Header Label */}
                        <div className="flex items-center justify-between text-[10px] font-sans font-extrabold uppercase">
                          <span className="text-white">
                            Your Prediction Selection: &nbsp;
                            <span className="text-[#F5C024] font-black">
                              {selectedOddType === 'team1' ? match.team1 : selectedOddType === 'team2' ? match.team2 : 'Draw'}
                            </span>
                          </span>
                          <span className="text-zinc-400">
                            Odds: <span className="text-[#F5C024]">
                              {selectedOddType === 'team1' ? match.odds1 : selectedOddType === 'team2' ? match.odds2 : match.oddsDraw}
                            </span>
                          </span>
                        </div>

                        {/* Stake Amount Selector Preset Row */}
                        <div className="grid grid-cols-4 gap-1.5">
                          {['500', '1000', '2500', '5000'].map((preset) => (
                            <button
                              key={preset}
                              onClick={() => {
                                playClick();
                                setLobbyBetStake(preset);
                              }}
                              className={`py-1 text-[9.5px] rounded-lg border text-center transition-all cursor-pointer ${
                                lobbyBetStake === preset
                                  ? 'bg-gradient-to-r from-[#FFE259] to-[#FFA751] border-[#F5C024] text-black font-black shadow'
                                  : 'bg-[#111111] border-[#F5C024]/15 text-stone-300 hover:text-white'
                              }`}
                            >
                              ₹{preset}
                            </button>
                          ))}
                        </div>

                        {/* Custom / Numeric input */}
                        <div className="flex gap-2 items-center bg-[#050505] p-2 rounded-xl border border-[#F5C024]/20">
                          <span className="text-[#F5C024] text-[11px] font-extrabold pl-1 shrink-0">STAKE ₹</span>
                          <input
                            type="number"
                            min="10"
                            value={lobbyBetStake}
                            onChange={(e) => setLobbyBetStake(e.target.value)}
                            className="bg-transparent text-white font-rajdhani font-black text-sm w-full outline-none"
                          />
                        </div>

                        {/* Potential Earnings Display */}
                        <div className="flex items-center justify-between text-[10px] text-neutral-400 font-sans font-bold">
                          <span>Prospective payout:</span>
                          <span className="text-emerald-400 font-black">
                            {formatBalance(Math.floor(Number(lobbyBetStake) * (selectedOddType === 'team1' ? match.odds1 : selectedOddType === 'team2' ? match.odds2 : match.oddsDraw)))}
                          </span>
                        </div>

                        {/* Submit Order buttons */}
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => {
                              playClick();
                              setActiveSelectMatch(null);
                              setSelectedOddType(null);
                            }}
                            className="py-2 rounded-xl text-[9px] uppercase font-black tracking-wider text-neutral-400 hover:text-white bg-[#111111] border border-[#F5C024]/15 cursor-pointer text-center"
                          >
                            Cancel
                          </button>

                          <button
                            onClick={() => {
                              playClick();
                              const amount = Number(lobbyBetStake);
                              if (isNaN(amount) || amount <= 0) {
                                alert("Please enter a valid prediction wager amount.");
                                return;
                              }
                              if (user.walletBalance < amount) {
                                playClick();
                                alert(`Insufficient Bank balance! You possess ${formatBalance(user.walletBalance)}, but require ${formatBalance(amount)}. Please go to the Bank tab to top up!`);
                                return;
                              }

                              // Subtract from ledger balance
                              if (onUpdateUser) {
                                onUpdateUser({
                                  ...user,
                                  walletBalance: user.walletBalance - amount
                                });
                              }

                              const selectionLabel = selectedOddType === 'team1' ? match.team1 : selectedOddType === 'team2' ? match.team2 : 'Draw';
                              const activeOddsValue = selectedOddType === 'team1' ? match.odds1 : selectedOddType === 'team2' ? match.odds2 : match.oddsDraw;

                              // Ledger deposit withdrawal transactions
                              if (onAddTransaction) {
                                onAddTransaction({
                                  id: `tx-sports-${Date.now()}`,
                                  type: 'withdraw',
                                  amount: amount,
                                  timestamp: 'Just now',
                                  status: 'SUCCESS',
                                  description: `Sports Bet Placed: ${match.team1} v ${match.team2} (${selectionLabel} @ ${activeOddsValue.toFixed(2)})`
                                });
                              }

                              // Success banner
                              playWin();
                              setLobbyBetPlacedMessage(`Congratulations! ${formatBalance(amount)} has been secured on ${selectionLabel} of ${match.team1} v ${match.team2} at ${activeOddsValue.toFixed(2)}x leverage.`);
                              
                              // Clear active selection states
                              setActiveSelectMatch(null);
                              setSelectedOddType(null);

                              // Timeout alert clear
                              setTimeout(() => {
                                setLobbyBetPlacedMessage(null);
                              }, 6500);
                            }}
                            className="bg-gradient-to-r from-[#FFE259] to-[#FFA751] hover:brightness-110 text-zinc-950 font-sans font-black text-[9.5px] uppercase tracking-widest py-2 rounded-xl cursor-pointer text-center shadow-[0_3px_12px_rgba(245,192,36,0.4)] transition-all"
                          >
                            Place Prediction
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Direct call to full sportsbook index */}
            {onEnterSportsbook && (
              <div
                onClick={() => {
                  playClick();
                  onEnterSportsbook();
                }}
                className="w-full py-2.5 rounded-xl border border-neutral-800 text-stone-300 font-sans text-[10px] font-extrabold uppercase tracking-widest transition-all hover:bg-neutral-900 active:scale-98 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                Go to Dedicated Sportsbook <ExternalLink className="w-3.5 h-3.5" />
              </div>
            )}
          </div>
        )}
      </section>

    </div>
  );
}
