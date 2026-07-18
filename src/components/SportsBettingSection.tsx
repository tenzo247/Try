import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { UserProfile, Transaction } from '../types';
import { 
  ArrowLeft, 
  Home, 
  Ticket, 
  Info
} from 'lucide-react';
import { playClick, playHover, playWin } from '../utils/audio';

// Import our modular sub-components
import { SelectedBet, PlacedBet, SportsbookTx } from './Sportsbook/SportsbookTypes';
import CricketScreen from './Sportsbook/CricketScreen';
import FootballScreen from './Sportsbook/FootballScreen';
import BetSlip from './Sportsbook/BetSlip';

interface SportsBettingSectionProps {
  user: UserProfile;
  onUpdateUser: (updatedUser: UserProfile) => void;
  onAddTransaction: (tx: Transaction) => void;
  onBackToLobby?: () => void;
  onOpenAviator?: () => void;
  onNavigateBank?: (tab: 'deposit' | 'withdraw') => void;
  bankAccounts?: any[];
  onUpdateBankAccounts?: (accounts: any[]) => void;
  upiAccounts?: any[];
  onUpdateUpiAccounts?: (accounts: any[]) => void;
}

export default function SportsBettingSection({
  user,
  onUpdateUser,
  onAddTransaction,
  onBackToLobby
}: SportsBettingSectionProps) {
  
  // Unified View States for Full Screen Layout
  const [activeNav, setActiveNav] = useState<'home' | 'bets'>('home');
  const [sportTab, setSportTab] = useState<'cricket' | 'football'>('cricket');
  const [selectedOdds, setSelectedOdds] = useState<SelectedBet[]>([]);

  // Interactive drop-down states for header navigation
  const [showNotifications, setShowNotifications] = useState(false);
  const [showMenu, setShowMenu] = useState(false);

  // Synchronized Placed Bets log
  const [placedBets, setPlacedBets] = useState<PlacedBet[]>([]);

  // Synchronized Transaction Log mapped from parent
  const [localTxHistory, setLocalTxHistory] = useState<SportsbookTx[]>([]);

  // Keep a reference to the latest user state to avoid stale closure during async operations
  const userRef = useRef(user);
  useEffect(() => {
    userRef.current = user;
  }, [user]);

  // Handle automatic match result announcement and auto-settlement payout after 8 seconds
  useEffect(() => {
    const liveBets = placedBets.filter(b => b.status === 'LIVE');
    if (liveBets.length > 0) {
      const timers = liveBets.map(bet => {
        return setTimeout(() => {
          // 1. Settle the bet to WON
          setPlacedBets(prev => prev.map(b => {
            if (b.id === bet.id) {
              return { ...b, status: 'WON' };
            }
            return b;
          }));

          // 2. Add transaction payout in parent
          const txId = 'TX-' + Math.random().toString(36).substring(2, 9).toUpperCase();
          const payoutAmount = bet.potentialProfit;
          
          const newTx: Transaction = {
            id: txId,
            type: 'win',
            amount: payoutAmount,
            timestamp: new Date().toLocaleTimeString(),
            status: 'SUCCESS',
            description: `Match Settled: ${bet.match} - WON`
          };
          onAddTransaction(newTx);

          // 3. Update parent user balance
          onUpdateUser({
            ...userRef.current,
            walletBalance: userRef.current.walletBalance + payoutAmount
          });

          // 4. Update local transaction history
          setLocalTxHistory(prev => [
            {
              id: txId,
              type: 'bet_payout',
              amount: payoutAmount,
              timestamp: 'Just now',
              status: 'SUCCESS',
              description: `Automated Match Winner Payout (${bet.id})`
            },
            ...prev
          ]);

          playWin();
        }, 8000); // Auto settle after 8 seconds of placing the bet
      });

      return () => {
        timers.forEach(t => clearTimeout(t));
      };
    }
  }, [placedBets, onAddTransaction, onUpdateUser]);

  // Helper: toggle selecting an odd
  const toggleOddInList = (list: SelectedBet[], setList: React.Dispatch<React.SetStateAction<SelectedBet[]>>, oddObj: SelectedBet) => {
    playClick();
    if (list.some(item => item.id === oddObj.id)) {
      setList(prev => prev.filter(item => item.id !== oddObj.id));
    } else {
      setList(prev => [...prev, oddObj]);
    }
  };

  // Transaction execution helper
  const handleDepositAmount = (amt: number) => {
    const txId = 'TX-' + Math.random().toString(36).substring(2, 9).toUpperCase();
    
    // 1. Sync into Parent state
    const newTx: Transaction = {
      id: txId,
      type: 'deposit',
      amount: amt,
      timestamp: new Date().toLocaleTimeString(),
      status: 'SUCCESS',
      description: 'UPI Fast Fund Approved'
    };
    onAddTransaction(newTx);

    onUpdateUser({
      ...user,
      walletBalance: user.walletBalance + amt,
      totalDeposited: user.totalDeposited + amt
    });

    // 2. Sync Local LEDGER
    setLocalTxHistory(prev => [
      {
        id: txId,
        type: 'deposit',
        amount: amt,
        timestamp: 'Just now',
        status: 'SUCCESS',
        description: 'UPI Fast Fund Approved'
      },
      ...prev
    ]);
  };

  const handleWithdrawalAmount = (amt: number): boolean => {
    if (amt > user.walletBalance) return false;
    const txId = 'TX-' + Math.random().toString(36).substring(2, 9).toUpperCase();

    // 1. Sync into Parent state
    const newTx: Transaction = {
      id: txId,
      type: 'withdraw',
      amount: amt,
      timestamp: new Date().toLocaleTimeString(),
      status: 'SUCCESS',
      description: 'IMPS Bank Cashout Processed'
    };
    onAddTransaction(newTx);

    onUpdateUser({
      ...user,
      walletBalance: user.walletBalance - amt,
      totalWithdrawn: user.totalWithdrawn + amt
    });

    // 2. Sync Local LEDGER
    setLocalTxHistory(prev => [
      {
        id: txId,
        type: 'withdraw',
        amount: amt,
        timestamp: 'Just now',
        status: 'SUCCESS',
        description: 'IMPS Bank Cashout Processed'
      },
      ...prev
    ]);

    return true;
  };

  // Placing bets handler
  const handlePlaceBet = (
    sport: 'cricket' | 'football',
    stake: number,
    totalOdds: number,
    potentialReturn: number,
    selections: SelectedBet[],
    clearCallback: () => void
  ) => {
    const betId = 'B-' + Math.floor(Math.random() * 90000 + 10000) + '-' + (sport === 'cricket' ? 'CRI' : 'FB');
    
    // 1. Add bet ticket log
    const firstSel = selections[0];
    const betTicket: PlacedBet = {
      id: betId,
      match: firstSel ? firstSel.matchName : 'Multi-Match Parlay',
      selection: selections.map(s => `${s.selection} (${s.odd})`).join(' + '),
      odd: totalOdds,
      stake,
      potentialProfit: potentialReturn,
      status: 'LIVE',
      time: 'Just now',
      sport
    };
    setPlacedBets(prev => [betTicket, ...prev]);

    // 2. Update user wallet balance
    const txId = 'TX-' + Math.random().toString(36).substring(2, 9).toUpperCase();
    const newTx: Transaction = {
      id: txId,
      type: 'bet',
      amount: stake,
      timestamp: new Date().toLocaleTimeString(),
      status: 'SUCCESS',
      description: `Sportsbook Bet Placed: ${betId}`
    };
    onAddTransaction(newTx);

    onUpdateUser({
      ...user,
      walletBalance: user.walletBalance - stake
    });

    // 3. Update local history log
    setLocalTxHistory(prev => [
      {
        id: txId,
        type: 'bet_stake',
        amount: stake,
        timestamp: 'Just now',
        status: 'SUCCESS',
        description: `Bet Stake Placed: ${betId}`
      },
      ...prev
    ]);

    clearCallback();
  };

  const handleCashoutBet = (ticketId: string, returnVal: number) => {
    playClick();
    
    // Cashout gives 90% of returns
    const cashoutPayout = Math.floor(returnVal * 0.9);

    // 1. Update ticket state to Settled WON
    setPlacedBets(prev => prev.map(bet => {
      if (bet.id === ticketId) {
        return { ...bet, status: 'WON' };
      }
      return bet;
    }));

    // 2. Add transaction payout in parent
    const txId = 'TX-' + Math.random().toString(36).substring(2, 9).toUpperCase();
    const newTx: Transaction = {
      id: txId,
      type: 'win',
      amount: cashoutPayout,
      timestamp: new Date().toLocaleTimeString(),
      status: 'SUCCESS',
      description: `VIP Cashout Approved: ${ticketId}`
    };
    onAddTransaction(newTx);

    onUpdateUser({
      ...user,
      walletBalance: user.walletBalance + cashoutPayout
    });

    // 3. Update local history
    setLocalTxHistory(prev => [
      {
        id: txId,
        type: 'bet_payout',
        amount: cashoutPayout,
        timestamp: 'Just now',
        status: 'SUCCESS',
        description: `Cashout Settlement Credit`
      },
      ...prev
    ]);

    playWin();
  };

  const handleApplyPromo = (amount: number, promo: string) => {
    const txId = 'TX-' + Math.random().toString(36).substring(2, 9).toUpperCase();
    const newTx: Transaction = {
      id: txId,
      type: 'checkin_bonus',
      amount: amount,
      timestamp: new Date().toLocaleTimeString(),
      status: 'SUCCESS',
      description: `Promo Code ${promo} Redeemed`
    };
    onAddTransaction(newTx);

    onUpdateUser({
      ...user,
      walletBalance: user.walletBalance + amount
    });

    setLocalTxHistory(prev => [
      {
        id: txId,
        type: 'promo_bonus',
        amount,
        timestamp: 'Just now',
        status: 'SUCCESS',
        description: `Redeemed VIP Code: ${promo}`
      },
      ...prev
    ]);
  };

  const handleClaimStreakBonus = (amount: number) => {
    const txId = 'TX-' + Math.random().toString(36).substring(2, 9).toUpperCase();
    const newTx: Transaction = {
      id: txId,
      type: 'checkin_bonus',
      amount: amount,
      timestamp: new Date().toLocaleTimeString(),
      status: 'SUCCESS',
      description: 'Daily Streak Bonus Claimed'
    };
    onAddTransaction(newTx);

    onUpdateUser({
      ...user,
      walletBalance: user.walletBalance + amount
    });

    setLocalTxHistory(prev => [
      {
        id: txId,
        type: 'checkin_bonus',
        amount,
        timestamp: 'Just now',
        status: 'SUCCESS',
        description: 'Daily Rewards Streak Day 2'
      },
      ...prev
    ]);
  };

  return (
    <div className="min-h-screen bg-[#F5F5FA] flex flex-col font-sans relative overflow-hidden text-neutral-900 select-none pb-16 md:pb-0">
      
      {/* 1. TOP PREMIUM CONTROL BAR */}
      <header className="w-full bg-white border-b border-neutral-100 py-3.5 px-6 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        {/* Left: Logo and Lobby trigger */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => { playClick(); onBackToLobby?.(); }}
            className="w-10 h-10 rounded-full border border-neutral-100 flex items-center justify-center bg-white hover:bg-neutral-50 transition-colors shadow-sm cursor-pointer"
            title="Back to Lobby"
          >
            <ArrowLeft className="w-4 h-4 text-neutral-600" />
          </button>
          
          <div className="text-left">
            <span className="text-[10px] font-black uppercase text-[#6C4CF7] tracking-wider bg-[#6C4CF7]/10 px-2.5 py-0.5 rounded-full">
              ADANI SPORTSBOOK
            </span>
            <h1 className="text-base font-black text-neutral-800 tracking-tight mt-0.5">VIP Sports Arena</h1>
          </div>
        </div>

        {/* Right: Wallet Balance, Notifications, Support */}
        <div className="flex items-center gap-3">
          {/* Wallet Balance Capsule */}
          <div 
            className="bg-[#FAFAFA] border border-neutral-200/60 px-3.5 py-1.5 rounded-full flex items-center justify-center select-none"
          >
            <span className="text-xs font-black font-mono text-[#28C840]">
              ₹{user.walletBalance.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
            </span>
          </div>

          {/* Support / Chat Indicator */}
          <div className="hidden sm:flex items-center gap-2 bg-neutral-50 border border-neutral-100 px-3.5 py-1.5 rounded-full text-[11px] font-bold text-neutral-500">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Host Online</span>
          </div>
        </div>
      </header>

      {/* 2. MAIN LAYOUT WORKSPACE */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* DESKTOP LEFT SIDEBAR */}
        <aside className="hidden md:flex flex-col w-64 bg-white border-r border-neutral-100 p-4 gap-2 shrink-0 select-none">
          <div className="px-2 mb-4">
            <span className="text-[10px] font-black text-neutral-400 uppercase tracking-widest block">Main Deck</span>
          </div>

          {[
            { id: 'home', label: 'Sports Arena', icon: <Home className="w-4.5 h-4.5" /> },
            { id: 'bets', label: 'My Active Bets', icon: <Ticket className="w-4.5 h-4.5" />, badge: placedBets.filter(b => b.status === 'LIVE').length }
          ].map(tab => {
            const isTabActive = activeNav === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => { playClick(); setActiveNav(tab.id as any); }}
                className={`flex items-center justify-between px-4 py-3 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  isTabActive 
                    ? 'bg-[#6C4CF7]/10 text-[#6C4CF7] border border-[#6C4CF7]/10' 
                    : 'text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  {tab.icon}
                  <span>{tab.label}</span>
                </div>
                {tab.badge && tab.badge > 0 ? (
                  <span className="bg-red-500 text-white font-mono text-[10px] px-2 py-0.5 rounded-full font-black animate-pulse">
                    {tab.badge}
                  </span>
                ) : null}
              </button>
            );
          })}

          {/* Quick Sport Selector (Inside Sidebar on Desktop) */}
          {activeNav === 'home' && (
            <div className="mt-8 pt-6 border-t border-neutral-100 flex flex-col gap-2">
              <span className="text-[10px] font-black text-neutral-400 uppercase tracking-widest px-2 mb-1">Select Sport</span>
              
              <button
                onClick={() => { playClick(); setSportTab('cricket'); }}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-black tracking-tight flex items-center gap-2.5 transition-all cursor-pointer ${
                  sportTab === 'cricket'
                    ? 'bg-[#6C4CF7]/10 text-[#6C4CF7] border border-[#6C4CF7]/20 shadow-sm'
                    : 'bg-white border border-neutral-100 hover:border-neutral-200 text-neutral-500'
                }`}
              >
                <span>🏏</span>
                <span>Cricket Arena</span>
              </button>
              
              <button
                onClick={() => { playClick(); setSportTab('football'); }}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-black tracking-tight flex items-center gap-2.5 transition-all cursor-pointer ${
                  sportTab === 'football'
                    ? 'bg-[#FF5C8A]/10 text-[#FF5C8A] border border-[#FF5C8A]/20 shadow-sm'
                    : 'bg-white border border-neutral-100 hover:border-neutral-200 text-neutral-500'
                }`}
              >
                <span>⚽</span>
                <span>Football Arena</span>
              </button>
            </div>
          )}
        </aside>

        {/* MAIN VIEWS WORKSPACE CONTAINER */}
        <main className="flex-1 bg-[#FAFAFA] flex flex-col relative overflow-y-auto no-scrollbar pb-24 md:pb-8">
          
          {/* MOBILE SPORTS BAR (Only shown on mobile when on 'home' tab) */}
          {activeNav === 'home' && (
            <div className="flex md:hidden items-center justify-between px-4 pt-4 pb-2 select-none border-b border-neutral-100 bg-white">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => { playClick(); setSportTab('cricket'); }}
                  className={`px-4 py-2 rounded-full text-xs font-black tracking-tight flex items-center gap-1.5 transition-all cursor-pointer ${
                    sportTab === 'cricket'
                      ? 'bg-[#6C4CF7]/10 text-[#6C4CF7] border border-[#6C4CF7]/20 shadow-sm'
                      : 'bg-white border border-neutral-100 hover:border-neutral-200 text-neutral-500'
                  }`}
                >
                  <span>🏏</span>
                  <span>Cricket</span>
                </button>
                
                <button
                  onClick={() => { playClick(); setSportTab('football'); }}
                  className={`px-4 py-2 rounded-full text-xs font-black tracking-tight flex items-center gap-1.5 transition-all cursor-pointer ${
                    sportTab === 'football'
                      ? 'bg-[#FF5C8A]/10 text-[#FF5C8A] border border-[#FF5C8A]/20 shadow-sm'
                      : 'bg-white border border-neutral-100 hover:border-neutral-200 text-neutral-500'
                  }`}
                >
                  <span>⚽</span>
                  <span>Football</span>
                </button>
              </div>

              <div className="text-[10px] bg-neutral-200 px-2 py-0.5 rounded text-neutral-600 font-extrabold uppercase font-mono tracking-wider">
                Live Feed
              </div>
            </div>
          )}

          {/* RENDER CURRENT TAB */}
          <div className="w-full max-w-6xl mx-auto flex-1 flex flex-col">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeNav}-${sportTab}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="flex-1 flex flex-col"
              >
                {activeNav === 'home' && sportTab === 'cricket' && (
                  <CricketScreen 
                    selectedOdds={selectedOdds} 
                    onToggleOdd={(odd) => toggleOddInList(selectedOdds, setSelectedOdds, odd)} 
                  />
                )}
                {activeNav === 'home' && sportTab === 'football' && (
                  <FootballScreen 
                    selectedOdds={selectedOdds} 
                    onToggleOdd={(odd) => toggleOddInList(selectedOdds, setSelectedOdds, odd)} 
                  />
                )}

                {activeNav === 'bets' && (
                  <div className="flex-1 flex flex-col overflow-y-auto no-scrollbar pb-32 px-4">
                    <div className="flex items-center gap-2 mt-4 mb-3">
                      <Ticket className="w-5 h-5 text-[#6C4CF7]" />
                      <h3 className="text-sm font-black text-neutral-800 uppercase tracking-wider">My Active Stake Bets</h3>
                    </div>
                    
                    {placedBets.length === 0 ? (
                      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-neutral-400">
                        <Ticket className="w-12 h-12 stroke-[1.5] mb-2" />
                        <p className="text-xs font-bold uppercase">No tickets recorded</p>
                        <p className="text-[10px] mt-1 max-w-[200px]">Any sports stakes you register will display here instantly.</p>
                      </div>
                    ) : (
                      <div className="space-y-3 select-none">
                        {placedBets.map(bet => (
                          <div key={bet.id} className="bg-white border border-neutral-100 rounded-[20px] p-4 text-left shadow-sm relative overflow-hidden">
                            <div className="flex justify-between items-start">
                              <div>
                                <span className="text-[8px] font-black uppercase text-neutral-400 bg-neutral-100 px-2 py-0.5 rounded">
                                  {bet.sport.toUpperCase()} STAKE
                                </span>
                                <h4 className="text-xs font-black text-neutral-800 mt-1.5 leading-tight">{bet.match}</h4>
                                <p className="text-[10px] font-bold text-[#6C4CF7] mt-1">{bet.selection}</p>
                              </div>
                              <span className="text-[9px] font-extrabold font-mono text-[#6C4CF7] bg-[#6C4CF7]/5 px-2 py-0.5 rounded-full border border-[#6C4CF7]/10">
                                {bet.odd}x Odds
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-neutral-50 text-[10px] font-bold text-neutral-500">
                              <div>
                                <span>Stake Bet:</span>
                                <span className="block text-xs font-black text-neutral-800 font-mono mt-0.5">₹{bet.stake.toLocaleString()}</span>
                              </div>
                              <div className="text-right">
                                <span>Potential Profit:</span>
                                <span className="block text-xs font-black text-[#28C840] font-mono mt-0.5">₹{bet.potentialProfit.toLocaleString()}</span>
                              </div>
                            </div>

                            {/* Automatic Settlement Notice */}
                            {bet.status === 'LIVE' ? (
                              <div className="w-full h-9 bg-neutral-50 border border-neutral-100 rounded-xl mt-3 flex items-center justify-center gap-2 text-[10px] font-black text-neutral-500 uppercase tracking-wider">
                                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                                Match Live • Winner Awaiting Announcement...
                              </div>
                            ) : (
                              <div className="w-full h-9 bg-[#28C840]/10 border border-[#28C840]/20 rounded-xl mt-3 flex items-center justify-center gap-1.5 text-[10px] font-black text-[#28C840] uppercase tracking-wider">
                                <span>✓ Won & Auto-Paid into Wallet</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

        </main>
      </div>

      {/* 3. DYNAMIC BET SLIP */}
      <BetSlip
        selectedOdds={selectedOdds}
        walletBalance={user.walletBalance}
        onClearAll={() => setSelectedOdds([])}
        onRemoveSelection={(id) => setSelectedOdds(prev => prev.filter(o => o.id !== id))}
        onPlaceBet={(stake, totalOdds, potentialReturn) => 
          handlePlaceBet(sportTab, stake, totalOdds, potentialReturn, selectedOdds, () => setSelectedOdds([]))
        }
      />

      {/* 4. MOBILE BOTTOM TAB NAVIGATION BAR */}
      <div className="md:hidden fixed bottom-0 inset-x-0 h-16 bg-white border-t border-neutral-100 px-3.5 flex justify-between items-center z-30 select-none shadow-lg">
        {[
          { id: 'home', label: 'Home', icon: <Home className="w-4.5 h-4.5" /> },
          { id: 'bets', label: 'My Bets', icon: <Ticket className="w-4.5 h-4.5" />, badge: placedBets.filter(b => b.status === 'LIVE').length }
        ].map(tab => {
          const isTabActive = activeNav === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => { playClick(); setActiveNav(tab.id as any); }}
              className={`flex flex-col items-center justify-center flex-1 h-full cursor-pointer relative transition-colors ${
                isTabActive ? 'text-[#6C4CF7]' : 'text-neutral-400 hover:text-neutral-500'
              }`}
            >
              {isTabActive && (
                <motion.div 
                  layoutId="mobile-tab-glow"
                  className="absolute w-10 h-10 rounded-full bg-[#6C4CF7]/10 -z-10"
                />
              )}
              {tab.icon}
              {tab.badge && tab.badge > 0 ? (
                <span className="absolute top-2 right-6 bg-red-500 text-white font-mono text-[8px] w-4 h-4 rounded-full flex items-center justify-center font-black">
                  {tab.badge}
                </span>
              ) : null}
              <span className="text-[9px] font-black tracking-tight mt-1">{tab.label}</span>
            </button>
          );
        })}
      </div>

    </div>
  );
}
