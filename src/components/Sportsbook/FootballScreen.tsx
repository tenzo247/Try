import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ManCityLogoSVG, 
  LiverpoolLogoSVG, 
  PremierLeagueLogoSVG,
  SelectedBet 
} from './SportsbookTypes';
import { ChevronDown, ChevronRight, Trophy, RefreshCw } from 'lucide-react';
import { apiFetch } from '../../utils/api';

interface FootballScreenProps {
  selectedOdds: SelectedBet[];
  onToggleOdd: (oddObj: SelectedBet) => void;
}

export default function FootballScreen({ selectedOdds, onToggleOdd }: FootballScreenProps) {
  const [activeSubTab, setActiveSubTab] = useState<'all' | 'main' | 'goals' | 'player' | 'cards' | 'corners'>('all');
  const [liveContests, setLiveContests] = useState<any[]>([]);
  const [selectedMatchIndex, setSelectedMatchIndex] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);

  // Accordions open/close state
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    winner: true,
    btts: true,
    doubleChance: false,
    drawNoBet: false,
    overUnder: false,
  });

  const toggleSection = (section: string) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const fetchFootballMatches = async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/api/sportsbook/contests');
      const data = await res.json();
      if (data && data.status === 'ok') {
        const filtered = (data.contests || []).filter((c: any) => c.sport === 'football' && c.live);
        setLiveContests(filtered);
      }
    } catch (err) {
      console.error("Failed to load live football matches:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFootballMatches();
  }, []);

  const activeMatch = liveContests.length > 0 && selectedMatchIndex < liveContests.length 
    ? liveContests[selectedMatchIndex] 
    : null;

  if (!activeMatch) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-neutral-400 min-h-[400px]">
        <Trophy className="w-12 h-12 text-neutral-600 mb-3 stroke-[1.5]" />
        <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-200">No Live Football Matches</h3>
        <p className="text-xs text-neutral-500 mt-1 max-w-[280px]">
          There are currently no active football matches scheduled. Please check back later or add matches from the admin panel!
        </p>
        <button 
          onClick={fetchFootballMatches} 
          className="mt-4 px-4 py-2 bg-[#6C4CF7]/10 hover:bg-[#6C4CF7]/20 text-[#6C4CF7] text-xs font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh
        </button>
      </div>
    );
  }

  const isSelected = (id: string) => selectedOdds.some(o => o.id === id);

  const handleOddClick = (id: string, selection: string, marketName: string, odd: number) => {
    onToggleOdd({
      id: `${activeMatch.id}-${id}`,
      selection,
      marketName,
      odd,
      sport: 'football',
      matchName: activeMatch.matchName
    });
  };

  const renderTeamLogo = (teamName: string) => {
    const norm = (teamName || '').trim().toUpperCase();
    if (norm === 'MANCHESTER CITY' || norm === 'MAN CITY' || norm === 'MC') return <ManCityLogoSVG />;
    if (norm === 'LIVERPOOL' || norm === 'LIV') return <LiverpoolLogoSVG />;

    // Generate gradient initials badge
    let hash = 0;
    for (let i = 0; i < norm.length; i++) {
      hash = norm.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = Math.abs(hash % 360);
    const color1 = `hsl(${hue}, 85%, 60%)`;
    const color2 = `hsl(${(hue + 45) % 360}, 90%, 45%)`;

    return (
      <div 
        className="w-12 h-12 rounded-full shadow-md border-2 border-white flex items-center justify-center font-black text-white text-xs tracking-tighter"
        style={{ background: `linear-gradient(135deg, ${color1}, ${color2})` }}
      >
        {norm.slice(0, 3)}
      </div>
    );
  };

  return (
    <div className="flex-1 flex flex-col overflow-y-auto no-scrollbar pb-32">
      
      {/* 0. MATCH PICKER (If multiple live matches) */}
      {liveContests.length > 1 && (
        <div className="mx-4 mt-2 mb-1 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          <span className="text-[10px] font-black text-[#FF5C8A] uppercase tracking-wider shrink-0 bg-[#FF5C8A]/10 px-2.5 py-1 rounded-md">Live Matches:</span>
          {liveContests.map((m, idx) => (
            <button
              key={m.id}
              onClick={() => setSelectedMatchIndex(idx)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-tight whitespace-nowrap transition-all border cursor-pointer ${
                idx === selectedMatchIndex 
                  ? 'bg-[#FF5C8A] border-[#FF5C8A] text-white shadow-sm' 
                  : 'bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50'
              }`}
            >
              ⚽ {m.matchName}
            </button>
          ))}
        </div>
      )}

      {/* A. Large Premium Hero Card */}
      <div className="relative mx-4 mt-3 rounded-[26px] overflow-hidden shadow-[0_12px_30px_rgba(255,92,138,0.12)] bg-[#03080F] border border-[#FF5C8A]/10 text-white select-none">
        
        {/* Background Football Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-30 blur-[0.5px] scale-105"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?q=80&w=600&auto=format&fit=crop')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#3D195B]/20 via-[#03080F]/90 to-[#03080F]" />

        {/* Content Overlay */}
        <div className="relative p-5 flex flex-col justify-between min-h-[220px] z-10">
          
          {/* Header Row */}
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/15">
              <PremierLeagueLogoSVG />
              <span className="text-[10px] font-black uppercase tracking-wider text-white">
                {activeMatch.leagueName || "Premier League"}
              </span>
            </div>
            
            {/* Live Indicator + Timer */}
            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-1 bg-[#FF5C8A] px-2.5 py-1 rounded-l-full text-[10px] font-extrabold tracking-wider text-white shadow-[0_0_12px_rgba(255,92,138,0.4)]">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                <span>LIVE</span>
              </div>
              {activeMatch.liveMinute && (
                <div className="bg-[#FF5C8A]/10 border-y border-r border-[#FF5C8A]/30 px-2.5 py-1 rounded-r-full text-[10px] font-extrabold text-[#FF5C8A] font-mono animate-pulse">
                  {activeMatch.liveMinute}
                </div>
              )}
            </div>
          </div>

          {/* Core Scoreboard Display */}
          <div className="flex items-center justify-between my-3 px-1">
            
            {/* Team 1 (HOME) */}
            <div className="flex flex-col items-center flex-1">
              <div className="relative group transition-transform active:scale-95 duration-200">
                <div className="absolute inset-0 bg-[#4AA8FF]/20 rounded-full blur-md" />
                <div className="relative z-10">
                  {renderTeamLogo(activeMatch.team1)}
                </div>
              </div>
              <span className="text-[10px] font-black tracking-wider uppercase text-white/90 text-center mt-2.5 h-6 leading-tight max-w-[95px] truncate">
                {activeMatch.team1}
              </span>
            </div>

            {/* Score Numbers */}
            <div className="flex flex-col items-center px-4">
              <span className="text-3xl font-black font-mono tracking-tight text-white drop-shadow-md">
                {activeMatch.team1Score || '0'} - {activeMatch.team2Score || '0'}
              </span>
            </div>

            {/* Team 2 (AWAY) */}
            <div className="flex flex-col items-center flex-1">
              <div className="relative group transition-transform active:scale-95 duration-200">
                <div className="absolute inset-0 bg-[#FF5C8A]/20 rounded-full blur-md" />
                <div className="relative z-10">
                  {renderTeamLogo(activeMatch.team2)}
                </div>
              </div>
              <span className="text-[10px] font-black tracking-wider uppercase text-white/90 text-center mt-2.5 h-6 leading-tight max-w-[95px] truncate">
                {activeMatch.team2}
              </span>
            </div>

          </div>

          {/* Detailed Match Statistics Progress Bars */}
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-3.5 space-y-2 shadow-inner text-[9px] font-bold text-white">
            
            {/* Possession */}
            <div className="space-y-1">
              <div className="flex justify-between">
                <span>POSSESSION</span>
                <span className="font-mono text-[#4AA8FF]">54% <span className="text-white/40 font-sans mx-1">vs</span> <span className="text-[#FF5C8A]">46%</span></span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden flex">
                <div className="h-full bg-[#4AA8FF]" style={{ width: '54%' }} />
                <div className="h-full bg-[#FF5C8A]" style={{ width: '46%' }} />
              </div>
            </div>

            {/* Stats Row 2 Column */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 pt-1 border-t border-white/5">
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span>SHOTS</span>
                  <span className="font-mono">8 - 6</span>
                </div>
                <div className="h-1 rounded-full bg-white/10 overflow-hidden flex">
                  <div className="h-full bg-[#4AA8FF]" style={{ width: '58%' }} />
                  <div className="h-full bg-[#FF5C8A]" style={{ width: '42%' }} />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between">
                  <span>CORNERS</span>
                  <span className="font-mono">4 - 3</span>
                </div>
                <div className="h-1 rounded-full bg-white/10 overflow-hidden flex">
                  <div className="h-full bg-[#4AA8FF]" style={{ width: '57%' }} />
                  <div className="h-full bg-[#FF5C8A]" style={{ width: '43%' }} />
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* B. Markets Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar px-4 py-2 select-none">
        {[
          { id: 'all', label: 'All Markets', icon: '⚽' },
          { id: 'main', label: 'Main Bets', icon: '⚡' },
          { id: 'goals', label: 'Goals', icon: '🎯' },
          { id: 'player', label: 'Player Special', icon: '👤' },
        ].map(sub => {
          const isActive = activeSubTab === sub.id;
          return (
            <button
              key={sub.id}
              onClick={() => setActiveSubTab(sub.id as any)}
              className={`relative flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black tracking-tight whitespace-nowrap border transition-all duration-250 cursor-pointer ${
                isActive 
                  ? 'bg-white border-[#FF5C8A] text-[#FF5C8A] shadow-[0_4px_12px_rgba(255,92,138,0.08)]' 
                  : 'bg-white border-neutral-100 hover:border-neutral-200 text-neutral-500'
              }`}
            >
              <span>{sub.icon}</span>
              <span>{sub.label}</span>
              {isActive && (
                <span className="absolute bottom-0 inset-x-4 h-[2px] bg-[#FF5C8A] rounded-full" />
              )}
            </button>
          );
        })}
      </div>

      {/* C. Dynamic Views Content */}
      <div className="px-4 mt-2">
        <AnimatePresence mode="wait">
          
          {activeSubTab === 'all' && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              className="space-y-3.5"
            >
              
              {/* 1. MATCH WINNER */}
              <div className="bg-white rounded-[22px] border border-neutral-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] overflow-hidden">
                <button 
                  onClick={() => toggleSection('winner')}
                  className="w-full px-4 py-3.5 flex items-center justify-between text-left border-b border-neutral-50"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-base">🏆</span>
                    <span className="text-xs font-extrabold text-neutral-800 tracking-tight">Match Winner</span>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-neutral-400 transition-transform duration-300 ${openSections.winner ? 'rotate-180' : ''}`} />
                </button>

                {openSections.winner && (
                  <div className="p-3.5 grid grid-cols-3 gap-2.5">
                    
                    {/* Team 1 Home Slot */}
                    <button
                      onClick={() => handleOddClick('fb-win-mcy', activeMatch.team1, 'Match Winner', activeMatch.team1Odds || 1.60)}
                      className={`relative flex flex-col items-center justify-center py-3 px-2 rounded-xl border transition-all active:scale-[0.98] cursor-pointer ${
                        isSelected(`${activeMatch.id}-fb-win-mcy`)
                          ? 'bg-[#FF5C8A]/5 border-[#FF5C8A] text-[#FF5C8A] shadow-[0_4px_12px_rgba(255,92,138,0.1)]'
                          : 'bg-[#FAFAFA] border-neutral-100 hover:border-neutral-200 text-neutral-600'
                      }`}
                    >
                      <span className="text-[10px] font-bold text-neutral-500 mb-1 leading-none truncate max-w-[80px]">
                        {activeMatch.team1}
                      </span>
                      <span className="text-xs font-black font-mono">
                        {(activeMatch.team1Odds || 1.60).toFixed(2)}
                      </span>
                    </button>

                    {/* Draw Slot */}
                    <button
                      onClick={() => handleOddClick('fb-win-drw', 'Draw', 'Match Winner', activeMatch.drawOdds || 3.90)}
                      className={`relative flex flex-col items-center justify-center py-3 px-2 rounded-xl border transition-all active:scale-[0.98] cursor-pointer ${
                        isSelected(`${activeMatch.id}-fb-win-drw`)
                          ? 'bg-[#FF5C8A]/5 border-[#FF5C8A] text-[#FF5C8A] shadow-[0_4px_12px_rgba(255,92,138,0.1)]'
                          : 'bg-[#FAFAFA] border-neutral-100 hover:border-neutral-200 text-neutral-600'
                      }`}
                    >
                      <span className="text-[10px] font-bold text-neutral-500 mb-1 leading-none">Draw</span>
                      <span className="text-xs font-black font-mono text-[#FFC857]">
                        {(activeMatch.drawOdds || 3.90).toFixed(2)}
                      </span>
                    </button>

                    {/* Team 2 Away Slot */}
                    <button
                      onClick={() => handleOddClick('fb-win-liv', activeMatch.team2, 'Match Winner', activeMatch.team2Odds || 5.50)}
                      className={`relative flex flex-col items-center justify-center py-3 px-2 rounded-xl border transition-all active:scale-[0.98] cursor-pointer ${
                        isSelected(`${activeMatch.id}-fb-win-liv`)
                          ? 'bg-[#FF5C8A]/5 border-[#FF5C8A] text-[#FF5C8A] shadow-[0_4px_12px_rgba(255,92,138,0.1)]'
                          : 'bg-[#FAFAFA] border-neutral-100 hover:border-neutral-200 text-neutral-600'
                      }`}
                    >
                      <span className="text-[10px] font-bold text-neutral-500 mb-1 leading-none truncate max-w-[80px]">
                        {activeMatch.team2}
                      </span>
                      <span className="text-xs font-black font-mono text-[#FF5C8A]">
                        {(activeMatch.team2Odds || 5.50).toFixed(2)}
                      </span>
                    </button>

                  </div>
                )}
              </div>

              {/* 2. BOTH TEAMS TO SCORE */}
              <div className="bg-white rounded-[22px] border border-neutral-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] overflow-hidden">
                <button 
                  onClick={() => toggleSection('btts')}
                  className="w-full px-4 py-3.5 flex items-center justify-between text-left border-b border-neutral-50"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-base">🎯</span>
                    <span className="text-xs font-extrabold text-neutral-800 tracking-tight">Both Teams To Score</span>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-neutral-400 transition-transform duration-300 ${openSections.btts ? 'rotate-180' : ''}`} />
                </button>

                {openSections.btts && (
                  <div className="p-3.5 grid grid-cols-2 gap-3">
                    <button
                      onClick={() => handleOddClick('fb-btts-yes', 'Yes', 'Both Teams To Score', 1.70)}
                      className={`flex items-center justify-between p-3.5 rounded-xl border transition-all active:scale-[0.98] cursor-pointer ${
                        isSelected(`${activeMatch.id}-fb-btts-yes`)
                          ? 'bg-[#FF5C8A]/5 border-[#FF5C8A] text-[#FF5C8A] shadow-[0_4px_12px_rgba(255,92,138,0.1)]'
                          : 'bg-[#FAFAFA] border-neutral-100 hover:border-neutral-200 text-neutral-600'
                      }`}
                    >
                      <span className="text-xs font-extrabold text-neutral-500">Yes</span>
                      <span className="text-xs font-black font-mono text-[#28C840]">1.70</span>
                    </button>

                    <button
                      onClick={() => handleOddClick('fb-btts-no', 'No', 'Both Teams To Score', 2.10)}
                      className={`flex items-center justify-between p-3.5 rounded-xl border transition-all active:scale-[0.98] cursor-pointer ${
                        isSelected(`${activeMatch.id}-fb-btts-no`)
                          ? 'bg-[#FF5C8A]/5 border-[#FF5C8A] text-[#FF5C8A] shadow-[0_4px_12px_rgba(255,92,138,0.1)]'
                          : 'bg-[#FAFAFA] border-neutral-100 hover:border-neutral-200 text-neutral-600'
                      }`}
                    >
                      <span className="text-xs font-extrabold text-neutral-500">No</span>
                      <span className="text-xs font-black font-mono text-[#FF5C8A]">2.10</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Other Accordions */}
              {[
                { id: 'overUnder', label: 'Over/Under Goals', desc: 'Forecast if total match goals exceed or fall below line values' },
                { id: 'correctScore', label: 'Correct Score', desc: 'Precise final full-time scoreline predictions' },
              ].map(sec => {
                const isOpen = openSections[sec.id];
                return (
                  <div key={sec.id} className="bg-white rounded-[22px] border border-neutral-100 shadow-[0_4px_20px_rgba(0,0,0,0.015)] overflow-hidden transition-all">
                    <button 
                      onClick={() => toggleSection(sec.id)}
                      className="w-full px-4 py-3.5 flex items-center justify-between text-left"
                    >
                      <span className="text-xs font-extrabold text-neutral-800 tracking-tight">{sec.label}</span>
                      <ChevronRight className={`w-4 h-4 text-neutral-400 transition-transform duration-250 ${isOpen ? 'rotate-90 text-[#FF5C8A]' : ''}`} />
                    </button>
                    
                    {isOpen && (
                      <div className="px-4 pb-4 pt-1.5 border-t border-neutral-50/50">
                        <p className="text-[10px] text-neutral-400 font-medium leading-relaxed mb-3">{sec.desc}</p>
                        
                        {sec.id === 'overUnder' ? (
                          <div className="grid grid-cols-2 gap-2.5">
                            <button 
                              onClick={() => handleOddClick('fb-ou-over', 'Over 2.5', 'Over/Under Goals', 1.95)}
                              className={`p-3 rounded-xl border flex items-center justify-between text-xs font-black cursor-pointer transition-all ${
                                isSelected(`${activeMatch.id}-fb-ou-over`) ? 'bg-[#FF5C8A]/5 border-[#FF5C8A] text-[#FF5C8A]' : 'bg-[#FAFAFA] border-neutral-100 hover:border-neutral-200'
                              }`}
                            >
                              <span className="text-neutral-500 font-bold">Over 2.5</span>
                              <span className="font-mono text-[#28C840]">1.95</span>
                            </button>
                            <button 
                              onClick={() => handleOddClick('fb-ou-under', 'Under 2.5', 'Over/Under Goals', 1.80)}
                              className={`p-3 rounded-xl border flex items-center justify-between text-xs font-black cursor-pointer transition-all ${
                                isSelected(`${activeMatch.id}-fb-ou-under`) ? 'bg-[#FF5C8A]/5 border-[#FF5C8A] text-[#FF5C8A]' : 'bg-[#FAFAFA] border-neutral-100 hover:border-neutral-200'
                              }`}
                            >
                              <span className="text-neutral-500 font-bold">Under 2.5</span>
                              <span className="font-mono text-[#FF5C8A]">1.80</span>
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between p-3.5 bg-neutral-50 rounded-xl border border-dashed border-neutral-200">
                            <span className="text-[10px] font-bold text-neutral-400">Detailed odds updating in real-time...</span>
                            <span className="text-[9px] bg-neutral-200 text-neutral-600 px-2 py-0.5 rounded-full font-bold">LIVE</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

            </motion.div>
          )}

          {activeSubTab !== 'all' && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-[22px] border border-neutral-100 p-8 shadow-sm text-center"
            >
              <div className="text-3xl">⚽</div>
              <h4 className="text-xs font-black text-neutral-400 mt-3 uppercase tracking-wider">Filtered Markets</h4>
              <p className="text-[11px] text-neutral-400 mt-1.5 max-w-[240px] mx-auto leading-relaxed">
                Specific odds for "{activeSubTab.toUpperCase()}" category are updated on the live feed. Tap "All Markets" to see active lines.
              </p>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

    </div>
  );
}
