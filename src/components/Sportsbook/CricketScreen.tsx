import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  IndiaFlagSVG, 
  AustraliaFlagSVG, 
  IccWorldCupLogoSVG,
  SelectedBet 
} from './SportsbookTypes';
import { ChevronDown, ChevronRight, Sparkles, Trophy, RefreshCw } from 'lucide-react';
import { apiFetch } from '../../utils/api';

interface CricketScreenProps {
  selectedOdds: SelectedBet[];
  onToggleOdd: (oddObj: SelectedBet) => void;
}

export default function CricketScreen({ selectedOdds, onToggleOdd }: CricketScreenProps) {
  const [activeSubTab, setActiveSubTab] = useState<'markets' | 'fantasy' | 'scorecard' | 'commentary' | 'stats'>('markets');
  const [liveContests, setLiveContests] = useState<any[]>([]);
  const [selectedMatchIndex, setSelectedMatchIndex] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);

  // Accordions open/close state
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    winner: true,
    overRuns: true,
    nextBall: true,
    totalSixes: false,
    partnership: false,
    playerRuns: false,
    playerBoundaries: false,
  });

  const toggleSection = (section: string) => {
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const fetchCricketMatches = async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/api/sportsbook/contests');
      const data = await res.json();
      if (data && data.status === 'ok') {
        // filter only live cricket contests
        const filtered = (data.contests || []).filter((c: any) => c.sport === 'cricket' && c.live);
        setLiveContests(filtered);
      }
    } catch (err) {
      console.error("Failed to load live cricket matches:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCricketMatches();
  }, []);

  // Determine active match
  const activeMatch = liveContests.length > 0 && selectedMatchIndex < liveContests.length 
    ? liveContests[selectedMatchIndex] 
    : null;

  if (!activeMatch) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-neutral-400 min-h-[400px]">
        <Trophy className="w-12 h-12 text-neutral-600 mb-3 stroke-[1.5]" />
        <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-200">No Live Cricket Matches</h3>
        <p className="text-xs text-neutral-500 mt-1 max-w-[280px]">
          There are currently no active cricket matches scheduled. Please check back later or add matches from the admin panel!
        </p>
        <button 
          onClick={fetchCricketMatches} 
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
      id: `${activeMatch.id}-${id}`, // unique id bound to match
      selection,
      marketName,
      odd,
      sport: 'cricket',
      matchName: activeMatch.matchName
    });
  };

  const renderTeamFlag = (teamName: string) => {
    const norm = (teamName || '').trim().toUpperCase();
    if (norm === 'INDIA' || norm === 'IND') return <IndiaFlagSVG />;
    if (norm === 'AUSTRALIA' || norm === 'AUS') return <AustraliaFlagSVG />;

    // Elegant fallback avatar badge
    let hash = 0;
    for (let i = 0; i < norm.length; i++) {
      hash = norm.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = Math.abs(hash % 360);
    const color1 = `hsl(${hue}, 85%, 60%)`;
    const color2 = `hsl(${(hue + 45) % 360}, 90%, 45%)`;

    return (
      <div 
        className="w-12 h-12 rounded-full shadow-md border-2 border-white/80 flex items-center justify-center font-black text-white text-xs tracking-tighter"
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
          <span className="text-[10px] font-black text-[#6C4CF7] uppercase tracking-wider shrink-0 bg-[#6C4CF7]/10 px-2.5 py-1 rounded-md">Live Matches:</span>
          {liveContests.map((m, idx) => (
            <button
              key={m.id}
              onClick={() => setSelectedMatchIndex(idx)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-tight whitespace-nowrap transition-all border cursor-pointer ${
                idx === selectedMatchIndex 
                  ? 'bg-[#6C4CF7] border-[#6C4CF7] text-white shadow-sm' 
                  : 'bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50'
              }`}
            >
              🏏 {m.matchName}
            </button>
          ))}
        </div>
      )}

      {/* A. Large Premium Hero Card */}
      <div className="relative mx-4 mt-3 rounded-[26px] overflow-hidden shadow-[0_12px_30px_rgba(108,76,247,0.15)] bg-[#0A051D] border border-[#6C4CF7]/20 text-white select-none">
        
        {/* Background Sports Image */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-40 blur-[0.5px] scale-105"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1531415080290-bc9854503f37?q=80&w=600&auto=format&fit=crop')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#6C4CF7]/25 via-[#0A051D]/80 to-[#0A051D]" />

        {/* Floating elements inside hero card */}
        <div className="relative p-5 flex flex-col justify-between h-56 z-10">
          
          {/* Header row in hero */}
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/15">
              <IccWorldCupLogoSVG />
              <span className="text-[10px] font-black uppercase tracking-wider text-white">
                {activeMatch.leagueName || "ICC World Cup"}
              </span>
            </div>
            
            {/* Pulsing red live badge */}
            <div className="flex items-center gap-1.5 bg-[#FF5C8A] px-3 py-1 rounded-full text-[10px] font-extrabold tracking-widest text-white shadow-[0_0_12px_rgba(255,92,138,0.5)]">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
              <span>LIVE</span>
            </div>
          </div>

          {/* Core Scoreboard Row with Flag Circles */}
          <div className="flex items-center justify-between my-2">
            
            {/* Team 1: HOME */}
            <div className="flex flex-col items-center flex-1">
              <div className="relative group transition-transform active:scale-95 duration-200">
                <div className="absolute inset-0 bg-[#6C4CF7]/30 rounded-full blur-md" />
                <div className="relative z-10">
                  {renderTeamFlag(activeMatch.team1)}
                </div>
              </div>
              <span className="text-xs font-black tracking-widest uppercase text-white mt-2 max-w-[100px] text-center truncate">
                {activeMatch.team1}
              </span>
              <span className="text-lg font-black font-mono leading-none mt-1">
                {activeMatch.team1Score || '0'}
              </span>
              {activeMatch.team1Overs && (
                <span className="text-[9px] font-bold text-white/50 mt-0.5">{activeMatch.team1Overs}</span>
              )}
            </div>

            {/* VS divider */}
            <div className="flex flex-col items-center px-2">
              <span className="text-sm font-black italic tracking-wider text-[#FFC857] drop-shadow-md">VS</span>
            </div>

            {/* Team 2: AWAY */}
            <div className="flex flex-col items-center flex-1">
              <div className="relative group transition-transform active:scale-95 duration-200">
                <div className="absolute inset-0 bg-[#4AA8FF]/20 rounded-full blur-md" />
                <div className="relative z-10">
                  {renderTeamFlag(activeMatch.team2)}
                </div>
              </div>
              <span className="text-xs font-black tracking-widest uppercase text-white mt-2 max-w-[100px] text-center truncate">
                {activeMatch.team2}
              </span>
              <span className="text-lg font-black font-mono leading-none mt-1">
                {activeMatch.team2Score || '0'}
              </span>
              {activeMatch.team2Overs && (
                <span className="text-[9px] font-bold text-white/50 mt-0.5">{activeMatch.team2Overs}</span>
              )}
            </div>

          </div>

          {/* Bottom Statistics Glass Card */}
          <div className="bg-white/10 backdrop-blur-xl border border-white/15 rounded-2xl p-2.5 grid grid-cols-3 gap-1 shadow-inner text-center">
            <div>
              <span className="text-[8px] uppercase tracking-wider text-white/50 block font-bold">CRR</span>
              <span className="text-xs font-extrabold font-mono text-[#28C840] mt-0.5 block">
                {activeMatch.crr || '-'}
              </span>
            </div>
            <div className="border-x border-white/10">
              <span className="text-[8px] uppercase tracking-wider text-white/50 block font-bold">REQUIRED RR</span>
              <span className="text-xs font-extrabold font-mono text-[#FFC857] mt-0.5 block">
                {activeMatch.requiredRr || '-'}
              </span>
            </div>
            <div>
              <span className="text-[8px] uppercase tracking-wider text-white/50 block font-bold">TARGET</span>
              <span className="text-xs font-extrabold font-mono text-[#4AA8FF] mt-0.5 block">
                {activeMatch.target || '-'}
              </span>
            </div>
          </div>

        </div>
      </div>

      {/* Subtext below hero */}
      {activeMatch.subtext && (
        <div className="text-center mt-2.5 mb-2 px-4">
          <span className="text-[11px] font-extrabold text-[#6C4CF7] tracking-wide bg-[#6C4CF7]/10 px-4 py-1.5 rounded-full inline-block">
            📢 {activeMatch.subtext}
          </span>
        </div>
      )}

      {/* B. Quick Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar px-4 py-2 select-none">
        {[
          { id: 'markets', label: 'Top Markets', icon: '🔥' },
          { id: 'fantasy', label: 'Fantasy', icon: '🏆', badge: 'NEW' },
          { id: 'scorecard', label: 'Scorecard', icon: '📊' },
          { id: 'commentary', label: 'Commentary', icon: '💬' },
          { id: 'stats', label: 'Player Stats', icon: '👥' },
        ].map(sub => {
          const isActive = activeSubTab === sub.id;
          return (
            <button
              key={sub.id}
              onClick={() => setActiveSubTab(sub.id as any)}
              className={`relative flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black tracking-tight whitespace-nowrap border transition-all duration-250 cursor-pointer ${
                isActive 
                  ? 'bg-white border-[#6C4CF7] text-[#6C4CF7] shadow-[0_4px_12px_rgba(108,76,247,0.08)]' 
                  : 'bg-white border-neutral-100 hover:border-neutral-200 text-neutral-500'
              }`}
            >
              <span>{sub.icon}</span>
              <span>{sub.label}</span>
              {sub.badge && (
                <span className="bg-[#6C4CF7] text-white text-[7px] font-black px-1 py-0.2 rounded-md animate-pulse ml-0.5">
                  {sub.badge}
                </span>
              )}
              {isActive && (
                <span className="absolute bottom-0 inset-x-4 h-[2px] bg-[#6C4CF7] rounded-full" />
              )}
            </button>
          );
        })}
      </div>

      {/* C. Dynamic Views Content */}
      <div className="px-4 mt-2">
        <AnimatePresence mode="wait">
          
          {activeSubTab === 'markets' && (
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
                  <div className="p-3.5 grid grid-cols-2 gap-3">
                    {/* India Slot */}
                    <button
                      onClick={() => handleOddClick('cri-win-ind', activeMatch.team1, 'Match Winner', activeMatch.team1Odds || 1.82)}
                      className={`relative flex items-center justify-between p-4 rounded-xl border transition-all active:scale-[0.98] cursor-pointer ${
                        isSelected(`${activeMatch.id}-cri-win-ind`)
                          ? 'bg-[#6C4CF7]/5 border-[#6C4CF7] text-[#6C4CF7] shadow-[0_4px_12px_rgba(108,76,247,0.1)]'
                          : 'bg-[#FAFAFA] border-neutral-100 hover:border-neutral-200 text-neutral-600'
                      }`}
                    >
                      <div className="flex flex-col text-left">
                        <span className="text-[10px] font-bold opacity-60">To Win</span>
                        <span className="text-xs font-black truncate max-w-[80px]">{activeMatch.team1}</span>
                      </div>
                      <span className="text-sm font-black font-mono">
                        {(activeMatch.team1Odds || 1.82).toFixed(2)}
                      </span>
                      {isSelected(`${activeMatch.id}-cri-win-ind`) && (
                        <div className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[#6C4CF7]" />
                      )}
                    </button>

                    {/* Australia Slot */}
                    <button
                      onClick={() => handleOddClick('cri-win-aus', activeMatch.team2, 'Match Winner', activeMatch.team2Odds || 2.05)}
                      className={`relative flex items-center justify-between p-4 rounded-xl border transition-all active:scale-[0.98] cursor-pointer ${
                        isSelected(`${activeMatch.id}-cri-win-aus`)
                          ? 'bg-[#6C4CF7]/5 border-[#6C4CF7] text-[#6C4CF7] shadow-[0_4px_12px_rgba(108,76,247,0.1)]'
                          : 'bg-[#FAFAFA] border-neutral-100 hover:border-neutral-200 text-neutral-600'
                      }`}
                    >
                      <div className="flex flex-col text-left">
                        <span className="text-[10px] font-bold opacity-60">To Win</span>
                        <span className="text-xs font-black truncate max-w-[80px]">{activeMatch.team2}</span>
                      </div>
                      <span className="text-sm font-black font-mono text-[#FF5C8A]">
                        {(activeMatch.team2Odds || 2.05).toFixed(2)}
                      </span>
                      {isSelected(`${activeMatch.id}-cri-win-aus`) && (
                        <div className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-[#6C4CF7]" />
                      )}
                    </button>
                  </div>
                )}
              </div>

              {/* 2. NEXT OVER RUNS */}
              <div className="bg-white rounded-[22px] border border-neutral-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] overflow-hidden">
                <button 
                  onClick={() => toggleSection('overRuns')}
                  className="w-full px-4 py-3.5 flex items-center justify-between text-left border-b border-neutral-50"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-base">🏏</span>
                    <span className="text-xs font-extrabold text-neutral-800 tracking-tight">Next Over Runs</span>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-neutral-400 transition-transform duration-300 ${openSections.overRuns ? 'rotate-180' : ''}`} />
                </button>

                {openSections.overRuns && (
                  <div className="p-3.5 grid grid-cols-4 gap-2">
                    {[
                      { id: 'cri-over-05', selection: '0-5 Runs', odd: 2.40 },
                      { id: 'cri-over-69', selection: '6-9 Runs', odd: 1.90 },
                      { id: 'cri-over-1014', selection: '10-14 Runs', odd: 3.35 },
                      { id: 'cri-over-15', selection: '15+ Runs', odd: 6.25 }
                    ].map(item => (
                      <button
                        key={item.id}
                        onClick={() => handleOddClick(item.id, item.selection, 'Next Over Runs', item.odd)}
                        className={`flex flex-col items-center justify-center p-2.5 rounded-xl border transition-all active:scale-[0.98] cursor-pointer ${
                          isSelected(`${activeMatch.id}-${item.id}`)
                            ? 'bg-[#6C4CF7]/5 border-[#6C4CF7] text-[#6C4CF7] shadow-[0_4px_12px_rgba(108,76,247,0.1)]'
                            : 'bg-[#FAFAFA] border-neutral-100 hover:border-neutral-200 text-neutral-600'
                        }`}
                      >
                        <span className="text-[10px] font-bold text-neutral-500 leading-none mb-1.5">{item.selection.split(' ')[0]}</span>
                        <span className="text-xs font-black font-mono text-[#6C4CF7]">{item.odd.toFixed(2)}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* 3. NEXT BALL */}
              <div className="bg-white rounded-[22px] border border-neutral-100 shadow-[0_4px_20px_rgba(0,0,0,0.02)] overflow-hidden">
                <button 
                  onClick={() => toggleSection('nextBall')}
                  className="w-full px-4 py-3.5 flex items-center justify-between text-left border-b border-neutral-50"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-base">☄️</span>
                    <span className="text-xs font-extrabold text-neutral-800 tracking-tight">Next Ball Outcomes</span>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-neutral-400 transition-transform duration-300 ${openSections.nextBall ? 'rotate-180' : ''}`} />
                </button>

                {openSections.nextBall && (
                  <div className="p-3.5 overflow-x-auto no-scrollbar flex gap-2">
                    {[
                      { id: 'cri-ball-dot', label: 'Dot', odd: 6.00, color: 'text-amber-500' },
                      { id: 'cri-ball-1', label: '1 Run', odd: 2.70, color: 'text-emerald-500' },
                      { id: 'cri-ball-2', label: '2 Runs', odd: 3.10, color: 'text-blue-500' },
                      { id: 'cri-ball-3', label: '3 Runs', odd: 4.20, color: 'text-[#6C4CF7]' },
                      { id: 'cri-ball-4', label: '4 Runs', odd: 5.60, color: 'text-purple-500' },
                      { id: 'cri-ball-6', label: '6 Runs', odd: 6.60, color: 'text-amber-600' },
                      { id: 'cri-ball-w', label: 'Wicket', odd: 9.25, color: 'text-[#FF5C8A]' }
                    ].map(ball => (
                      <button
                        key={ball.id}
                        onClick={() => handleOddClick(ball.id, ball.label, 'Next Ball', ball.odd)}
                        className={`flex-shrink-0 flex flex-col items-center justify-center w-14 py-3.5 rounded-xl border transition-all active:scale-[0.98] cursor-pointer ${
                          isSelected(`${activeMatch.id}-${ball.id}`)
                            ? 'bg-[#6C4CF7]/5 border-[#6C4CF7] text-[#6C4CF7] shadow-[0_4px_12px_rgba(108,76,247,0.1)]'
                            : 'bg-[#FAFAFA] border-neutral-100 hover:border-neutral-200 text-neutral-600'
                        }`}
                      >
                        <span className="text-[9px] font-extrabold tracking-tight mb-1">{ball.label.split(' ')[0]}</span>
                        <span className={`text-xs font-black font-mono ${ball.color}`}>{ball.odd.toFixed(2)}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Accordions for More Sections */}
              {[
                { id: 'totalSixes', label: 'Total Sixes', desc: 'Predicted total match sixes to be scored' },
                { id: 'partnership', label: 'Highest Opening Partnership', desc: 'Team to score the highest first wicket partnership' },
                { id: 'playerRuns', label: 'Player Runs Over/Under', desc: 'Individual batsman runs forecasts' },
                { id: 'playerBoundaries', label: 'Player Boundaries', desc: 'Bets on total fours or sixes per batsman' },
              ].map(sec => {
                const isOpen = openSections[sec.id];
                return (
                  <div key={sec.id} className="bg-white rounded-[22px] border border-neutral-100 shadow-[0_4px_20px_rgba(0,0,0,0.015)] overflow-hidden transition-all">
                    <button 
                      onClick={() => toggleSection(sec.id)}
                      className="w-full px-4 py-3.5 flex items-center justify-between text-left"
                    >
                      <span className="text-xs font-extrabold text-neutral-800 tracking-tight">{sec.label}</span>
                      <ChevronRight className={`w-4 h-4 text-neutral-400 transition-transform duration-250 ${isOpen ? 'rotate-90 text-[#6C4CF7]' : ''}`} />
                    </button>
                    
                    {isOpen && (
                      <div className="px-4 pb-4 pt-1.5 border-t border-neutral-50/50">
                        <p className="text-[10px] text-neutral-400 font-medium leading-relaxed mb-3">{sec.desc}</p>
                        
                        {sec.id === 'totalSixes' ? (
                           <div className="grid grid-cols-2 gap-2.5">
                             <button 
                               onClick={() => handleOddClick('cri-six-over', 'Over 1.5', 'Total Sixes', 1.90)}
                               className={`p-3 rounded-xl border flex items-center justify-between text-xs font-black cursor-pointer transition-all ${
                                 isSelected(`${activeMatch.id}-cri-six-over`) ? 'bg-[#6C4CF7]/5 border-[#6C4CF7] text-[#6C4CF7]' : 'bg-[#FAFAFA] border-neutral-100 hover:border-neutral-200'
                               }`}
                             >
                               <span className="text-neutral-500 font-bold">Over 1.5</span>
                               <span className="font-mono text-[#28C840]">1.90</span>
                             </button>
                             <button 
                               onClick={() => handleOddClick('cri-six-under', 'Under 1.5', 'Total Sixes', 1.85)}
                               className={`p-3 rounded-xl border flex items-center justify-between text-xs font-black cursor-pointer transition-all ${
                                 isSelected(`${activeMatch.id}-cri-six-under`) ? 'bg-[#6C4CF7]/5 border-[#6C4CF7] text-[#6C4CF7]' : 'bg-[#FAFAFA] border-neutral-100 hover:border-neutral-200'
                               }`}
                             >
                               <span className="text-neutral-500 font-bold">Under 1.5</span>
                               <span className="font-mono text-[#FF5C8A]">1.85</span>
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

          {activeSubTab === 'fantasy' && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-[22px] border border-neutral-100 p-5 shadow-sm text-center"
            >
              <div className="w-14 h-14 rounded-2xl bg-[#6C4CF7]/10 text-[#6C4CF7] flex items-center justify-center text-xl mx-auto mb-3">
                🏆
              </div>
              <h4 className="text-sm font-black text-neutral-900 tracking-tight">ADANI CASINO Fantasy League</h4>
              <p className="text-xs text-neutral-500 mt-1.5 leading-relaxed max-w-[280px] mx-auto">
                Draft your premium 11-player squad now! Join mega prize pools starting at just <span className="font-bold text-[#6C4CF7]">₹250</span>.
              </p>
              <button className="mt-4 px-6 h-10 bg-gradient-to-r from-[#6C4CF7] to-[#4AA8FF] text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-md cursor-pointer hover:brightness-105 active:scale-95 transition-all">
                Enter Arena
              </button>
            </motion.div>
          )}

          {activeSubTab === 'scorecard' && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-[22px] border border-neutral-100 p-4 shadow-sm text-left space-y-3.5"
            >
              <div className="flex justify-between items-center pb-2 border-b border-neutral-100">
                <span className="text-xs font-black text-neutral-800 uppercase tracking-tight">{activeMatch.team1} INNINGS</span>
                <span className="text-[10px] bg-emerald-100 text-[#28C840] px-2 py-0.5 rounded-full font-bold">ACTIVE</span>
              </div>
              
              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center text-neutral-600 font-medium">
                  <span>Rohit Sharma (c)</span>
                  <span className="font-bold text-neutral-800">48 (28) • 4x4, 3x6</span>
                </div>
                <div className="flex justify-between items-center text-neutral-600 font-medium">
                  <span>Virat Kohli</span>
                  <span className="font-bold text-neutral-800">76 (54) • 6x4, 2x6</span>
                </div>
                <div className="flex justify-between items-center text-neutral-600 font-medium">
                  <span>Hardik Pandya*</span>
                  <span className="font-bold text-[#6C4CF7]">54 (32) • 3x4, 4x6</span>
                </div>
              </div>
            </motion.div>
          )}

          {activeSubTab === 'commentary' && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-[22px] border border-neutral-100 p-4 shadow-sm text-left space-y-4"
            >
              {[
                { over: '34.2', text: 'SIX! Hardik Pandya sends this sailing over long-on! Massive strike. Australia under extreme pressure.' },
                { over: '34.1', text: '1 Run. Blocked to deep point for a single. Rotates strike gracefully.' },
                { over: '33.6', text: 'WICKET! Pant is caught at mid-off by Cummins! A vital breakthrough for Australia.' }
              ].map((comm, idx) => (
                <div key={idx} className="flex gap-3 items-start text-xs border-b border-neutral-50 pb-3 last:border-0 last:pb-0">
                  <span className="bg-[#6C4CF7]/10 text-[#6C4CF7] font-black font-mono px-2 py-0.5 rounded-lg text-[10px] mt-0.5">
                    {comm.over}
                  </span>
                  <p className="text-neutral-600 leading-relaxed font-medium">{comm.text}</p>
                </div>
              ))}
            </motion.div>
          )}

          {activeSubTab === 'stats' && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-[22px] border border-neutral-100 p-4 shadow-sm space-y-3"
            >
              <h4 className="text-xs font-black text-neutral-800 uppercase tracking-tight">Active Player Index</h4>
              <div className="space-y-2.5 text-xs text-left">
                <div className="p-2 bg-neutral-50 rounded-xl flex justify-between">
                  <span className="font-semibold text-neutral-700">Hardik Pandya</span>
                  <span className="font-black text-neutral-900">Strike Rate: 168.75</span>
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

    </div>
  );
}
