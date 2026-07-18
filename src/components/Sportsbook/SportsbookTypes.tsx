import React from 'react';

export interface SelectedBet {
  id: string;
  selection: string;
  marketName: string;
  odd: number;
  sport: 'cricket' | 'football';
  matchName: string;
}

export interface PlacedBet {
  id: string;
  match: string;
  selection: string;
  odd: number;
  stake: number;
  potentialProfit: number;
  status: 'LIVE' | 'WON' | 'LOST';
  time: string;
  sport: 'cricket' | 'football';
}

export interface SportsbookTx {
  id: string;
  type: 'deposit' | 'withdraw' | 'bet_stake' | 'bet_payout' | 'checkin_bonus' | 'promo_bonus';
  amount: number;
  timestamp: string;
  status: 'SUCCESS' | 'PENDING' | 'FAILED';
  description: string;
}

// Highly optimized circular flag and badge SVGs
export const IndiaFlagSVG = () => (
  <svg viewBox="0 0 100 100" className="w-12 h-12 rounded-full shadow-md border-2 border-white/80">
    <rect x="0" y="0" width="100" height="33.3" fill="#FF9933" />
    <rect x="0" y="33.3" width="100" height="33.3" fill="#FFFFFF" />
    <rect x="0" y="66.6" width="100" height="33.3" fill="#138808" />
    <circle cx="50" cy="50" r="8" fill="none" stroke="#000080" strokeWidth="1.5" />
    <circle cx="50" cy="50" r="1.5" fill="#000080" />
  </svg>
);

export const AustraliaFlagSVG = () => (
  <svg viewBox="0 0 100 100" className="w-12 h-12 rounded-full shadow-md border-2 border-white/80">
    <rect width="100" height="100" fill="#00008D" />
    {/* Canton: Simplified Union Jack cross lines */}
    <rect x="0" y="12" width="50" height="6" fill="#FFFFFF" />
    <rect x="22" y="0" width="6" height="30" fill="#FFFFFF" />
    <rect x="0" y="13.5" width="50" height="3" fill="#CC0000" />
    <rect x="23.5" y="0" width="3" height="30" fill="#CC0000" />
    {/* Star cluster */}
    <circle cx="75" cy="30" r="3" fill="#FFFFFF" />
    <circle cx="75" cy="70" r="3" fill="#FFFFFF" />
    <circle cx="25" cy="65" r="4.5" fill="#FFFFFF" />
    <circle cx="85" cy="50" r="3" fill="#FFFFFF" />
    <circle cx="62" cy="50" r="2" fill="#FFFFFF" />
  </svg>
);

export const ManCityLogoSVG = () => (
  <svg viewBox="0 0 100 100" className="w-12 h-12 rounded-full shadow-md border-2 border-white">
    <circle cx="50" cy="50" r="50" fill="#6CABDD" />
    <circle cx="50" cy="50" r="40" fill="#FFFFFF" stroke="#001C58" strokeWidth="1.5" />
    <circle cx="50" cy="50" r="30" fill="#6CABDD" stroke="#001C58" strokeWidth="1.5" />
    {/* Inner ship */}
    <path d="M38,48 L62,48 L58,40 L42,40 Z" fill="#FFFFFF" stroke="#001C58" strokeWidth="1" />
    <circle cx="50" cy="56" r="3" fill="#F8C31E" />
  </svg>
);

export const LiverpoolLogoSVG = () => (
  <svg viewBox="0 0 100 100" className="w-12 h-12 rounded-full shadow-md border-2 border-white">
    <circle cx="50" cy="50" r="50" fill="#C8102E" />
    <path d="M35,35 L65,35 L60,65 C60,72 50,78 50,78 C50,78 40,72 40,65 Z" fill="#FFFFFF" stroke="#F6EB61" strokeWidth="2" />
    <circle cx="50" cy="50" r="6" fill="#00B2A9" />
  </svg>
);

export const PremierLeagueLogoSVG = () => (
  <svg viewBox="0 0 100 100" className="w-6 h-6">
    <rect width="100" height="100" rx="20" fill="#3D195B" />
    <polygon points="25,60 35,45 50,62 65,45 75,60 70,75 30,75" fill="#00FF87" />
    <circle cx="50" cy="52" r="8" fill="#00FF87" />
  </svg>
);

export const IccWorldCupLogoSVG = () => (
  <svg viewBox="0 0 100 100" className="w-6 h-6">
    <rect width="100" height="100" rx="20" fill="#1E3A8A" />
    <path d="M35,35 L65,35 L60,60 C58,66 50,72 50,72 C50,72 42,66 40,60 Z" fill="#FFD700" />
    <circle cx="50" cy="24" r="10" fill="#E0F2FE" />
  </svg>
);
