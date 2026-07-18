import { Game, LeaderboardEntry } from '../types';

export const INITIAL_GAMES: Game[] = [
  {
    id: 'aviator',
    name: 'Aviator',
    category: 'casino',
    image: '',
    isHot: true,
    livePlayers: 4820,
    rtp: 98.7,
    jackpotAmount: 18500000,
    featured: true
  },
  {
    id: 'roulette',
    name: 'Lightning Roulette',
    category: 'casino',
    image: '',
    isHot: true,
    livePlayers: 7850,
    rtp: 97.3,
    jackpotAmount: 25000000,
    featured: true
  },
  {
    id: 'neon-roulette',
    name: 'Neon Roulette',
    category: 'casino',
    image: '',
    isHot: true,
    livePlayers: 4890,
    rtp: 98.4,
    jackpotAmount: 18500000,
    featured: true
  },
  {
    id: 'chicken-road',
    name: 'Crossfire Chicken',
    category: 'casino',
    image: '',
    isHot: true,
    livePlayers: 3240,
    rtp: 97.5,
    jackpotAmount: 12400000,
    featured: false
  },
  {
    id: 'mines-outpost',
    name: 'Mines Outpost',
    category: 'casino',
    image: '',
    isHot: true,
    livePlayers: 5410,
    rtp: 98.2,
    jackpotAmount: 15000000,
    featured: true
  },
  {
    id: 'andar-bahar',
    name: 'Andar Bahar',
    category: 'casino',
    image: '',
    isHot: true,
    livePlayers: 8940,
    rtp: 97.5,
    jackpotAmount: 20500000,
    featured: true
  },
  {
    id: 'jhandi-munda',
    name: 'Jhandi Munda',
    category: 'dice',
    image: '',
    isHot: true,
    livePlayers: 4890,
    rtp: 98.1,
    jackpotAmount: 14000000,
    featured: true
  },
  {
    id: 'ludo-dice',
    name: 'Ludo Dice',
    category: 'dice',
    image: '',
    isNew: true,
    livePlayers: 5120,
    rtp: 98.5,
    jackpotAmount: 8500000,
    featured: false
  }
];

export const INITIAL_LEADERBOARD: LeaderboardEntry[] = [
  {
    rank: 1,
    username: 'Rudra_KingPin',
    avatar: '',
    commission: 425000,
    totalReferrals: 382
  },
  {
    rank: 2,
    username: 'Ananya_Boss',
    avatar: '',
    commission: 290000,
    totalReferrals: 219
  },
  {
    rank: 3,
    username: 'Lucky_Vihaan',
    avatar: '',
    commission: 112000,
    totalReferrals: 94
  },
  {
    rank: 4,
    username: 'Kabir_BettingPros',
    avatar: '',
    commission: 84500,
    totalReferrals: 76
  }
];
