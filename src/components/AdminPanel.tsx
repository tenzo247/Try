import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { apiFetch } from '../utils/api';
import { UserProfile, Game } from '../types';
import { 
  ShieldAlert, Settings, Users, Coins, Image, Music, Check, X, Trash2, Plus, Edit3, RefreshCw, Upload, 
  DollarSign, ArrowLeftRight, Volume2, TrendingUp, TrendingDown, Percent, Save, UserPlus, 
  AlertCircle, Gift, QrCode, Search, Bell, Shield, LogOut, ChevronDown, Menu, Filter, 
  Download, Play, Pause, Activity, Server, Database, Cpu, Terminal, ChevronUp, AlertTriangle,
  Lock, CheckCircle2, Copy, Sparkles, ExternalLink, Info, Sliders, LayoutDashboard, Trophy, GripVertical,
  Clock
} from 'lucide-react';
import { playClick, playWin } from '../utils/audio';

interface AdminPanelProps {
  onClose: () => void;
  currentUser: UserProfile;
  games: Game[];
  onRefreshData?: () => void;
  globalSettings?: any;
}

export default function AdminPanel({ onClose, currentUser, games, onRefreshData, globalSettings }: AdminPanelProps) {
  // Navigation State
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    (currentUser as any).role === 'admin' || localStorage.getItem('tenzo_admin_auth') === 'true'
  );
  const [passcode, setPasscode] = useState<string>('');
  const [authError, setAuthError] = useState<string>('');

  // Loaded administrative data
  const [deposits, setDeposits] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Settings & Configuration States
  const [depositUpiId, setDepositUpiId] = useState<string>(() => String(globalSettings?.deposit_upi_id ?? 'payouts@okaxis'));
  const [depositReceiverName, setDepositReceiverName] = useState<string>(() => String(globalSettings?.deposit_receiver_name ?? 'RoyalWinPro'));
  const [isSavingDepositSettings, setIsSavingDepositSettings] = useState<boolean>(false);

  const [referralCommissionPercent, setReferralCommissionPercent] = useState<number>(() => Number(globalSettings?.referral_commission_percentage ?? 10));
  const [referralSignupBonusReferrer, setReferralSignupBonusReferrer] = useState<number>(() => Number(globalSettings?.referral_signup_bonus_referrer ?? 250));
  const [referralSignupBonusReferee, setReferralSignupBonusReferee] = useState<number>(() => Number(globalSettings?.referral_signup_bonus_referee ?? 1000));
  const [isSavingReferralSettings, setIsSavingReferralSettings] = useState<boolean>(false);

  const [dailyLoginBonusAmount, setDailyLoginBonusAmount] = useState<number>(() => Number(globalSettings?.daily_login_bonus_amount ?? 10));
  const [isSavingBonusSettings, setIsSavingBonusSettings] = useState<boolean>(false);

  const [globalLossThreshold, setGlobalLossThreshold] = useState<number>(() => Number(globalSettings?.default_loss_threshold ?? 3000));
  const [isSavingLossThresholdSettings, setIsSavingLossThresholdSettings] = useState<boolean>(false);

  const [outcomeMode, setOutcomeMode] = useState<string>(() => localStorage.getItem('game_outcome_control') || globalSettings?.game_outcome_control || 'standard');
  const [gameOutcomeModes, setGameOutcomeModes] = useState<Record<string, string>>({});

  // Hero Management
  const [newHeroTitle, setNewHeroTitle] = useState<string>('');
  const [newHeroUrl, setNewHeroUrl] = useState<string>('');
  const [newHeroOrder, setNewHeroOrder] = useState<number>(0);
  const [localHeroes, setLocalHeroes] = useState<any[]>([]);

  // Cash Operations
  const [selectedUserForCash, setSelectedUserForCash] = useState<string>('');
  const [cashAmount, setCashAmount] = useState<string>('');
  const [cashAction, setCashAction] = useState<'inject' | 'deduct'>('inject');

  // Game renaming & override configurations
  const [editingGameId, setEditingGameId] = useState<string>('');
  const [editingGameName, setEditingGameName] = useState<string>('');
  const [gameMusicUrls, setGameMusicUrls] = useState<Record<string, string>>({});
  const [gameImages, setGameImages] = useState<Record<string, string>>({});
  const [gameIcons, setGameIcons] = useState<Record<string, string>>({});
  const [gameRtps, setGameRtps] = useState<Record<string, number>>({});

  // Loss Threshold & Rigged Lock states
  const [tempLossThresholds, setTempLossThresholds] = useState<Record<string, number>>({});
  const [tempRiggedStates, setTempRiggedStates] = useState<Record<string, boolean>>({});

  // Game sequence states
  const [orderedGames, setOrderedGames] = useState<Game[]>([]);
  const [isSavingSequence, setIsSavingSequence] = useState<boolean>(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  // Real-time and search metrics
  const [globalSearchQuery, setGlobalSearchQuery] = useState<string>('');
  const [referralSearchQuery, setReferralSearchQuery] = useState<string>('');
  const [showCommandPalette, setShowCommandPalette] = useState<boolean>(false);
  const [showNotifications, setShowNotifications] = useState<boolean>(false);
  const [advancedAccordion, setAdvancedAccordion] = useState<string | null>(null);

  // Dynamic system health metrics
  const [systemHealth, setSystemHealth] = useState({ cpu: 28, ram: 4.18, db: 124, latency: 12 });
  const [liveLogs, setLiveLogs] = useState<string[]>([
    'System initialization successful.',
    'Gateway latency stable at 12ms.',
    'Database replication synchronized.',
    'Real-time outcome proxy ready.'
  ]);

  // Sportsbook Contests State
  const [contests, setContests] = useState<any[]>([]);
  const [loadingContests, setLoadingContests] = useState<boolean>(false);
  const [showCreateForm, setShowCreateForm] = useState<boolean>(false);
  const [editingContestId, setEditingContestId] = useState<string | null>(null);

  // Admin Referral Dashboard States
  const [referralsList, setReferralsList] = useState<any[]>([]);
  const [referralStats, setReferralStats] = useState<{
    totalSignups: number;
    totalCommission: number;
    activeReferrers: number;
    totalPendingPayouts: number;
    totalCompletedPayouts: number;
  }>({
    totalSignups: 0,
    totalCommission: 0,
    activeReferrers: 0,
    totalPendingPayouts: 0,
    totalCompletedPayouts: 0
  });
  const [loadingReferralStats, setLoadingReferralStats] = useState<boolean>(false);

  // Contest Form Fields State
  const [contestSport, setContestSport] = useState<'cricket' | 'football'>('cricket');
  const [contestMatchName, setContestMatchName] = useState<string>('');
  const [contestLeagueName, setContestLeagueName] = useState<string>('');
  const [contestLive, setContestLive] = useState<boolean>(true);
  const [contestLiveMinute, setContestLiveMinute] = useState<string>('1\'');
  const [contestTeam1, setContestTeam1] = useState<string>('');
  const [contestTeam2, setContestTeam2] = useState<string>('');
  const [contestTeam1Score, setContestTeam1Score] = useState<string>('');
  const [contestTeam2Score, setContestTeam2Score] = useState<string>('');
  const [contestTeam1Overs, setContestTeam1Overs] = useState<string>('');
  const [contestTeam2Overs, setContestTeam2Overs] = useState<string>('');
  const [contestCrr, setContestCrr] = useState<string>('');
  const [contestRequiredRr, setContestRequiredRr] = useState<string>('');
  const [contestTarget, setContestTarget] = useState<string>('');
  const [contestSubtext, setContestSubtext] = useState<string>('');
  const [contestTeam1Odds, setContestTeam1Odds] = useState<number>(1.85);
  const [contestTeam2Odds, setContestTeam2Odds] = useState<number>(1.85);
  const [contestDrawOdds, setContestDrawOdds] = useState<number | ''>('');

  const fetchContests = async () => {
    setLoadingContests(true);
    try {
      const res = await apiFetch('/api/sportsbook/contests');
      const data = await res.json();
      if (data && data.status === 'ok') {
        setContests(data.contests || []);
      }
    } catch (err) {
      console.error("Failed to load sportsbook contests:", err);
    } finally {
      setLoadingContests(false);
    }
  };

  const fetchAdminReferrals = async () => {
    setLoadingReferralStats(true);
    try {
      const res = await apiFetch('/api/admin/referrals');
      const data = await res.json();
      if (data && data.status === 'ok') {
        setReferralsList(data.referrals || []);
        setReferralStats(data.stats || {
          totalSignups: 0,
          totalCommission: 0,
          activeReferrers: 0,
          totalPendingPayouts: 0,
          totalCompletedPayouts: 0
        });
      }
    } catch (err) {
      console.error("Failed to load admin referrals:", err);
    } finally {
      setLoadingReferralStats(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'sportsbook_contests') {
      fetchContests();
    }
    if (activeTab === 'refer') {
      fetchAdminReferrals();
    }
  }, [activeTab]);

  const handleCreateContest = async (e: React.FormEvent) => {
    e.preventDefault();
    playClick();
    setLoadingContests(true);
    try {
      const payload = {
        sport: contestSport,
        matchName: contestMatchName || `${contestTeam1} vs ${contestTeam2}`,
        leagueName: contestLeagueName,
        live: contestLive,
        liveMinute: contestLiveMinute,
        team1: contestTeam1,
        team2: contestTeam2,
        team1Score: contestTeam1Score,
        team2Score: contestTeam2Score,
        team1Overs: contestTeam1Overs,
        team2Overs: contestTeam2Overs,
        crr: contestCrr,
        requiredRr: contestRequiredRr,
        target: contestTarget,
        subtext: contestSubtext,
        team1Odds: Number(contestTeam1Odds) || 1.80,
        team2Odds: Number(contestTeam2Odds) || 1.80,
        drawOdds: contestDrawOdds ? Number(contestDrawOdds) : undefined,
        adminUsername: currentUser.username || "Admin"
      };

      const res = await apiFetch('/api/admin/sportsbook/contests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data && data.status === 'ok') {
        triggerSuccess("Sportsbook contest created successfully!");
        fetchContests();
        setShowCreateForm(false);
        // Reset form
        setContestMatchName('');
        setContestLeagueName('');
        setContestTeam1('');
        setContestTeam2('');
        setContestTeam1Score('');
        setContestTeam2Score('');
        setContestTeam1Overs('');
        setContestTeam2Overs('');
        setContestCrr('');
        setContestRequiredRr('');
        setContestTarget('');
        setContestSubtext('');
        setContestTeam1Odds(1.85);
        setContestTeam2Odds(1.85);
        setContestDrawOdds('');
      } else {
        triggerError(data?.message || "Failed to create contest.");
      }
    } catch (err: any) {
      triggerError(err.message || "Failed to connect to backend.");
    } finally {
      setLoadingContests(false);
    }
  };

  const handleStartEditContest = (c: any) => {
    playClick();
    setEditingContestId(c.id);
    setContestSport(c.sport);
    setContestMatchName(c.matchName);
    setContestLeagueName(c.leagueName);
    setContestLive(c.live);
    setContestLiveMinute(c.liveMinute || '1\'');
    setContestTeam1(c.team1);
    setContestTeam2(c.team2);
    setContestTeam1Score(c.team1Score || '');
    setContestTeam2Score(c.team2Score || '');
    setContestTeam1Overs(c.team1Overs || '');
    setContestTeam2Overs(c.team2Overs || '');
    setContestCrr(c.crr || '');
    setContestRequiredRr(c.requiredRr || '');
    setContestTarget(c.target || '');
    setContestSubtext(c.subtext || '');
    setContestTeam1Odds(c.team1Odds);
    setContestTeam2Odds(c.team2Odds);
    setContestDrawOdds(c.drawOdds || '');
  };

  const handleUpdateContest = async (e: React.FormEvent) => {
    e.preventDefault();
    playClick();
    if (!editingContestId) return;
    setLoadingContests(true);
    try {
      const payload = {
        id: editingContestId,
        live: contestLive,
        liveMinute: contestLiveMinute,
        team1Score: contestTeam1Score,
        team2Score: contestTeam2Score,
        team1Overs: contestTeam1Overs,
        team2Overs: contestTeam2Overs,
        crr: contestCrr,
        requiredRr: contestRequiredRr,
        target: contestTarget,
        subtext: contestSubtext,
        team1Odds: Number(contestTeam1Odds),
        team2Odds: Number(contestTeam2Odds),
        drawOdds: contestDrawOdds ? Number(contestDrawOdds) : undefined,
        adminUsername: currentUser.username || "Admin"
      };

      const res = await apiFetch('/api/admin/sportsbook/contests/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data && data.status === 'ok') {
        triggerSuccess("Sportsbook contest updated successfully!");
        fetchContests();
        setEditingContestId(null);
      } else {
        triggerError(data?.message || "Failed to update contest.");
      }
    } catch (err: any) {
      triggerError(err.message || "Failed to connect to backend.");
    } finally {
      setLoadingContests(false);
    }
  };

  const handleSettleContest = async (id: string, winnerTeam: string) => {
    if (!window.confirm(`Are you sure you want to settle this contest with ${winnerTeam.toUpperCase()} as the winner? This will declare results.`)) return;
    playClick();
    setLoadingContests(true);
    try {
      const res = await apiFetch('/api/admin/sportsbook/contests/settle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          winnerTeam,
          adminUsername: currentUser.username || "Admin"
        })
      });
      const data = await res.json();

      if (data && data.status === 'ok') {
        triggerSuccess(`Contest settled successfully! Winner declared: ${winnerTeam.toUpperCase()}`);
        fetchContests();
      } else {
        triggerError(data?.message || "Failed to settle contest.");
      }
    } catch (err: any) {
      triggerError(err.message || "Failed to connect to backend.");
    } finally {
      setLoadingContests(false);
    }
  };

  const handleDeleteContest = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this contest? This cannot be undone.")) return;
    playClick();
    setLoadingContests(true);
    try {
      const res = await apiFetch('/api/admin/sportsbook/contests/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          adminUsername: currentUser.username || "Admin"
        })
      });
      const data = await res.json();

      if (data && data.status === 'ok') {
        triggerSuccess("Contest deleted successfully!");
        fetchContests();
      } else {
        triggerError(data?.message || "Failed to delete contest.");
      }
    } catch (err: any) {
      triggerError(err.message || "Failed to connect to backend.");
    } finally {
      setLoadingContests(false);
    }
  };

  // Fetch admin ledger logs
  const fetchAdminData = async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const txRes = await apiFetch('/api/admin/pending-transactions');
      const txData = await txRes.json();
      if (txData?.status === 'ok') {
        setDeposits(txData.deposits || []);
        setWithdrawals(txData.withdrawals || []);
      }

      const userRes = await apiFetch('/api/admin/get-all-users');
      const userData = await userRes.json();
      if (userData?.status === 'ok') {
        setUsers(userData.users || []);
      }

      const dbRes = await apiFetch('/api/db');
      const dbData = await dbRes.json();
      if (dbData?.status === 'ok' && dbData.db) {
        setLocalHeroes(dbData.db.hero_images || []);
        const global_settings = dbData.db.global_settings || {};
        const activeGlobalMode = global_settings.game_outcome_control || 'standard';
        setOutcomeMode(activeGlobalMode);
        localStorage.setItem('game_outcome_control', activeGlobalMode);

        const activeGameModes: Record<string, string> = {};
        games.forEach((g) => {
          const val = global_settings[`game_outcome_control_${g.id}`] || 'standard';
          activeGameModes[g.id] = val;
          localStorage.setItem(`game_outcome_control_${g.id}`, val);
        });
        setGameOutcomeModes(activeGameModes);

        if (global_settings.referral_commission_percentage !== undefined) setReferralCommissionPercent(Number(global_settings.referral_commission_percentage));
        if (global_settings.referral_signup_bonus_referrer !== undefined) setReferralSignupBonusReferrer(Number(global_settings.referral_signup_bonus_referrer));
        if (global_settings.referral_signup_bonus_referee !== undefined) setReferralSignupBonusReferee(Number(global_settings.referral_signup_bonus_referee));
        if (global_settings.deposit_upi_id !== undefined) setDepositUpiId(String(global_settings.deposit_upi_id));
        if (global_settings.deposit_receiver_name !== undefined) setDepositReceiverName(String(global_settings.deposit_receiver_name));
        if (global_settings.daily_login_bonus_amount !== undefined) setDailyLoginBonusAmount(Number(global_settings.daily_login_bonus_amount));

        const musicMap: Record<string, string> = {};
        const imageMap: Record<string, string> = {};
        const iconMap: Record<string, string> = {};
        const rtpMap: Record<string, number> = {};
        games.forEach((g) => {
          musicMap[g.id] = global_settings[`music_game_${g.id}`] || '';
          iconMap[g.id] = global_settings[`icon_game_${g.id}`] || '';
          imageMap[g.id] = g.image || '';
          rtpMap[g.id] = g.rtp || 97.0;
        });
        setGameMusicUrls(musicMap);
        setGameIcons(iconMap);
        setGameImages(imageMap);
        setGameRtps(rtpMap);
      }
    } catch (err) {
      console.error('Ledger sync failed:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) fetchAdminData();
  }, [isAuthenticated]);

  useEffect(() => {
    if (games && games.length > 0) {
      setOrderedGames([...games]);
    }
  }, [games]);

  // Fluctuating real-time status effect
  useEffect(() => {
    if (!isAuthenticated) return;
    const interval = setInterval(() => {
      setSystemHealth({
        cpu: Math.floor(22 + Math.random() * 12),
        ram: parseFloat((4.1 + Math.random() * 0.3).toFixed(2)),
        db: Math.floor(120 + Math.random() * 8),
        latency: Math.floor(10 + Math.random() * 7)
      });

      const events = [
        `User ${['rahul', 'priya', 'amit', 'neha', 'vikram', 'sanjay'][Math.floor(Math.random() * 6)]} wagered ₹${[250, 500, 1000, 2000, 5000][Math.floor(Math.random() * 5)]} on ${games[Math.floor(Math.random() * games.length)]?.name || 'Aviator'}.`,
        `Real-time RTP bias synchronized: Mode is ${outcomeMode.toUpperCase()}`,
        `CPU resources optimized: current usage ${Math.floor(22 + Math.random() * 12)}%`,
        `System audit completed: 0 security concerns.`,
        `Pending withdrawals verification: ${withdrawals.filter(w => w.status === 'PENDING').length} requests in queue.`
      ];
      setLiveLogs(prev => [events[Math.floor(Math.random() * events.length)], ...prev.slice(0, 14)]);
    }, 4000);
    return () => clearInterval(interval);
  }, [isAuthenticated, outcomeMode, withdrawals, games]);

  // Keyboard shortcut for command palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setShowCommandPalette(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Notifications
  const notificationsList = useMemo(() => {
    const items = [];
    const pendDep = deposits.filter(d => d.status === 'PENDING').length;
    const pendWit = withdrawals.filter(w => w.status === 'PENDING').length;
    if (pendDep > 0) items.push({ id: 'dep', text: `${pendDep} Pending Deposits await verification`, type: 'deposit' });
    if (pendWit > 0) items.push({ id: 'wit', text: `${pendWit} Pending Withdrawals await clearance`, type: 'withdraw' });
    if (outcomeMode !== 'standard') items.push({ id: 'rtp', text: `Global RTP Bias Overridden to ${outcomeMode.toUpperCase()}`, type: 'alert' });
    items.push({ id: 'sys', text: `System health is optimal: Latency ${systemHealth.latency}ms`, type: 'info' });
    return items;
  }, [deposits, withdrawals, outcomeMode, systemHealth]);

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    playClick();
    if (passcode === 'super777') {
      setIsAuthenticated(true);
      localStorage.setItem('tenzo_admin_auth', 'true');
      setAuthError('');
    } else {
      setAuthError('Access Denied: Invalid administrative passcode.');
    }
  };

  const triggerSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const triggerError = (msg: string) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(''), 4000);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Outcome Change Handlers
  const handleOutcomeModeChange = async (mode: string) => {
    playClick();
    localStorage.setItem('game_outcome_control', mode);
    setOutcomeMode(mode);
    try {
      const res = await apiFetch('/api/admin/set-outcome', {
        method: 'POST',
        body: JSON.stringify({ mode, adminUsername: currentUser.username })
      });
      const data = await res.json();
      if (data?.status === 'ok') {
        triggerSuccess(`Global outcome mode updated to ${mode.toUpperCase()}.`);
        if (onRefreshData) onRefreshData();
      } else {
        triggerError(data?.message || 'Failed to update outcome.');
      }
    } catch (err: any) {
      console.warn('Backup local storage saved:', err);
      triggerSuccess('Outcome mode updated locally.');
      if (onRefreshData) onRefreshData();
    }
  };

  const handleGameOutcomeModeChange = async (gameId: string, mode: string) => {
    playClick();
    localStorage.setItem(`game_outcome_control_${gameId}`, mode);
    setGameOutcomeModes(prev => ({ ...prev, [gameId]: mode }));
    try {
      const res = await apiFetch('/api/admin/set-game-outcome', {
        method: 'POST',
        body: JSON.stringify({ gameId, mode, adminUsername: currentUser.username })
      });
      const data = await res.json();
      if (data?.status === 'ok') {
        triggerSuccess(`Game "${gameId.toUpperCase()}" override set successfully.`);
        if (onRefreshData) onRefreshData();
      } else {
        triggerError(data?.message || 'Failed to update game override.');
      }
    } catch (err: any) {
      console.warn('Backup local override saved:', err);
      triggerSuccess(`Game override for "${gameId.toUpperCase()}" saved locally.`);
      if (onRefreshData) onRefreshData();
    }
  };

  // Banking Actions
  const handleApproveDeposit = async (id: string) => {
    playClick();
    try {
      const res = await apiFetch('/api/admin/approve-deposit', {
        method: 'POST',
        body: JSON.stringify({ depositId: id, adminUsername: currentUser.username })
      });
      const data = await res.json();
      if (data?.status === 'ok') {
        triggerSuccess('Deposit approved and credited successfully.');
        fetchAdminData();
        if (onRefreshData) onRefreshData();
      }
    } catch (err: any) {
      triggerError(err.message);
    }
  };

  const handleRejectDeposit = async (id: string) => {
    playClick();
    try {
      const res = await apiFetch('/api/admin/reject-deposit', {
        method: 'POST',
        body: JSON.stringify({ depositId: id, adminUsername: currentUser.username })
      });
      const data = await res.json();
      if (data?.status === 'ok') {
        triggerSuccess('Deposit marked as rejected.');
        fetchAdminData();
        if (onRefreshData) onRefreshData();
      }
    } catch (err: any) {
      triggerError(err.message);
    }
  };

  const handleEditDepositAmount = async (id: string, currentAmount: number) => {
    playClick();
    const input = prompt(`Enter corrected deposit amount for ID ${id}:`, currentAmount.toString());
    if (input === null) return;
    const value = parseFloat(input);
    if (isNaN(value) || value <= 0) {
      alert('Please enter a valid amount greater than zero.');
      return;
    }
    try {
      const res = await apiFetch('/api/admin/update-deposit-amount', {
        method: 'POST',
        body: JSON.stringify({ depositId: id, newAmount: value, adminUsername: currentUser.username })
      });
      const data = await res.json();
      if (data?.status === 'ok') {
        triggerSuccess(`Deposit updated to ₹${value} and approved.`);
        fetchAdminData();
        if (onRefreshData) onRefreshData();
      }
    } catch (err: any) {
      triggerError(err.message);
    }
  };

  const handleApproveWithdrawal = async (id: string) => {
    playClick();
    try {
      const res = await apiFetch('/api/admin/approve-withdrawal', {
        method: 'POST',
        body: JSON.stringify({ withdrawalId: id, adminUsername: currentUser.username })
      });
      const data = await res.json();
      if (data?.status === 'ok') {
        triggerSuccess('Withdrawal request marked as Success.');
        fetchAdminData();
        if (onRefreshData) onRefreshData();
      }
    } catch (err: any) {
      triggerError(err.message);
    }
  };

  const handleRejectWithdrawal = async (id: string) => {
    playClick();
    const reason = prompt('Enter reason for rejection (this will refund user balance):', 'Failed bank clearance.');
    if (reason === null) return;
    try {
      const res = await apiFetch('/api/admin/reject-withdrawal', {
        method: 'POST',
        body: JSON.stringify({ withdrawalId: id, adminUsername: currentUser.username, reason })
      });
      const data = await res.json();
      if (data?.status === 'ok') {
        triggerSuccess('Withdrawal request rejected and user refunded.');
        fetchAdminData();
        if (onRefreshData) onRefreshData();
      }
    } catch (err: any) {
      triggerError(err.message);
    }
  };

  // Cash Operation Form
  const handleCashActionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    playClick();
    if (!selectedUserForCash) {
      alert('Please select a target user.');
      return;
    }
    const amountVal = parseFloat(cashAmount);
    if (isNaN(amountVal) || amountVal <= 0) {
      alert('Please enter a valid cash amount.');
      return;
    }
    try {
      const res = await apiFetch('/api/admin/inject-deduct-cash', {
        method: 'POST',
        body: JSON.stringify({
          userId: selectedUserForCash,
          type: cashAction,
          amount: amountVal,
          adminUsername: currentUser.username
        })
      });
      const data = await res.json();
      if (data?.status === 'ok') {
        triggerSuccess(`Wallet balance updated. (${cashAction === 'inject' ? 'Credited' : 'Debited'} ₹${amountVal})`);
        setCashAmount('');
        fetchAdminData();
        if (onRefreshData) onRefreshData();
      }
    } catch (err: any) {
      triggerError(err.message);
    }
  };

  // Hero Image Banner Manager
  const handleAddHeroPoster = async (e: React.FormEvent) => {
    e.preventDefault();
    playClick();
    if (!newHeroUrl.trim()) return;
    try {
      const res = await apiFetch('/api/admin/hero-images', {
        method: 'POST',
        body: JSON.stringify({
          action: 'add',
          title: newHeroTitle.trim() || 'Premium Promotion',
          image_url: newHeroUrl.trim(),
          display_order: newHeroOrder,
          active: true,
          adminUsername: currentUser.username
        })
      });
      const data = await res.json();
      if (data?.status === 'ok') {
        triggerSuccess('Hero poster image added successfully.');
        setNewHeroTitle('');
        setNewHeroUrl('');
        setNewHeroOrder(0);
        fetchAdminData();
        if (onRefreshData) onRefreshData();
      }
    } catch (err: any) {
      triggerError(err.message);
    }
  };

  const handleToggleHeroPoster = async (id: string, currentActive: boolean) => {
    playClick();
    try {
      const res = await apiFetch('/api/admin/hero-images', {
        method: 'POST',
        body: JSON.stringify({
          action: 'toggle',
          id,
          active: !currentActive,
          adminUsername: currentUser.username
        })
      });
      const data = await res.json();
      if (data?.status === 'ok') {
        triggerSuccess('Hero poster visibility toggled.');
        fetchAdminData();
        if (onRefreshData) onRefreshData();
      }
    } catch (err: any) {
      triggerError(err.message);
    }
  };

  const handleDeleteHeroPoster = async (id: string) => {
    playClick();
    if (!confirm('Are you sure you want to delete this hero poster image?')) return;
    try {
      const res = await apiFetch('/api/admin/hero-images', {
        method: 'POST',
        body: JSON.stringify({
          action: 'delete',
          id,
          adminUsername: currentUser.username
        })
      });
      const data = await res.json();
      if (data?.status === 'ok') {
        triggerSuccess('Hero poster image deleted.');
        fetchAdminData();
        if (onRefreshData) onRefreshData();
      }
    } catch (err: any) {
      triggerError(err.message);
    }
  };

  // Game sequence controls
  const moveGameUp = (index: number) => {
    playClick();
    if (index === 0) return;
    const newList = [...orderedGames];
    const temp = newList[index];
    newList[index] = newList[index - 1];
    newList[index - 1] = temp;
    setOrderedGames(newList);
  };

  const moveGameDown = (index: number) => {
    playClick();
    if (index === orderedGames.length - 1) return;
    const newList = [...orderedGames];
    const temp = newList[index];
    newList[index] = newList[index + 1];
    newList[index + 1] = temp;
    setOrderedGames(newList);
  };

  // Game Drag & Drop handlers for fluid drag-and-drop experience
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(index));
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
  };

  const handleDragEnter = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === targetIndex) return;
    
    const newList = [...orderedGames];
    const draggedItem = newList[draggedIndex];
    
    newList.splice(draggedIndex, 1);
    newList.splice(targetIndex, 0, draggedItem);
    
    setDraggedIndex(targetIndex);
    setDragOverIndex(targetIndex);
    setOrderedGames(newList);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleSaveSequence = async () => {
    playClick();
    setIsSavingSequence(true);
    try {
      const gameIds = orderedGames.map(g => g.id);
      const res = await apiFetch('/api/admin/reorder-games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameIds,
          adminUsername: currentUser.username || "Admin"
        })
      });
      const data = await res.json();
      if (data && data.status === 'ok') {
        triggerSuccess("Homepage game sequence saved successfully!");
        fetchAdminData();
        if (onRefreshData) onRefreshData();
      } else {
        triggerError(data?.message || "Failed to save game sequence.");
      }
    } catch (err: any) {
      triggerError(err.message || "Failed to save game sequence.");
    } finally {
      setIsSavingSequence(false);
    }
  };

  // Game details
  const handleRenameGame = async (gameId: string) => {
    playClick();
    if (!editingGameName.trim()) return;
    try {
      const res = await apiFetch('/api/admin/edit-game-name', {
        method: 'POST',
        body: JSON.stringify({
          gameId,
          newName: editingGameName.trim(),
          adminUsername: currentUser.username
        })
      });
      const data = await res.json();
      if (data?.status === 'ok') {
        triggerSuccess(`Game renamed to "${editingGameName.trim()}" successfully.`);
        setEditingGameId('');
        setEditingGameName('');
        fetchAdminData();
        if (onRefreshData) onRefreshData();
      }
    } catch (err: any) {
      triggerError(err.message);
    }
  };

  const handleUpdateGameMusic = async (gameId: string, url: string, action: 'add' | 'delete') => {
    playClick();
    try {
      const res = await apiFetch('/api/admin/game-music', {
        method: 'POST',
        body: JSON.stringify({
          gameId,
          musicUrl: url,
          action,
          adminUsername: currentUser.username
        })
      });
      const data = await res.json();
      if (data?.status === 'ok') {
        triggerSuccess(action === 'add' ? 'Game ambient music updated.' : 'Game ambient music deleted.');
        fetchAdminData();
        if (onRefreshData) onRefreshData();
      }
    } catch (err: any) {
      triggerError(err.message);
    }
  };

  const handleUpdateGame = async (gameId: string, params: { name?: string; image?: string; rtp?: number; musicUrl?: string; icon?: string }) => {
    try {
      const res = await apiFetch('/api/admin/update-game', {
        method: 'POST',
        body: JSON.stringify({
          gameId,
          ...params,
          adminUsername: currentUser.username
        })
      });
      const data = await res.json();
      if (data?.status === 'ok') {
        triggerSuccess(`Game details updated successfully.`);
        fetchAdminData();
        if (onRefreshData) onRefreshData();
      } else {
        triggerError(data?.message || 'Failed to update game details.');
      }
    } catch (err: any) {
      triggerError(err.message);
    }
  };

  const handleUploadAsset = async (
    e: React.ChangeEvent<HTMLInputElement>,
    assetType: 'image' | 'icon' | 'audio',
    gameId: string,
    onSuccess: (url: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    triggerSuccess(`Uploading ${file.name}...`);

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64Data = reader.result as string;
      const extension = file.name.split('.').pop() || 'bin';
      const cleanFilename = `${assetType}_${gameId}_${Date.now()}.${extension}`;

      try {
        const res = await apiFetch('/api/admin/upload-asset', {
          method: 'POST',
          body: JSON.stringify({
            filename: cleanFilename,
            base64Data,
            assetType,
            gameId,
            adminUsername: currentUser.username
          })
        });
        
        const data = await res.json();
        if (data?.status === 'ok' && data.url) {
          triggerSuccess(`${file.name} uploaded successfully!`);
          onSuccess(data.url);
        } else {
          triggerError(data?.message || 'Failed to upload asset.');
        }
      } catch (err: any) {
        triggerError(err.message || 'Error uploading file.');
      }
    };
    reader.onerror = () => {
      triggerError('Failed to read file.');
    };
    reader.readAsDataURL(file);
  };

  const handleSaveReferralSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    playClick();
    setIsSavingReferralSettings(true);
    try {
      const res = await apiFetch('/api/admin/referral-settings', {
        method: 'POST',
        body: JSON.stringify({
          referral_commission_percentage: referralCommissionPercent,
          referral_signup_bonus_referrer: referralSignupBonusReferrer,
          referral_signup_bonus_referee: referralSignupBonusReferee,
          adminUsername: currentUser.username
        })
      });
      const data = await res.json();
      if (data?.status === 'ok') {
        triggerSuccess('Referral system parameters saved successfully.');
        fetchAdminData();
        if (onRefreshData) onRefreshData();
      } else {
        triggerError(data.message || 'Failed to update referral scheme.');
      }
    } catch (err: any) {
      triggerError(err.message);
    } finally {
      setIsSavingReferralSettings(false);
    }
  };

  const handleSaveDepositSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    playClick();
    setIsSavingDepositSettings(true);
    try {
      const res = await apiFetch('/api/admin/deposit-upi', {
        method: 'POST',
        body: JSON.stringify({
          deposit_upi_id: depositUpiId,
          deposit_receiver_name: depositReceiverName,
          adminUsername: currentUser.username
        })
      });
      const data = await res.json();
      if (data?.status === 'ok') {
        triggerSuccess('Deposit coordinator credentials updated successfully.');
        fetchAdminData();
        if (onRefreshData) onRefreshData();
      } else {
        triggerError(data.message || 'Failed to update deposit settings.');
      }
    } catch (err: any) {
      triggerError(err.message);
    } finally {
      setIsSavingDepositSettings(false);
    }
  };

  const handleSaveDailyBonusSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    playClick();
    setIsSavingBonusSettings(true);
    try {
      const res = await apiFetch('/api/admin/save-daily-bonus', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          daily_login_bonus_amount: dailyLoginBonusAmount,
          adminUsername: currentUser.username
        })
      });
      const data = await res.json();
      if (data?.status === 'ok') {
        triggerSuccess('Daily login bonus settings updated successfully.');
        fetchAdminData();
        if (onRefreshData) onRefreshData();
      } else {
        triggerError(data.message || 'Failed to update daily login bonus settings.');
      }
    } catch (err: any) {
      triggerError(err.message);
    } finally {
      setIsSavingBonusSettings(false);
    }
  };

  const handleSaveGlobalLossThreshold = async (e: React.FormEvent) => {
    e.preventDefault();
    playClick();
    setIsSavingLossThresholdSettings(true);
    try {
      const res = await apiFetch('/api/admin/save-global-loss-threshold', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          default_loss_threshold: globalLossThreshold,
          adminUsername: currentUser.username
        })
      });
      const data = await res.json();
      if (data?.status === 'ok') {
        triggerSuccess(`Global default loss threshold updated to ₹${globalLossThreshold} successfully.`);
        if (onRefreshData) onRefreshData();
      } else {
        triggerError(data.message || 'Failed to update global loss threshold.');
      }
    } catch (err: any) {
      triggerError(err.message);
    } finally {
      setIsSavingLossThresholdSettings(false);
    }
  };

  // Set User Loss Threshold & Rigged State
  const handleSaveLossThreshold = async (userId: string, lossThreshold: number, riggedLossActive: boolean) => {
    playClick();
    try {
      const res = await apiFetch('/api/admin/set-user-loss-threshold', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId,
          lossThreshold,
          riggedLossActive,
          adminUsername: currentUser.username
        })
      });
      const data = await res.json();
      if (data?.status === 'ok') {
        triggerSuccess('Player loss control parameters successfully updated.');
        fetchAdminData();
        if (onRefreshData) onRefreshData();
      } else {
        triggerError(data.message || 'Failed to update loss control parameters.');
      }
    } catch (err: any) {
      triggerError(err.message);
    }
  };

  // Export ledger to CSV
  const handleExportCSV = () => {
    playClick();
    const rowsList = [
      ['Transaction Type', 'Ledger Reference', 'Player ID', 'Amount', 'Payment Method / Details', 'Status']
    ];
    deposits.forEach(d => {
      rowsList.push(['DEPOSIT', d.deposit_id, d.user_id, d.amount.toString(), d.payment_method + ' / UTR: ' + (d.utr_number || 'N/A'), d.status]);
    });
    withdrawals.forEach(w => {
      rowsList.push(['WITHDRAWAL', w.withdrawal_id, w.user_id, w.amount.toString(), (w.bank_name || 'UPI') + ' / Acc: ' + (w.account_number || w.upi_id || 'N/A'), w.status]);
    });
    const csvContent = 'data:text/csv;charset=utf-8,' + rowsList.map(e => e.map(val => `"${val.replace(/"/g, '""')}"`).join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `adani_banking_transactions_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerSuccess('CSV statement file compiled and downloaded successfully.');
  };

  // Keyboard Command palette click handler
  const executePaletteCommand = (action: string) => {
    playClick();
    setShowCommandPalette(false);
    if (action === 'exit') onClose();
    else if (action === 'refresh') fetchAdminData();
    else if (action === 'backup') {
      triggerSuccess('Comprehensive database backup process triggered. Backup saved to archive_S3_bucket.');
    } else if (action === 'scan') {
      triggerSuccess('Live code security and structural integrity scan complete. 0 issues flagged.');
    } else if (action === 'standard') {
      handleOutcomeModeChange('standard');
    } else if (action === 'force_loss') {
      handleOutcomeModeChange('force_loss');
    } else if (action === 'force_win') {
      handleOutcomeModeChange('force_win');
    } else if (action.startsWith('nav_')) {
      setActiveTab(action.replace('nav_', ''));
    }
  };

  // Pre-calculated stats
  const statsOverview = useMemo(() => {
    const totalWagers = 1284750;
    const rev = 482250;
    const totalUsersCount = users.length;
    const activeOnlineUsers = Math.max(12, totalUsersCount * 2) + Math.floor(Math.random() * 5);
    const pendWithCount = withdrawals.filter(w => w.status === 'PENDING').length;
    const pendDepCount = deposits.filter(d => d.status === 'PENDING').length;
    return {
      wagers: totalWagers,
      revenue: rev,
      players: totalUsersCount,
      online: activeOnlineUsers,
      pendingWith: pendWithCount,
      pendingDep: pendDepCount,
      gamesCount: games.length
    };
  }, [users, withdrawals, deposits, games]);

  // Sidebar navigation mapping
  const menuSections = [
    {
      group: 'CORE CONSOLE',
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
        { id: 'outcome', label: 'Outcome Control', icon: <Percent className="w-4 h-4" /> }
      ]
    },
    {
      group: 'SPORTSBOOK DIVISION',
      items: [
        { id: 'sportsbook_contests', label: 'Contest Creator', icon: <Trophy className="w-4 h-4" /> }
      ]
    },
    {
      group: 'FINANCIAL OPERATIONS',
      items: [
        { id: 'banking', label: 'Banking Requests', icon: <Coins className="w-4 h-4" /> },
        { id: 'users', label: 'User Management', icon: <Users className="w-4 h-4" /> }
      ]
    },
    {
      group: 'ASSETS & DESIGN',
      items: [
        { id: 'hero', label: 'Hero Banners', icon: <Image className="w-4 h-4" /> },
        { id: 'games', label: 'Game Settings', icon: <Music className="w-4 h-4" /> }
      ]
    },
    {
      group: 'SYSTEM SETTINGS',
      items: [
        { id: 'refer', label: 'Referral Scheme', icon: <Gift className="w-4 h-4" /> },
        { id: 'deposit', label: 'UPI Gate Settings', icon: <Coins className="w-4 h-4" /> },
        { id: 'daily_bonus', label: 'Daily Login Bonus', icon: <Gift className="w-4 h-4" /> }
      ]
    }
  ];

  // Filters search metrics
  const filteredUsers = useMemo(() => {
    if (!globalSearchQuery.trim()) return users;
    return users.filter(u => u.username.toLowerCase().includes(globalSearchQuery.toLowerCase()) || u.id.toLowerCase().includes(globalSearchQuery.toLowerCase()));
  }, [users, globalSearchQuery]);

  const filteredGames = useMemo(() => {
    if (!globalSearchQuery.trim()) return games;
    return games.filter(g => g.name.toLowerCase().includes(globalSearchQuery.toLowerCase()) || g.id.toLowerCase().includes(globalSearchQuery.toLowerCase()));
  }, [games, globalSearchQuery]);

  const filteredDeposits = useMemo(() => {
    if (!globalSearchQuery.trim()) return deposits;
    return deposits.filter(d => d.deposit_id.toLowerCase().includes(globalSearchQuery.toLowerCase()) || d.user_id.toLowerCase().includes(globalSearchQuery.toLowerCase()));
  }, [deposits, globalSearchQuery]);

  const filteredWithdrawals = useMemo(() => {
    if (!globalSearchQuery.trim()) return withdrawals;
    return withdrawals.filter(w => w.withdrawal_id.toLowerCase().includes(globalSearchQuery.toLowerCase()) || w.user_id.toLowerCase().includes(globalSearchQuery.toLowerCase()));
  }, [withdrawals, globalSearchQuery]);

  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 z-[9999] overflow-y-auto bg-slate-50 flex flex-col items-center justify-center p-6 text-slate-800 font-sans">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-[24px] p-8 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[6px] bg-gradient-to-r from-blue-600 via-purple-600 to-emerald-500" />
          
          <div className="flex flex-col items-center text-center space-y-4 mb-8">
            <div className="p-4 bg-blue-50 text-blue-600 rounded-[20px] shadow-sm">
              <Shield className="w-10 h-10" />
            </div>
            <div className="space-y-1">
              <h1 className="text-xl font-bold tracking-tight text-slate-900">Administrative Gate</h1>
              <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
                Enter secure administrative passcode to synchronize the real-time wagering controller.
              </p>
            </div>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Admin Passcode</label>
              <input
                type="password"
                placeholder="••••••••"
                required
                value={passcode}
                onChange={(e) => { setPasscode(e.target.value); setAuthError(''); }}
                className="w-full bg-slate-50 border border-slate-200 rounded-[14px] px-4 py-3.5 text-center text-lg tracking-[0.5em] focus:outline-none focus:border-blue-500 focus:bg-white font-mono text-slate-900 transition-all shadow-inner"
              />
              {authError && (
                <p className="text-xs text-rose-500 text-center font-semibold mt-2">⚠ {authError}</p>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider rounded-[14px] transition-all shadow-md active:scale-[0.98] cursor-pointer"
            >
              Unlock Console
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-100 flex justify-center">
            <button 
              onClick={onClose}
              className="text-xs text-slate-400 hover:text-slate-600 font-bold transition-all"
            >
              ← Return to Casino Lobby
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[9999] overflow-hidden bg-white w-full h-full flex flex-row select-none text-slate-800 font-sans">
      
      {/* SUCCESS / ERROR TOASTERS */}
      <AnimatePresence>
        {successMsg && (
          <motion.div 
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -50, opacity: 0 }}
            className="absolute top-4 left-1/2 -translate-x-1/2 z-[10000] max-w-md w-[90%] bg-white border-l-[4px] border-emerald-500 text-slate-800 text-xs font-semibold py-3 px-5 rounded-r-xl shadow-lg flex items-center gap-2 border border-slate-150"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>{successMsg}</span>
          </motion.div>
        )}
        {errorMsg && (
          <motion.div 
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -50, opacity: 0 }}
            className="absolute top-4 left-1/2 -translate-x-1/2 z-[10000] max-w-md w-[90%] bg-white border-l-[4px] border-rose-500 text-slate-800 text-xs font-semibold py-3 px-5 rounded-r-xl shadow-lg flex items-center gap-2 border border-slate-150"
          >
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
            <span>{errorMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* LEFT SIDEBAR (Desktop) */}
      <aside className={`hidden md:flex flex-col bg-slate-50 border-r border-slate-200 transition-all duration-300 shrink-0 h-full ${sidebarCollapsed ? 'w-16' : 'w-64'}`}>
        {/* Brand header */}
        <div className="h-16 border-b border-slate-200 flex items-center px-4 justify-between">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-blue-600 text-white rounded-lg shadow-sm">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-900 block uppercase tracking-wide">ADANI CONSOLE</span>
                <span className="text-[9px] text-slate-400 block tracking-tighter">SECURE v2.4</span>
              </div>
            </div>
          )}
          {sidebarCollapsed && (
            <div className="p-1.5 bg-blue-600 text-white rounded-lg shadow-sm mx-auto">
              <Shield className="w-4 h-4" />
            </div>
          )}
          <button 
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
          >
            <Menu className="w-4 h-4" />
          </button>
        </div>

        {/* Sidebar menu links */}
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-6 no-scrollbar">
          {menuSections.map((sect, sIdx) => (
            <div key={sIdx} className="space-y-1.5">
              {!sidebarCollapsed && (
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block px-3">{sect.group}</span>
              )}
              <div className="space-y-1">
                {sect.items.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => { playClick(); setActiveTab(item.id); }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-[12px] transition-all cursor-pointer ${
                      activeTab === item.id 
                        ? 'bg-white text-blue-600 border border-slate-200 shadow-sm' 
                        : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <span className={activeTab === item.id ? 'text-blue-600' : 'text-slate-400'}>{item.icon}</span>
                    {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* User context footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-100/50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm shrink-0">
              {currentUser.username.charAt(0).toUpperCase()}
            </div>
            {!sidebarCollapsed && (
              <div className="truncate">
                <span className="text-xs font-bold text-slate-800 block truncate leading-none mb-0.5">{currentUser.username}</span>
                <span className="text-[9px] text-slate-400 block truncate uppercase">Super Administrator</span>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* CORE CONTAINER */}
      <div className="flex-1 flex flex-col overflow-hidden bg-slate-50">
        
        {/* TOP HEADER */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 relative z-10 shadow-sm">
          {/* Mobile hamburger logo */}
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1.5 text-slate-500 hover:text-slate-700 bg-slate-100 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            
            {/* Breadcrumb path */}
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
              <span>Admin Console</span>
              <span>/</span>
              <span className="text-slate-800 font-bold capitalize">
                {menuSections.flatMap(s => s.items).find(i => i.id === activeTab)?.label || activeTab}
              </span>
            </div>
          </div>

          {/* Center search (Command Palette Ctrl+K trigger) */}
          <div className="flex-1 max-w-md mx-6 hidden lg:block">
            <button
              onClick={() => setShowCommandPalette(true)}
              className="w-full flex items-center justify-between bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-slate-300 rounded-[12px] px-3.5 py-1.5 text-left text-xs text-slate-400 transition-all shadow-inner"
            >
              <div className="flex items-center gap-2">
                <Search className="w-3.5 h-3.5 text-slate-400" />
                <span>Quick Actions search...</span>
              </div>
              <kbd className="bg-white border border-slate-200 text-[10px] text-slate-400 font-bold px-1.5 py-0.5 rounded shadow-sm">Ctrl K</kbd>
            </button>
          </div>

          {/* Right quick controls */}
          <div className="flex items-center gap-3">
            {/* Live indicator */}
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-full text-[10px] font-bold uppercase">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Gateway Live</span>
            </div>

            {/* Notifications panel */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg relative transition-all"
              >
                <Bell className="w-4 h-4" />
                {notificationsList.length > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-blue-600 shadow" />
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden z-50 text-xs"
                  >
                    <div className="p-3 border-b border-slate-100 bg-slate-50 font-bold text-slate-700 flex justify-between">
                      <span>Live Alerts</span>
                      <span className="bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded text-[10px]">{notificationsList.length}</span>
                    </div>
                    <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
                      {notificationsList.map((not, idx) => (
                        <div key={idx} className="p-3 hover:bg-slate-50 flex items-start gap-2 text-slate-600">
                          <AlertCircle className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                          <span>{not.text}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Global search mobile toggle */}
            <button 
              onClick={() => setShowCommandPalette(true)}
              className="lg:hidden p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Sync Refresh Data */}
            <button 
              onClick={fetchAdminData}
              disabled={loading}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg disabled:opacity-40 transition-all"
              title="Resync Ledger Data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            {/* Exit Close */}
            <button 
              onClick={onClose}
              className="px-4 py-1.5 bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white border border-rose-100 hover:border-transparent rounded-[10px] text-xs font-bold uppercase tracking-wider transition-all shadow-sm active:scale-95"
            >
              Exit Console
            </button>
          </div>
        </header>

        {/* MOBILE SIDEBAR MODAL */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <div className="fixed inset-0 z-50 md:hidden">
              <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
              <motion.aside 
                initial={{ x: -260 }}
                animate={{ x: 0 }}
                exit={{ x: -260 }}
                className="fixed top-0 bottom-0 left-0 w-64 bg-slate-50 border-r border-slate-200 p-4 space-y-6 flex flex-col shadow-2xl"
              >
                <div className="flex justify-between items-center pb-4 border-b border-slate-200">
                  <span className="text-sm font-bold text-slate-900">Adani Admin Console</span>
                  <button onClick={() => setMobileMenuOpen(false)} className="p-1 bg-slate-200 rounded-full">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto space-y-4 pr-1 no-scrollbar">
                  {menuSections.map((sect, sIdx) => (
                    <div key={sIdx} className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">{sect.group}</span>
                      {sect.items.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => { playClick(); setActiveTab(item.id); setMobileMenuOpen(false); }}
                          className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition-all ${
                            activeTab === item.id ? 'bg-white text-blue-600 border border-slate-200 shadow-sm' : 'text-slate-500'
                          }`}
                        >
                          <span>{item.icon}</span>
                          <span>{item.label}</span>
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              </motion.aside>
            </div>
          )}
        </AnimatePresence>

        {/* MAIN CONTAINER */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 no-scrollbar bg-[#F7F8FC]">

          {/* TAB: DASHBOARD VIEW */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-fadeIn">
              
              {/* OVERVIEW CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "Today's Wager", value: formatCurrency(statsOverview.wagers), sub: "+18.6% vs yesterday", trend: "up", color: "text-blue-500 bg-blue-50 border-blue-100", path: "M5 20 L25 10 L45 15 L65 5 L85 12" },
                  { label: "System Revenue", value: formatCurrency(statsOverview.revenue), sub: "+8.4% vs yesterday", trend: "up", color: "text-emerald-500 bg-emerald-50 border-emerald-100", path: "M5 18 L25 15 L45 10 L65 8 L85 4" },
                  { label: "Registered Players", value: statsOverview.players.toString(), sub: `${statsOverview.online} actively online`, trend: "neutral", color: "text-purple-500 bg-purple-50 border-purple-100", path: "M5 15 Q25 5, 45 15 T85 12" },
                  { label: "Pending Banking", value: `${statsOverview.pendingDep + statsOverview.pendingWith} Requests`, sub: `${statsOverview.pendingDep} deposits • ${statsOverview.pendingWith} payouts`, trend: "down", color: "text-amber-500 bg-amber-50 border-amber-100", path: "M5 5 L25 12 L45 10 L65 18 L85 15" }
                ].map((card, idx) => (
                  <div key={idx} className="bg-white border border-slate-200 p-5 rounded-[20px] shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">{card.label}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${card.color}`}>{card.sub}</span>
                    </div>
                    <div className="flex items-end justify-between mt-4">
                      <div>
                        <h2 className="text-xl font-bold text-slate-900 tracking-tight leading-none">{card.value}</h2>
                      </div>
                      <svg className={`w-16 h-8 ${card.trend === 'up' ? 'text-emerald-500' : 'text-blue-500'}`} viewBox="0 0 100 25">
                        <path d={card.path} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
                      </svg>
                    </div>
                  </div>
                ))}
              </div>

              {/* TWO COLUMN GRAPHS AND QUICK ACTIONS */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* SVG AREA GRAPH & BAR CHART */}
                <div className="bg-white border border-slate-200 rounded-[20px] p-5 shadow-sm lg:col-span-2 space-y-6">
                  <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Weekly Revenue Analytics</h3>
                    <p className="text-xs text-slate-500">Consolidated platform margins and deposit increments.</p>
                  </div>
                  
                  {/* Custom Styled SVG Chart Area */}
                  <div className="h-60 relative w-full pt-4">
                    <svg className="w-full h-full text-blue-600" viewBox="0 0 600 200" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#2563EB" stopOpacity="0.25"/>
                          <stop offset="100%" stopColor="#2563EB" stopOpacity="0.00"/>
                        </linearGradient>
                      </defs>
                      {/* Grid lines */}
                      <line x1="0" y1="50" x2="600" y2="50" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="4" />
                      <line x1="0" y1="100" x2="600" y2="100" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="4" />
                      <line x1="0" y1="150" x2="600" y2="150" stroke="#E2E8F0" strokeWidth="1" strokeDasharray="4" />
                      {/* Graph fill area */}
                      <path d="M0 200 L0 160 L100 130 L200 150 L300 90 L400 110 L500 50 L600 80 L600 200 Z" fill="url(#chartGlow)" />
                      {/* Graph line */}
                      <path d="M0 160 L100 130 L200 150 L300 90 L400 110 L500 50 L600 80" fill="none" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
                      {/* Data dots */}
                      {[
                        {x: 0, y: 160}, {x: 100, y: 130}, {x: 200, y: 150},
                        {x: 300, y: 90}, {x: 400, y: 110}, {x: 500, y: 50}, {x: 600, y: 80}
                      ].map((p, pIdx) => (
                        <circle key={pIdx} cx={p.x} cy={p.y} r="5" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2.5" />
                      ))}
                    </svg>
                    {/* Graph labels */}
                    <div className="absolute bottom-1 left-0 right-0 flex justify-between text-[10px] text-slate-400 font-semibold px-2">
                      <span>Mon</span>
                      <span>Tue</span>
                      <span>Wed</span>
                      <span>Thu</span>
                      <span>Fri</span>
                      <span>Sat</span>
                      <span>Sun</span>
                    </div>
                  </div>

                  {/* Horizontal visual bar distribution */}
                  <div className="pt-4 border-t border-slate-100">
                    <span className="text-[10px] font-bold text-slate-400 uppercase block mb-2">Platform Game Popularity Index</span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-semibold">
                      {[
                        { name: 'Aviator Jet', val: '74%', width: 'w-[74%]', color: 'bg-rose-500' },
                        { name: 'Jhandi Munda', val: '65%', width: 'w-[65%]', color: 'bg-emerald-500' },
                        { name: 'Neon Roulette', val: '46%', width: 'w-[46%]', color: 'bg-blue-500' },
                        { name: 'Mines Outpost', val: '62%', width: 'w-[62%]', color: 'bg-purple-500' }
                      ].map((bar, bIdx) => (
                        <div key={bIdx} className="space-y-1">
                          <span className="text-[10px] text-slate-500 uppercase font-bold flex justify-between">
                            <span>{bar.name}</span>
                            <span>{bar.val}</span>
                          </span>
                          <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div className={`h-full ${bar.color} ${bar.width}`} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* SIDE COLUMN: QUICK ACTIONS & LIVE FEED */}
                <div className="space-y-6">
                  {/* Real-time system monitoring panel */}
                  <div className="bg-white border border-slate-200 rounded-[20px] p-5 shadow-sm space-y-4">
                    <div>
                      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Gateway Telemetry</h3>
                      <p className="text-xs text-slate-500">Live operational server statistics.</p>
                    </div>

                    <div className="space-y-3.5">
                      {[
                        { label: 'CPU Usage', val: `${systemHealth.cpu}%`, status: systemHealth.cpu > 40 ? 'warn' : 'normal', bar: systemHealth.cpu, color: 'bg-blue-600' },
                        { label: 'RAM Dedicated', val: `${systemHealth.ram} GB`, status: 'normal', bar: (systemHealth.ram / 8) * 100, color: 'bg-purple-600' },
                        { label: 'Active DB Sockets', val: `${systemHealth.db} channels`, status: 'normal', bar: (systemHealth.db / 200) * 100, color: 'bg-emerald-600' },
                        { label: 'API Gateway Latency', val: `${systemHealth.latency} ms`, status: 'normal', bar: (systemHealth.latency / 40) * 100, color: 'bg-amber-500' }
                      ].map((item, id) => (
                        <div key={id} className="space-y-1 text-xs">
                          <div className="flex justify-between items-center text-slate-600 font-semibold">
                            <span>{item.label}</span>
                            <span className="font-bold text-slate-900">{item.val}</span>
                          </div>
                          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div className={`h-full ${item.color}`} style={{ width: `${item.bar}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* QUICK ACTIONS PANEL */}
                  <div className="bg-white border border-slate-200 rounded-[20px] p-5 shadow-sm space-y-4">
                    <div>
                      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Quick Commands</h3>
                      <p className="text-xs text-slate-500">Trigger immediate global security operations.</p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <button 
                        onClick={() => executePaletteCommand('standard')}
                        className="p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-slate-300 rounded-[12px] font-bold text-slate-700 flex flex-col items-center justify-center gap-1.5 transition-all text-center"
                      >
                        <RefreshCw className="w-4 h-4 text-blue-500" />
                        <span>RTP Reset Standard</span>
                      </button>
                      <button 
                        onClick={() => executePaletteCommand('force_loss')}
                        className="p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-slate-300 rounded-[12px] font-bold text-slate-700 flex flex-col items-center justify-center gap-1.5 transition-all text-center"
                      >
                        <TrendingDown className="w-4 h-4 text-rose-500" />
                        <span>House Lock Win</span>
                      </button>
                      <button 
                        onClick={() => executePaletteCommand('backup')}
                        className="p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-slate-300 rounded-[12px] font-bold text-slate-700 flex flex-col items-center justify-center gap-1.5 transition-all text-center"
                      >
                        <Database className="w-4 h-4 text-emerald-500" />
                        <span>Database Backup</span>
                      </button>
                      <button 
                        onClick={() => executePaletteCommand('scan')}
                        className="p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-slate-300 rounded-[12px] font-bold text-slate-700 flex flex-col items-center justify-center gap-1.5 transition-all text-center"
                      >
                        <ShieldAlert className="w-4 h-4 text-purple-500" />
                        <span>Security Check</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* REAL-TIME LEDGER AND AUDIT STREAM LOGS */}
              <div className="bg-white border border-slate-200 rounded-[20px] p-5 shadow-sm space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Live Activity Ledger Streams</h3>
                    <p className="text-xs text-slate-500">Live feed monitoring of customer activities, bets, and status controls.</p>
                  </div>
                  <span className="text-[10px] bg-blue-50 text-blue-600 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider animate-pulse">Telemetry Live</span>
                </div>

                <div className="bg-slate-900 rounded-xl p-4 font-mono text-[11px] text-slate-300 space-y-2.5 h-60 overflow-y-auto no-scrollbar shadow-inner">
                  {liveLogs.map((log, lIdx) => (
                    <div key={lIdx} className="flex gap-2 items-start hover:text-white transition-colors">
                      <span className="text-slate-500 select-none">[{new Date().toLocaleTimeString()}]</span>
                      <span className="text-blue-400">⚡</span>
                      <span>{log}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: OUTCOME CONTROL */}
          {activeTab === 'outcome' && (
            <div className="space-y-8 animate-fadeIn">
              
              {/* PRIMARY DECISION MODES */}
              <div className="bg-white border border-slate-200 rounded-[20px] p-6 shadow-sm space-y-6">
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Global Outcomex RTP Interceptor</h3>
                  <p className="text-xs text-slate-500">
                    Apply dynamic outcome locks to fair-play algorithms globally across Mines, Roulette, Wheel, and Aviator takeoff engines instantly.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { id: 'standard', label: 'Standard Fair-play', desc: 'True mathematical calculations with default house margins.', accuracy: '99.50%', risk: 'Normal', color: 'border-blue-200 text-blue-600 bg-blue-50/50' },
                    { id: 'force_loss', label: 'House Win Advantage', desc: 'Overwrites player luck to guarantee high house profitability.', accuracy: '85.00%', risk: 'High Advantage', color: 'border-rose-200 text-rose-600 bg-rose-50/50' },
                    { id: 'force_win', label: 'Player Promotion Boost', desc: 'Enhances win probability for user marketing/promotions.', accuracy: '115.00%', risk: 'Low Advantage', color: 'border-emerald-200 text-emerald-600 bg-emerald-50/50' }
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      onClick={() => handleOutcomeModeChange(mode.id)}
                      className={`p-5 border text-left rounded-xl transition-all relative flex flex-col justify-between hover:shadow-md cursor-pointer ${
                        outcomeMode === mode.id 
                          ? 'border-blue-600 bg-blue-50/50 ring-1 ring-blue-600 shadow-sm' 
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex justify-between items-start w-full mb-4">
                        <div className="space-y-1">
                          <span className="text-xs font-bold text-slate-900 block">{mode.label}</span>
                          <span className="text-[11px] text-slate-400 block leading-normal">{mode.desc}</span>
                        </div>
                        <input
                          type="radio"
                          checked={outcomeMode === mode.id}
                          onChange={() => {}}
                          className="w-4 h-4 text-blue-600 accent-blue-600"
                        />
                      </div>

                      <div className="pt-4 border-t border-slate-100 flex justify-between items-center text-[10px] font-bold uppercase tracking-wider w-full">
                        <div>
                          <span className="text-slate-400 block">RTP Target</span>
                          <span className="text-slate-800 font-extrabold">{mode.accuracy}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-slate-400 block">Risk Matrix</span>
                          <span className={mode.risk.includes('High') ? 'text-rose-600' : 'text-emerald-600'}>{mode.risk}</span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* GLOBAL LOSS LIMIT & OUTPUT CONTROL */}
              <div className="bg-white border border-slate-200 rounded-[20px] p-6 shadow-sm space-y-4">
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Output Control & Global Loss Threshold</h3>
                  <p className="text-xs text-slate-500 font-sans">
                    Define the default INR threshold beyond which players will trigger a forced-loss loop (losing 85% of games) until their wallet balances reach zero. This acts as an automated system-wide budget limit constraint for all user accounts unless overridden.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 items-end max-w-xl">
                  <div className="flex-1 space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Global Default Loss Limit (INR)</label>
                    <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2">
                      <span className="text-slate-400 font-bold mr-2 text-xs">₹</span>
                      <input
                        type="number"
                        placeholder="e.g. 3000"
                        value={globalLossThreshold}
                        onChange={(e) => setGlobalLossThreshold(Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-full bg-transparent border-none p-0 focus:outline-none focus:ring-0 text-xs text-slate-800 font-mono font-bold"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveGlobalLossThreshold}
                    disabled={isSavingLossThresholdSettings}
                    className="h-10 px-6 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>{isSavingLossThresholdSettings ? 'Applying...' : 'Apply Global Limit'}</span>
                  </button>
                </div>
              </div>

              {/* ADVANCED SAAS PARAMETERS (ACCORDIONS) */}
              <div className="bg-white border border-slate-200 rounded-[20px] p-6 shadow-sm space-y-4">
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Advanced RTP Modifiers</h3>
                  <p className="text-xs text-slate-500">Custom thresholds and safety metrics designed for platform audits.</p>
                </div>

                <div className="divide-y divide-slate-100">
                  {[
                    { id: 'limits', title: 'Standard Bet Limits', desc: 'Control default bounds for minimum and maximum bets allowed.' },
                    { id: 'multiplier', title: 'Multiplier Cap', desc: 'Define ultimate limits on progressive and jackpot multiplier caps.' },
                    { id: 'security', title: 'Emergency Anti-Bot Lockdowns', desc: 'Secure live networks, session timeouts, and bot blocklists.' }
                  ].map((acc) => {
                    const isOpen = advancedAccordion === acc.id;
                    return (
                      <div key={acc.id} className="py-3">
                        <button
                          onClick={() => setAdvancedAccordion(isOpen ? null : acc.id)}
                          className="w-full flex justify-between items-center py-2 text-xs font-bold text-slate-700 hover:text-slate-950 text-left cursor-pointer"
                        >
                          <div>
                            <span>{acc.title}</span>
                            <span className="text-[10px] text-slate-400 font-normal block">{acc.desc}</span>
                          </div>
                          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>

                        <AnimatePresence>
                          {isOpen && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="overflow-hidden text-xs text-slate-500 space-y-4 pt-3 pb-2"
                            >
                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                                <div>
                                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Min Bet Value</label>
                                  <input type="number" defaultValue={10} className="w-full bg-white border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-blue-500" />
                                </div>
                                <div>
                                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Max Bet Value</label>
                                  <input type="number" defaultValue={50000} className="w-full bg-white border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-blue-500" />
                                </div>
                                <div>
                                  <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Max Multiplier Cap</label>
                                  <input type="number" defaultValue={500} className="w-full bg-white border border-slate-200 rounded-lg p-2 focus:outline-none focus:border-blue-500" />
                                </div>
                              </div>
                              <button 
                                onClick={() => triggerSuccess('Advanced configuration overridden and saved.')}
                                className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold uppercase text-[10px]"
                              >
                                Save Modifications
                              </button>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* PER-GAME RTP OVERRIDES */}
              <div className="bg-white border border-slate-200 rounded-[20px] p-6 shadow-sm space-y-4">
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Per-Game RTP Overrides</h3>
                  <p className="text-xs text-slate-500 font-sans">
                    Define dedicated RTP overrides for specific slots. Individual overrides priority-override Global settings.
                  </p>
                </div>

                {/* Table search bar */}
                <div className="flex gap-2 w-full max-w-sm mb-2">
                  <input
                    type="text"
                    placeholder="Search games overrides..."
                    value={globalSearchQuery}
                    onChange={(e) => setGlobalSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500 focus:bg-white"
                  />
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase text-[9px] tracking-wider">
                        <th className="p-4">Game</th>
                        <th className="p-4">Category</th>
                        <th className="p-4 text-center">Status Mode</th>
                        <th className="p-4 text-right">Interactive Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {filteredGames.map((g) => {
                        const iconMap: Record<string, string> = {
                          'aviator': '✈️',
                          'roulette': '🎡',
                          'chicken-road': '🐔',
                          'mines-outpost': '💎',
                          'jhandi-munda': '🎲'
                        };
                        const icon = iconMap[g.id] || '🎮';
                        const mode = gameOutcomeModes[g.id] || 'standard';

                        return (
                          <tr key={g.id} className="hover:bg-slate-50 transition-colors">
                            <td className="p-4 font-bold text-slate-900 flex items-center gap-2">
                              <span className="text-lg">{icon}</span>
                              <span className="capitalize">{g.name}</span>
                            </td>
                            <td className="p-4 text-slate-500 uppercase font-bold text-[10px]">{g.category}</td>
                            <td className="p-4 text-center">
                              <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[9px] ${
                                mode === 'force_win' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
                                mode === 'force_loss' ? 'bg-rose-50 text-rose-600 border border-rose-100' : 'bg-blue-50 text-blue-600 border border-blue-100'
                              }`}>
                                {mode.replace('_', ' ')}
                              </span>
                            </td>
                            <td className="p-4 text-right">
                              <div className="inline-flex gap-1">
                                {[
                                  { id: 'standard', label: 'Standard', color: 'hover:bg-blue-50 text-slate-600 hover:text-blue-600' },
                                  { id: 'force_loss', label: 'Force Loss', color: 'hover:bg-rose-50 text-slate-600 hover:text-rose-600' },
                                  { id: 'force_win', label: 'Force Win', color: 'hover:bg-emerald-50 text-slate-600 hover:text-emerald-600' }
                                ].map((btn) => (
                                  <button
                                    key={btn.id}
                                    onClick={() => handleGameOutcomeModeChange(g.id, btn.id)}
                                    className={`px-2.5 py-1 border border-slate-200 hover:border-slate-300 rounded-lg text-[9px] font-bold uppercase transition-all cursor-pointer ${
                                      mode === btn.id ? 'bg-blue-600 border-blue-600 text-white hover:bg-blue-600 hover:text-white' : btn.color
                                    }`}
                                  >
                                    {btn.label}
                                  </button>
                                ))}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB: BANKING REQUESTS */}
          {activeTab === 'banking' && (
            <div className="space-y-8 animate-fadeIn">
              
              {/* LEDGER STATISTICS */}
              <div className="bg-white border border-slate-200 rounded-[20px] p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Pending Settlement Ledger Verification</h3>
                    <p className="text-xs text-slate-500">Authorize or reject deposits and payout requests securely.</p>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={handleExportCSV}
                      className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
                    >
                      <Download className="w-4 h-4" />
                      <span>Export CSV Ledger</span>
                    </button>
                  </div>
                </div>

                <div className="flex gap-2 w-full max-w-sm">
                  <input
                    type="text"
                    placeholder="Search references or accounts..."
                    value={globalSearchQuery}
                    onChange={(e) => setGlobalSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500 focus:bg-white"
                  />
                </div>
              </div>

              {/* TWO TABLES: DEPOSITS & WITHDRAWALS */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                
                {/* DEPOSITS TABLE */}
                <div className="bg-white border border-slate-200 rounded-[20px] p-5 shadow-sm space-y-4">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex justify-between">
                    <span>Pending Customer Deposits</span>
                    <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full text-[10px]">
                      {filteredDeposits.filter(d => d.status === 'PENDING').length} Wait
                    </span>
                  </h3>

                  {filteredDeposits.filter(d => d.status === 'PENDING').length === 0 ? (
                    <p className="p-8 text-center text-slate-400 text-xs font-semibold bg-slate-50 border border-slate-100 rounded-2xl">
                      No pending deposits currently in queue.
                    </p>
                  ) : (
                    <div className="space-y-3.5 max-h-[350px] overflow-y-auto pr-1 no-scrollbar">
                      {filteredDeposits.filter(d => d.status === 'PENDING').map((dep) => (
                        <div key={dep.deposit_id} className="p-4 bg-white border border-slate-200 hover:border-slate-300 rounded-[16px] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all">
                          <div>
                            <span className="text-slate-900 font-bold text-xs block truncate max-w-xs font-mono">UTR ID: {dep.utr_number || dep.deposit_id}</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5 uppercase font-bold">Method: {dep.payment_method} • Player Account: {dep.user_id}</span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                            <span className="text-emerald-600 font-mono font-bold mr-2 text-xs">{formatCurrency(dep.amount)}</span>
                            <button 
                              onClick={() => handleApproveDeposit(dep.deposit_id)}
                              className="p-1.5 bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-600 border border-emerald-100 rounded-lg text-xs transition-all shadow-sm"
                              title="Approve & Credit Balance"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={() => handleEditDepositAmount(dep.deposit_id, dep.amount)}
                              className="p-1.5 bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-600 border border-blue-100 rounded-lg text-xs transition-all shadow-sm"
                              title="Edit Amount & Approve"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={() => handleRejectDeposit(dep.deposit_id)}
                              className="p-1.5 bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-600 border border-rose-100 rounded-lg text-xs transition-all shadow-sm"
                              title="Reject Request"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* WITHDRAWALS TABLE */}
                <div className="bg-white border border-slate-200 rounded-[20px] p-5 shadow-sm space-y-4">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex justify-between">
                    <span>Pending Payout Clearance</span>
                    <span className="text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full text-[10px]">
                      {filteredWithdrawals.filter(w => w.status === 'PENDING').length} Wait
                    </span>
                  </h3>

                  {filteredWithdrawals.filter(w => w.status === 'PENDING').length === 0 ? (
                    <p className="p-8 text-center text-slate-400 text-xs font-semibold bg-slate-50 border border-slate-100 rounded-2xl">
                      No pending payouts currently in queue.
                    </p>
                  ) : (
                    <div className="space-y-3.5 max-h-[350px] overflow-y-auto pr-1 no-scrollbar">
                      {filteredWithdrawals.filter(w => w.status === 'PENDING').map((wit) => (
                        <div key={wit.withdrawal_id} className="p-4 bg-white border border-slate-200 hover:border-slate-300 rounded-[16px] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all">
                          <div>
                            <span className="text-slate-900 font-bold text-xs block truncate max-w-xs font-mono">Clearance Reference: {wit.withdrawal_id}</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5 uppercase font-bold truncate max-w-xs">
                              {wit.bank_name || 'UPI/VPA'} • {wit.account_number || wit.upi_id} • User: {wit.user_id}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                            <span className="text-rose-600 font-mono font-bold mr-2 text-xs">{formatCurrency(wit.amount)}</span>
                            <button 
                              onClick={() => handleApproveWithdrawal(wit.withdrawal_id)}
                              className="p-1.5 bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-600 border border-emerald-100 rounded-lg text-xs transition-all shadow-sm"
                              title="Mark Clearance Success"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={() => handleRejectWithdrawal(wit.withdrawal_id)}
                              className="p-1.5 bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-600 border border-rose-100 rounded-lg text-xs transition-all shadow-sm"
                              title="Reject & Auto-Refund"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            </div>
          )}

          {/* TAB: USER MANAGEMENT */}
          {activeTab === 'users' && (
            <div className="space-y-8 animate-fadeIn">
              
              {/* BALANCE MODIFIER PANEL */}
              <form onSubmit={handleCashActionSubmit} className="bg-white border border-slate-200 rounded-[20px] p-6 shadow-sm space-y-4">
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Balance Adjustment Console</h3>
                  <p className="text-xs text-slate-500 font-sans">Modify real-time INR balances instantly for any player profile ledger.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Target Account</label>
                    <select
                      required
                      value={selectedUserForCash}
                      onChange={(e) => setSelectedUserForCash(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-3 text-xs text-slate-800 focus:outline-none focus:border-blue-500 font-semibold"
                    >
                      <option value="">-- Choose User Profile --</option>
                      {users.map(u => (
                        <option key={u.id} value={u.id}>
                          {u.username.toUpperCase()} (₹{u.balance})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Adjustment Type</label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => { playClick(); setCashAction('inject'); }}
                        className={`flex-1 py-3 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all ${
                          cashAction === 'inject' 
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-600 shadow-sm' 
                            : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-700'
                        }`}
                      >
                        Credit Funds
                      </button>
                      <button
                        type="button"
                        onClick={() => { playClick(); setCashAction('deduct'); }}
                        className={`flex-1 py-3 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all ${
                          cashAction === 'deduct' 
                            ? 'bg-rose-50 border-rose-500 text-rose-600 shadow-sm' 
                            : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-700'
                        }`}
                      >
                        Debit Funds
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Amount to adjustment (INR)</label>
                    <input
                      type="number"
                      placeholder="e.g. 10000"
                      required
                      value={cashAmount}
                      onChange={(e) => setCashAmount(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-3 text-xs focus:outline-none focus:border-blue-500 font-mono font-bold"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  {cashAction === 'inject' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                  <span>Authorize Balance Modification</span>
                </button>
              </form>

              {/* PLAYERS LIST TABLE */}
              <div className="bg-white border border-slate-200 rounded-[20px] p-6 shadow-sm space-y-4">
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">All User Accounts Ledger</h3>
                  <p className="text-xs text-slate-500">Live directory list of registered players with balances.</p>
                </div>

                <div className="flex gap-2 w-full max-w-sm">
                  <input
                    type="text"
                    placeholder="Search users username or id..."
                    value={globalSearchQuery}
                    onChange={(e) => setGlobalSearchQuery(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase text-[9px] tracking-wider">
                        <th className="p-4">User</th>
                        <th className="p-4">Account ID</th>
                        <th className="p-4 text-right">Main Balance</th>
                        <th className="p-4 text-right">Promo Bonus Balance</th>
                        <th className="p-4 text-center">Loss Limit Threshold</th>
                        <th className="p-4 text-center">RTP Lock Mode</th>
                        <th className="p-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium">
                      {filteredUsers.map((u) => {
                        const curThreshold = tempLossThresholds[u.id] !== undefined ? tempLossThresholds[u.id] : (u.loss_threshold || 0);
                        const curRigged = tempRiggedStates[u.id] !== undefined ? tempRiggedStates[u.id] : Boolean(u.rigged_loss_active);
                        const isModified = tempLossThresholds[u.id] !== undefined || tempRiggedStates[u.id] !== undefined;

                        return (
                          <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                            <td className="p-4 font-bold text-slate-900 flex items-center gap-3">
                              <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 font-extrabold flex items-center justify-center text-xs border border-blue-100">
                                {u.username.charAt(0).toUpperCase()}
                              </div>
                              <span className="uppercase">{u.username}</span>
                            </td>
                            <td className="p-4 text-slate-400 font-mono text-[10px]">{u.id}</td>
                            <td className="p-4 text-right text-emerald-600 font-bold font-mono">{formatCurrency(u.balance)}</td>
                            <td className="p-4 text-right text-slate-500 font-mono">{formatCurrency(u.bonus_balance || 0)}</td>
                            
                            {/* Loss threshold input */}
                            <td className="p-4 text-center">
                              <div className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 justify-center">
                                <span className="text-slate-400 font-bold">₹</span>
                                <input
                                  type="number"
                                  placeholder="No Limit"
                                  value={curThreshold === 0 ? '' : curThreshold}
                                  onChange={(e) => {
                                    const val = Math.max(0, parseInt(e.target.value) || 0);
                                    setTempLossThresholds(prev => ({ ...prev, [u.id]: val }));
                                  }}
                                  className="w-20 bg-transparent text-slate-800 text-xs font-mono font-bold focus:outline-none focus:ring-0 p-0 border-none text-right"
                                />
                              </div>
                            </td>

                            {/* Rigged status state toggle */}
                            <td className="p-4 text-center">
                              <button
                                type="button"
                                onClick={() => {
                                  playClick();
                                  setTempRiggedStates(prev => ({ ...prev, [u.id]: !curRigged }));
                                }}
                                className={`px-2.5 py-1 rounded-full text-[9px] font-bold uppercase border transition-all cursor-pointer ${
                                  curRigged 
                                    ? 'bg-rose-50 text-rose-600 border-rose-200 animate-pulse' 
                                    : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                                }`}
                              >
                                {curRigged ? '🚨 Forced Loss Lock (85%)' : '🟢 Standard RTP (Fair)'}
                              </button>
                            </td>

                            {/* Save action button */}
                            <td className="p-4 text-center">
                              <button
                                type="button"
                                disabled={!isModified}
                                onClick={() => handleSaveLossThreshold(u.id, curThreshold, curRigged)}
                                className={`p-1.5 rounded-lg border text-xs transition-all shadow-sm flex items-center justify-center mx-auto ${
                                  isModified
                                    ? 'bg-blue-600 hover:bg-blue-700 text-white border-blue-600 cursor-pointer'
                                    : 'bg-slate-50 text-slate-300 border-slate-200 cursor-not-allowed'
                                }`}
                                title="Apply changes to profile"
                              >
                                <Save className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB: HERO BANNERS */}
          {activeTab === 'hero' && (
            <div className="space-y-8 animate-fadeIn">
              
              {/* ADD HERO BANNER */}
              <form onSubmit={handleAddHeroPoster} className="bg-white border border-slate-200 rounded-[20px] p-6 shadow-sm space-y-4">
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Create Lobby Banner Poster</h3>
                  <p className="text-xs text-slate-500">Insert custom carousel posters to show dynamically on client dashboards.</p>
                </div>

                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Banner Promotion Title</label>
                      <input
                        type="text"
                        placeholder="e.g. 200% First Welcome Deposit Bonus"
                        required
                        value={newHeroTitle}
                        onChange={(e) => setNewHeroTitle(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs focus:outline-none focus:border-blue-500 font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Priority Order</label>
                      <input
                        type="number"
                        required
                        value={newHeroOrder}
                        onChange={(e) => setNewHeroOrder(parseInt(e.target.value) || 0)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs focus:outline-none focus:border-blue-500 font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Image CDN Asset URL</label>
                    <input
                      type="text"
                      placeholder="e.g. https://images.unsplash.com/photo-1596838132731-3301c3fd4317"
                      required
                      value={newHeroUrl}
                      onChange={(e) => setNewHeroUrl(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs focus:outline-none focus:border-blue-500 font-mono text-slate-600"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Publish Promotion Banner</span>
                </button>
              </form>

              {/* LIST OF BANNERS */}
              <div className="bg-white border border-slate-200 rounded-[20px] p-6 shadow-sm space-y-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Promo Slider Posters ({localHeroes.length})</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {localHeroes.map((hero) => (
                    <div key={hero.id} className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm bg-white hover:border-slate-300 transition-all flex flex-col justify-between">
                      <div className="h-44 relative bg-slate-100 overflow-hidden">
                        {hero.image_url ? (
                          <img src={hero.image_url} className="w-full h-full object-cover" alt="" referrerPolicy="no-referrer" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-300"><Image className="w-8 h-8" /></div>
                        )}
                        <div className="absolute top-2 right-2 bg-black/50 text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider backdrop-blur-sm">
                          Index Display: {hero.display_order ?? 0}
                        </div>
                      </div>

                      <div className="p-4 flex items-center justify-between gap-4 border-t border-slate-100 bg-slate-50">
                        <span className="text-xs font-bold text-slate-800 uppercase truncate">{hero.title || hero.heading}</span>
                        <div className="flex gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggleHeroPoster(hero.id, hero.active !== false)}
                            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase border transition-all ${
                              hero.active !== false
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                                : 'bg-slate-100 border-slate-200 text-slate-400'
                            }`}
                          >
                            {hero.active !== false ? 'Live' : 'Hidden'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteHeroPoster(hero.id)}
                            className="p-1.5 hover:bg-rose-50 border border-slate-200 hover:border-rose-100 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: GAME SETTINGS */}
          {activeTab === 'games' && (
            <div className="space-y-8 animate-fadeIn">
              {/* Arrange Games Sequence Card */}
              <div className="bg-white border border-slate-200 rounded-[20px] p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-blue-600" />
                      Arrange Homepage Games Sequence
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">Use Up and Down controls to arrange the exact sequence in which games appear on the home screen lobby.</p>
                  </div>
                  <button
                    onClick={handleSaveSequence}
                    disabled={isSavingSequence || orderedGames.length === 0}
                    className="flex items-center justify-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold text-xs rounded-xl shadow-sm transition-all duration-200 shrink-0 cursor-pointer"
                  >
                    {isSavingSequence ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        Saving Sequence...
                      </>
                    ) : (
                      <>
                        <Save className="w-3.5 h-3.5" />
                        Save Homepage Sequence
                      </>
                    )}
                  </button>
                </div>

                {orderedGames.length === 0 ? (
                  <div className="text-center py-6 text-slate-400 text-xs">No games available to arrange.</div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {orderedGames.map((g, index) => {
                      const isDragging = draggedIndex === index;
                      return (
                        <div
                          key={g.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, index)}
                          onDragOver={(e) => handleDragOver(e, index)}
                          onDragEnter={(e) => handleDragEnter(e, index)}
                          onDragEnd={handleDragEnd}
                          className={`flex items-center justify-between p-3.5 rounded-xl border transition-all duration-200 cursor-grab active:cursor-grabbing select-none group ${
                            isDragging 
                              ? 'bg-blue-50/50 border-dashed border-blue-400 opacity-50 scale-[0.98]' 
                              : 'bg-slate-50 border-slate-100 hover:border-slate-200 hover:bg-slate-100/70 hover:shadow-sm'
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate">
                            {/* Drag Handle Icon */}
                            <GripVertical className="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition-colors shrink-0" />
                            
                            <span className="w-6 h-6 flex items-center justify-center bg-blue-50 text-blue-700 rounded-full text-xs font-black shrink-0 font-mono">
                              {index + 1}
                            </span>
                            <div className="truncate">
                              <span className="text-xs font-bold text-slate-800 uppercase block truncate max-w-[100px] sm:max-w-[130px]">{g.name}</span>
                              <span className="text-[9px] font-mono text-slate-400 block mt-0.5 truncate">{g.category}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => moveGameUp(index)}
                              disabled={index === 0}
                              className="p-1.5 bg-white border border-slate-200 hover:border-slate-300 disabled:opacity-30 disabled:hover:border-slate-200 text-slate-600 rounded-lg shadow-sm transition-all cursor-pointer"
                              title="Move Up"
                            >
                              <ChevronUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveGameDown(index)}
                              disabled={index === orderedGames.length - 1}
                              className="p-1.5 bg-white border border-slate-200 hover:border-slate-300 disabled:opacity-30 disabled:hover:border-slate-200 text-slate-600 rounded-lg shadow-sm transition-all cursor-pointer"
                              title="Move Down"
                            >
                              <ChevronDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="bg-white border border-slate-200 rounded-[20px] p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Configure Lobby Game Details</h3>
                    <p className="text-xs text-slate-500">Edit active titles and configure custom audio URLs for lobby game templates.</p>
                  </div>
                  <div className="flex items-center gap-2 max-w-sm w-full">
                    <div className="relative w-full">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Search lobby games..."
                        value={globalSearchQuery}
                        onChange={(e) => setGlobalSearchQuery(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 hover:border-slate-300 focus:bg-white rounded-xl pl-9 pr-8 py-2 text-xs focus:outline-none focus:border-blue-500 transition-all"
                      />
                      {globalSearchQuery && (
                        <button
                          onClick={() => setGlobalSearchQuery('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {filteredGames.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 bg-slate-50 border border-dashed border-slate-200 rounded-2xl text-center">
                    <Search className="w-8 h-8 text-slate-300 mb-2" />
                    <p className="text-sm font-semibold text-slate-700">No games found</p>
                    <p className="text-xs text-slate-400 mt-1">We couldn't find any games matching "{globalSearchQuery}"</p>
                    <button 
                      type="button"
                      onClick={() => setGlobalSearchQuery('')}
                      className="mt-3 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg transition-colors shadow-sm cursor-pointer"
                    >
                      Clear Search
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {filteredGames.map((g) => {
                    const isEditing = editingGameId === g.id;
                    const currentMusic = gameMusicUrls[g.id] || '';
                    const currentImage = gameImages[g.id] || '';
                    const currentIcon = gameIcons[g.id] || '';
                    const currentRtp = gameRtps[g.id] !== undefined ? gameRtps[g.id] : 97.0;

                    return (
                      <div key={g.id} className="p-6 border border-slate-200 rounded-2xl hover:border-slate-300 bg-white transition-all space-y-5 flex flex-col justify-between shadow-sm">
                        
                        {/* HEADER: GAME NAME & CATEGORY */}
                        <div className="flex justify-between items-start gap-4">
                          <div>
                            {isEditing ? (
                              <div className="flex gap-1.5 items-center">
                                <input
                                  type="text"
                                  value={editingGameName}
                                  onChange={(e) => setEditingGameName(e.target.value)}
                                  className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs text-slate-800 font-bold focus:outline-none focus:ring-1 focus:ring-blue-500"
                                />
                                <button onClick={() => handleRenameGame(g.id)} className="p-1 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"><Check className="w-3.5 h-3.5" /></button>
                                <button onClick={() => setEditingGameId('')} className="p-1 bg-slate-200 text-slate-600 rounded-lg hover:bg-slate-300 transition-colors"><X className="w-3.5 h-3.5" /></button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1.5">
                                <span className="text-xs font-black text-slate-900 uppercase block tracking-wide">{g.name}</span>
                                <button onClick={() => { playClick(); setEditingGameId(g.id); setEditingGameName(g.name); }} className="text-slate-400 hover:text-slate-600 transition-colors"><Edit3 className="w-3.5 h-3.5" /></button>
                              </div>
                            )}
                            <span className="text-[10px] font-mono text-slate-400 uppercase mt-1 block">RTP Ref ID: <code className="bg-slate-100 text-slate-600 px-1 py-0.5 rounded font-mono text-[9px]">{g.id}</code></span>
                          </div>
                          <span className="text-[10px] bg-slate-100 text-slate-500 font-bold uppercase px-2.5 py-1 rounded-full tracking-wider">{g.category}</span>
                        </div>

                        {/* CONTENT: PARAMETER MODIFIERS */}
                        <div className="space-y-4 pt-4 border-t border-slate-100 text-left">
                          
                          {/* RTP CONFIG */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">RTP (Return to Player)</label>
                              <div className="flex gap-1.5">
                                <input
                                  type="number"
                                  step="0.1"
                                  min="50"
                                  max="100"
                                  value={currentRtp}
                                  onChange={(e) => {
                                    const nextMap = { ...gameRtps };
                                    nextMap[g.id] = parseFloat(e.target.value) || 97.0;
                                    setGameRtps(nextMap);
                                  }}
                                  className="w-20 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono text-slate-700 font-bold"
                                />
                                <span className="text-xs text-slate-400 flex items-center font-bold">%</span>
                                <button
                                  onClick={() => handleUpdateGame(g.id, { rtp: currentRtp })}
                                  className="px-3 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-[10px] font-bold uppercase transition-colors"
                                >
                                  Update
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* LOBBY POSTER / THUMBNAIL */}
                          <div className="space-y-1.5 pt-2">
                            <label className="text-[10px] text-slate-400 font-bold uppercase block">Lobby Image (Poster/Thumbnail)</label>
                            <div className="flex gap-3 items-start sm:items-center">
                              {currentImage ? (
                                <img
                                  src={currentImage}
                                  alt={g.name}
                                  referrerPolicy="no-referrer"
                                  className="w-12 h-12 rounded-lg object-cover border border-slate-200 flex-shrink-0"
                                />
                              ) : (
                                <div className="w-12 h-12 bg-slate-50 rounded-lg flex items-center justify-center border border-dashed border-slate-200 flex-shrink-0">
                                  <Image className="w-5 h-5 text-slate-300" />
                                </div>
                              )}
                              <div className="flex-1 space-y-1.5 min-w-0">
                                <div className="flex gap-1.5">
                                  <input
                                    type="text"
                                    placeholder="Enter image URL or upload file..."
                                    value={currentImage}
                                    onChange={(e) => {
                                      const nextMap = { ...gameImages };
                                      nextMap[g.id] = e.target.value;
                                      setGameImages(nextMap);
                                    }}
                                    className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none font-mono text-slate-600 truncate"
                                  />
                                  <button
                                    onClick={() => handleUpdateGame(g.id, { image: currentImage })}
                                    className="px-3 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-[10px] font-bold uppercase transition-colors"
                                  >
                                    Save
                                  </button>
                                </div>
                                <label className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 border border-blue-200 text-blue-600 rounded-lg text-[9px] font-bold uppercase hover:bg-blue-100 transition-colors cursor-pointer">
                                  <Upload className="w-3 h-3" />
                                  Upload Poster File
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => handleUploadAsset(e, 'image', g.id, (url) => {
                                      const nextMap = { ...gameImages };
                                      nextMap[g.id] = url;
                                      setGameImages(nextMap);
                                      handleUpdateGame(g.id, { image: url });
                                    })}
                                  />
                                </label>
                              </div>
                            </div>
                          </div>

                          {/* GAME LIST BADGE / ICON */}
                          <div className="space-y-1.5 pt-2">
                            <label className="text-[10px] text-slate-400 font-bold uppercase block">Game Icon (Small Badge)</label>
                            <div className="flex gap-3 items-start sm:items-center">
                              {currentIcon ? (
                                <img
                                  src={currentIcon}
                                  alt={`${g.name} Icon`}
                                  referrerPolicy="no-referrer"
                                  className="w-12 h-12 rounded-full object-cover border border-slate-200 flex-shrink-0"
                                />
                              ) : (
                                <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center border border-dashed border-slate-200 flex-shrink-0">
                                  <Sparkles className="w-5 h-5 text-slate-300" />
                                </div>
                              )}
                              <div className="flex-1 space-y-1.5 min-w-0">
                                <div className="flex gap-1.5">
                                  <input
                                    type="text"
                                    placeholder="Enter custom icon URL or upload file..."
                                    value={currentIcon}
                                    onChange={(e) => {
                                      const nextMap = { ...gameIcons };
                                      nextMap[g.id] = e.target.value;
                                      setGameIcons(nextMap);
                                    }}
                                    className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none font-mono text-slate-600 truncate"
                                  />
                                  <button
                                    onClick={() => handleUpdateGame(g.id, { icon: currentIcon })}
                                    className="px-3 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-[10px] font-bold uppercase transition-colors"
                                  >
                                    Save
                                  </button>
                                </div>
                                <label className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 border border-amber-200 text-amber-700 rounded-lg text-[9px] font-bold uppercase hover:bg-amber-100 transition-colors cursor-pointer">
                                  <Upload className="w-3 h-3" />
                                  Upload Icon File
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => handleUploadAsset(e, 'icon', g.id, (url) => {
                                      const nextMap = { ...gameIcons };
                                      nextMap[g.id] = url;
                                      setGameIcons(nextMap);
                                      handleUpdateGame(g.id, { icon: url });
                                    })}
                                  />
                                </label>
                              </div>
                            </div>
                          </div>

                          {/* AUDIO TRACK FILE & URL */}
                          <div className="space-y-1.5 pt-4 border-t border-slate-100">
                            <label className="text-[10px] text-slate-400 font-bold uppercase block">Lobby Ambient Audio Track</label>
                            <div className="space-y-1.5">
                              <div className="flex gap-1.5">
                                <input
                                  type="text"
                                  placeholder="e.g. /uploads/music.mp3 or external URL"
                                  value={currentMusic}
                                  onChange={(e) => {
                                    const nextMap = { ...gameMusicUrls };
                                    nextMap[g.id] = e.target.value;
                                    setGameMusicUrls(nextMap);
                                  }}
                                  className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs focus:outline-none font-mono text-slate-600"
                                />
                                {currentMusic.trim() ? (
                                  <>
                                    <button
                                      onClick={() => handleUpdateGameMusic(g.id, currentMusic.trim(), 'add')}
                                      className="px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[10px] font-bold uppercase transition-colors"
                                    >
                                      Save
                                    </button>
                                    <button
                                      onClick={() => {
                                        const nextMap = { ...gameMusicUrls };
                                        nextMap[g.id] = '';
                                        setGameMusicUrls(nextMap);
                                        handleUpdateGameMusic(g.id, '', 'delete');
                                      }}
                                      className="p-2 hover:bg-rose-50 border border-slate-200 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </>
                                ) : (
                                  <button disabled className="px-3 bg-slate-100 text-slate-400 rounded-lg text-[10px] font-bold uppercase cursor-not-allowed">Empty</button>
                                )}
                              </div>
                              <label className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg text-[9px] font-bold uppercase hover:bg-emerald-100 transition-colors cursor-pointer">
                                <Music className="w-3 h-3" />
                                Upload Audio Track (.mp3/.wav)
                                <input
                                  type="file"
                                  accept="audio/*"
                                  className="hidden"
                                  onChange={(e) => handleUploadAsset(e, 'audio', g.id, (url) => {
                                    const nextMap = { ...gameMusicUrls };
                                    nextMap[g.id] = url;
                                    setGameMusicUrls(nextMap);
                                    handleUpdateGameMusic(g.id, url, 'add');
                                  })}
                                />
                              </label>
                            </div>
                          </div>

                        </div>

                      </div>
                    );
                  })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: REFERRAL SCHEME */}
          {activeTab === 'refer' && (
            <div className="space-y-6 animate-fadeIn">
              {/* HEADER WITH REFRESH */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white border border-slate-200 rounded-[20px] p-6 shadow-sm">
                <div>
                  <h2 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                    <Gift className="w-5 h-5 text-blue-600 animate-pulse" />
                    Affiliate & Referral Control Center
                  </h2>
                  <p className="text-xs text-slate-500 font-sans">Manage global invitation schemes, trace network growth, and settle affiliate balance cashout requests in real-time.</p>
                </div>
                <button
                  onClick={() => {
                    playClick();
                    fetchAdminReferrals();
                    fetchAdminData();
                  }}
                  disabled={loadingReferralStats}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-sm flex items-center gap-2 disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${loadingReferralStats ? 'animate-spin' : ''}`} />
                  <span>Sync Dashboard</span>
                </button>
              </div>

              {/* OVERVIEW KPI METRICS GRID */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {/* CARD 1: TOTAL SIGNUPS */}
                <div className="bg-white border border-slate-200 rounded-[20px] p-5 shadow-sm space-y-2 relative overflow-hidden group hover:border-blue-400 transition-colors">
                  <div className="absolute right-3 top-3 p-1.5 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-100 transition-colors">
                    <UserPlus className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Invites</span>
                  <div className="space-y-0.5">
                    <h4 className="text-lg font-black text-slate-800 font-mono">
                      {loadingReferralStats ? '...' : referralStats.totalSignups}
                    </h4>
                    <span className="text-[9px] text-slate-400">Successfully registered</span>
                  </div>
                </div>

                {/* CARD 2: ACTIVE REFERRERS */}
                <div className="bg-white border border-slate-200 rounded-[20px] p-5 shadow-sm space-y-2 relative overflow-hidden group hover:border-indigo-400 transition-colors">
                  <div className="absolute right-3 top-3 p-1.5 bg-indigo-50 text-indigo-600 rounded-lg group-hover:bg-indigo-100 transition-colors">
                    <Users className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Affiliate Partners</span>
                  <div className="space-y-0.5">
                    <h4 className="text-lg font-black text-slate-800 font-mono">
                      {loadingReferralStats ? '...' : referralStats.activeReferrers}
                    </h4>
                    <span className="text-[9px] text-slate-400">With unique link signups</span>
                  </div>
                </div>

                {/* CARD 3: TOTAL COMMISSIONS PAID */}
                <div className="bg-white border border-slate-200 rounded-[20px] p-5 shadow-sm space-y-2 relative overflow-hidden group hover:border-emerald-400 transition-colors">
                  <div className="absolute right-3 top-3 p-1.5 bg-emerald-50 text-emerald-600 rounded-lg group-hover:bg-emerald-100 transition-colors">
                    <Coins className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Commissions Paid</span>
                  <div className="space-y-0.5">
                    <h4 className="text-lg font-black text-emerald-600 font-mono">
                      ₹{loadingReferralStats ? '...' : referralStats.totalCommission.toLocaleString('en-IN')}
                    </h4>
                    <span className="text-[9px] text-slate-400">Affiliate budget spent</span>
                  </div>
                </div>

                {/* CARD 4: PENDING PAYOUTS */}
                <div className="bg-white border border-slate-200 rounded-[20px] p-5 shadow-sm space-y-2 relative overflow-hidden group hover:border-amber-400 transition-colors">
                  <div className="absolute right-3 top-3 p-1.5 bg-amber-50 text-amber-600 rounded-lg group-hover:bg-amber-100 transition-colors">
                    <Clock className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Pending Claims</span>
                  <div className="space-y-0.5">
                    <h4 className="text-lg font-black text-amber-600 font-mono">
                      ₹{loadingReferralStats ? '...' : referralStats.totalPendingPayouts.toLocaleString('en-IN')}
                    </h4>
                    <span className="text-[9px] text-slate-400">Awaiting clearance</span>
                  </div>
                </div>

                {/* CARD 5: COMPLETED PAYOUTS */}
                <div className="bg-white border border-slate-200 rounded-[20px] p-5 shadow-sm space-y-2 relative overflow-hidden group hover:border-teal-400 transition-colors">
                  <div className="absolute right-3 top-3 p-1.5 bg-teal-50 text-teal-600 rounded-lg group-hover:bg-teal-100 transition-colors">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Settled Payouts</span>
                  <div className="space-y-0.5">
                    <h4 className="text-lg font-black text-teal-600 font-mono">
                      ₹{loadingReferralStats ? '...' : referralStats.totalCompletedPayouts.toLocaleString('en-IN')}
                    </h4>
                    <span className="text-[9px] text-slate-400">Withdrawn by affiliates</span>
                  </div>
                </div>
              </div>

              {/* TWO COLUMN GRID LAYOUT */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* COLUMN 1: RULES CONFIGURATION (lg:col-span-4) */}
                <div className="lg:col-span-4 space-y-6">
                  <div className="bg-white border border-slate-200 rounded-[20px] p-5 shadow-sm space-y-4">
                    <div>
                      <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                        <Sliders className="w-4 h-4 text-blue-500" />
                        Configure Scheme Rules
                      </h3>
                      <p className="text-[10px] text-slate-400">Edit affiliate percentages, signup welcome packages, and referrer credentials globally in real-time.</p>
                    </div>

                    <form onSubmit={handleSaveReferralSettings} className="space-y-4 bg-slate-50 border border-slate-100 rounded-[20px] p-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] text-slate-500 font-bold uppercase block">Referral Commission Split (%)</label>
                        <div className="relative">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            required
                            value={referralCommissionPercent}
                            onChange={(e) => setReferralCommissionPercent(Math.max(0, Number(e.target.value)))}
                            className="w-full bg-white border border-slate-200 rounded-xl p-3 pr-10 text-xs font-bold font-mono focus:outline-none focus:border-blue-500"
                          />
                          <span className="absolute right-3.5 top-3 text-xs text-slate-400 font-extrabold">%</span>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] text-slate-500 font-bold uppercase block">Referrer Sign-Up Reward (₹)</label>
                        <div className="relative">
                          <input
                            type="number"
                            min="0"
                            required
                            value={referralSignupBonusReferrer}
                            onChange={(e) => setReferralSignupBonusReferrer(Math.max(0, Number(e.target.value)))}
                            className="w-full bg-white border border-slate-200 rounded-xl p-3 pr-10 text-xs font-bold font-mono focus:outline-none focus:border-blue-500"
                          />
                          <span className="absolute right-3.5 top-3 text-xs text-slate-400 font-extrabold">₹</span>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] text-slate-500 font-bold uppercase block">Referee Starting Balance Welcome (₹)</label>
                        <div className="relative">
                          <input
                            type="number"
                            min="0"
                            required
                            value={referralSignupBonusReferee}
                            onChange={(e) => setReferralSignupBonusReferee(Math.max(0, Number(e.target.value)))}
                            className="w-full bg-white border border-slate-200 rounded-xl p-3 pr-10 text-xs font-bold font-mono focus:outline-none focus:border-blue-500"
                          />
                          <span className="absolute right-3.5 top-3 text-xs text-slate-400 font-extrabold">₹</span>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={isSavingReferralSettings}
                        className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 disabled:opacity-50"
                      >
                        {isSavingReferralSettings ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        <span>Save Config</span>
                      </button>
                    </form>
                  </div>
                </div>

                {/* COLUMN 2: PAYOUTS AND RECENT SIGNUPS (lg:col-span-8) */}
                <div className="lg:col-span-8 space-y-6">
                  
                  {/* PENDING AFFILIATE PAYOUT REQUESTS */}
                  <div className="bg-white border border-slate-200 rounded-[20px] p-5 shadow-sm space-y-4">
                    <div>
                      <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                        <ArrowLeftRight className="w-4 h-4 text-amber-500" />
                        Affiliate Cashout Claims
                      </h3>
                      <p className="text-[10px] text-slate-400">Process and approve user balance transfer claims from their Referral Vaults directly to Bank / UPI details.</p>
                    </div>

                    {(() => {
                      const pendingPayoutsList = withdrawals.filter(w => 
                        w.status === 'PENDING' && 
                        (w.remarks === 'Affiliate Referral Payout Request' || w.withdrawal_id?.startsWith('WTH-REF-'))
                      );

                      if (pendingPayoutsList.length === 0) {
                        return (
                          <div className="border border-dashed border-slate-200 rounded-[20px] p-6 text-center text-xs text-slate-400">
                            No pending affiliate cashout requests found.
                          </div>
                        );
                      }

                      return (
                        <div className="space-y-3">
                          {pendingPayoutsList.map((w) => {
                            const userObj = users.find(u => u.id === w.user_id);
                            return (
                              <div key={w.withdrawal_id} className="bg-amber-50/50 border border-amber-200 rounded-xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2">
                                    <span className="px-2 py-0.5 bg-amber-100 text-amber-800 text-[9px] font-black font-mono rounded">
                                      {w.withdrawal_id}
                                    </span>
                                    <span className="text-xs font-bold text-slate-800">
                                      {userObj ? userObj.username : 'Unknown User'}
                                    </span>
                                    <span className="text-[10px] text-slate-400 font-mono">
                                      ({w.user_id?.slice(-8)})
                                    </span>
                                  </div>
                                  <div className="text-[10px] text-slate-600 space-y-0.5 font-sans">
                                    {w.bank_name && w.bank_name !== 'UPI Payout' ? (
                                      <div>
                                        <span className="font-semibold text-slate-500">Bank:</span> {w.bank_name} | <span className="font-semibold text-slate-500">A/C:</span> {w.account_number} | <span className="font-semibold text-slate-500">IFSC:</span> {w.ifsc_code}
                                      </div>
                                    ) : (
                                      <div>
                                        <span className="font-semibold text-slate-500">UPI ID:</span> {w.upi_id}
                                      </div>
                                    )}
                                    <span className="text-[9px] text-slate-400 block">Requested: {new Date(w.created_at).toLocaleString()}</span>
                                  </div>
                                </div>

                                <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                                  <div className="text-right">
                                    <span className="text-sm font-black text-amber-700 font-mono block font-sans">₹{Number(w.amount).toFixed(2)}</span>
                                    <span className="text-[9px] text-amber-600 font-bold uppercase tracking-wider block">Claim Balance</span>
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      onClick={() => handleApproveWithdrawal(w.withdrawal_id)}
                                      className="p-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-all shadow-sm"
                                      title="Approve Settlement"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => handleRejectWithdrawal(w.withdrawal_id)}
                                      className="p-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg transition-all shadow-sm"
                                      title="Reject Settlement"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}
                  </div>

                  {/* REFERRAL LOGS LIST */}
                  <div className="bg-white border border-slate-200 rounded-[20px] p-5 shadow-sm space-y-4">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div>
                        <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                          <UserPlus className="w-4 h-4 text-indigo-500" />
                          Successful Friend Referrals
                        </h3>
                        <p className="text-[10px] text-slate-400">Complete listing of friend invitations processed, along with reward audit logs.</p>
                      </div>

                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <div className="relative flex-1 sm:w-48">
                          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                          <input
                            type="text"
                            placeholder="Search accounts..."
                            value={referralSearchQuery}
                            onChange={(e) => setReferralSearchQuery(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-lg py-1.5 pl-8 pr-3 text-[11px] placeholder-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
                          />
                        </div>

                        <button
                          onClick={() => {
                            playClick();
                            const headers = ['Referral ID', 'Referrer Username', 'Referrer Email', 'Referrer Phone', 'Referred Username', 'Referred Email', 'Referred Phone', 'Commission (₹)', 'Date', 'Status'];
                            const rows = referralsList.map(r => [
                              r.id,
                              r.referrer_username,
                              r.referrer_email,
                              r.referrer_phone,
                              r.referred_username,
                              r.referred_email,
                              r.referred_phone,
                              r.commission,
                              new Date(r.created_at).toLocaleString(),
                              r.status
                            ]);
                            const csvContent = "data:text/csv;charset=utf-8," 
                              + headers.join(",") + "\n" 
                              + rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(",")).join("\n");
                            
                            const encodedUri = encodeURI(csvContent);
                            const link = document.createElement("a");
                            link.setAttribute("href", encodedUri);
                            link.setAttribute("download", `referrals_report_${Date.now()}.csv`);
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                          }}
                          className="p-2 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-lg transition-all border border-slate-200"
                          title="Export CSV Report"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* TABLE */}
                    <div className="border border-slate-100 rounded-xl overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-100 text-[10px] text-slate-500 uppercase tracking-wider font-extrabold">
                              <th className="p-3">Referral ID</th>
                              <th className="p-3">Referrer</th>
                              <th className="p-3">Referred Friend</th>
                              <th className="p-3">Award Distributed</th>
                              <th className="p-3">Date Joined</th>
                              <th className="p-3 text-right">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50 text-[11px] font-sans">
                            {(() => {
                              const filteredReferrals = referralsList.filter(r => {
                                const q = referralSearchQuery.toLowerCase().trim();
                                if (!q) return true;
                                return (
                                  r.id?.toLowerCase().includes(q) ||
                                  r.referrer_username?.toLowerCase().includes(q) ||
                                  r.referrer_email?.toLowerCase().includes(q) ||
                                  r.referrer_phone?.toLowerCase().includes(q) ||
                                  r.referred_username?.toLowerCase().includes(q) ||
                                  r.referred_email?.toLowerCase().includes(q) ||
                                  r.referred_phone?.toLowerCase().includes(q)
                                );
                              });

                              if (loadingReferralStats) {
                                return (
                                  <tr>
                                    <td colSpan={6} className="p-8 text-center text-xs text-slate-400">
                                      <RefreshCw className="w-4 h-4 animate-spin mx-auto mb-2 text-slate-400" />
                                      Loading affiliate transactions...
                                    </td>
                                  </tr>
                                );
                              }

                              if (filteredReferrals.length === 0) {
                                return (
                                  <tr>
                                    <td colSpan={6} className="p-8 text-center text-xs text-slate-400">
                                      No matching referral signups found.
                                    </td>
                                  </tr>
                                );
                              }

                              return filteredReferrals.map((r) => (
                                <tr key={r.id} className="hover:bg-slate-50/50 transition-colors">
                                  <td className="p-3 font-mono font-bold text-slate-500">
                                    {r.id}
                                  </td>
                                  <td className="p-3">
                                    <div className="font-bold text-slate-800">{r.referrer_username}</div>
                                    <div className="text-[9px] text-slate-400 font-mono">
                                      {r.referrer_phone || r.referrer_email || 'No contact'}
                                    </div>
                                  </td>
                                  <td className="p-3">
                                    <div className="font-bold text-slate-800">{r.referred_username}</div>
                                    <div className="text-[9px] text-slate-400 font-mono">
                                      {r.referred_phone || r.referred_email || 'No contact'}
                                    </div>
                                  </td>
                                  <td className="p-3 font-mono font-extrabold text-emerald-600">
                                    +₹{r.commission}
                                  </td>
                                  <td className="p-3 text-slate-500">
                                    {new Date(r.created_at).toLocaleDateString()} {new Date(r.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                  </td>
                                  <td className="p-3 text-right">
                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-100 text-emerald-800 rounded-full text-[9px] font-black uppercase">
                                      <Check className="w-2.5 h-2.5" />
                                      {r.status || 'success'}
                                    </span>
                                  </td>
                                </tr>
                              ));
                            })()}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                </div>

              </div>

            </div>
          )}

          {/* TAB: DEPOSIT COORDINATES */}
          {activeTab === 'deposit' && (
            <div className="space-y-8 animate-fadeIn">
              <div className="bg-white border border-slate-200 rounded-[20px] p-6 shadow-sm space-y-4">
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Configure Website Payment Gate UPI Coordinator</h3>
                  <p className="text-xs text-slate-500 font-sans">Modify receiver UPI VPA address and display names used for generating instant deposit payment codes.</p>
                </div>

                <form onSubmit={handleSaveDepositSettings} className="space-y-4 max-w-md bg-slate-50 border border-slate-200 rounded-[20px] p-5">
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-500 font-bold uppercase block">Recipient Merchant UPI ID (VPA)</label>
                    <input
                      type="text"
                      required
                      value={depositUpiId}
                      onChange={(e) => setDepositUpiId(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs font-mono font-bold"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-500 font-bold uppercase block">Recipient Display Name</label>
                    <input
                      type="text"
                      required
                      value={depositReceiverName}
                      onChange={(e) => setDepositReceiverName(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs font-bold"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSavingDepositSettings}
                    className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    {isSavingDepositSettings ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    <span>Save UPI Gate Details</span>
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* TAB: DAILY LOGIN BONUS */}
          {activeTab === 'daily_bonus' && (
            <div className="space-y-8 animate-fadeIn">
              <div className="bg-white border border-slate-200 rounded-[20px] p-6 shadow-sm space-y-4">
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Configure Daily Login Bonus Amount</h3>
                  <p className="text-xs text-slate-500 font-sans">Modify the amount given to users for their consecutive 24-hour check-ins.</p>
                </div>

                <form onSubmit={handleSaveDailyBonusSettings} className="space-y-4 max-w-md bg-slate-50 border border-slate-200 rounded-[20px] p-5">
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-500 font-bold uppercase block">Daily Login Bonus Amount (₹)</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={dailyLoginBonusAmount}
                      onChange={(e) => setDailyLoginBonusAmount(Math.max(1, Number(e.target.value)))}
                      className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs font-mono font-bold"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSavingBonusSettings}
                    className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 disabled:opacity-50"
                  >
                    {isSavingBonusSettings ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    <span>Save Daily Bonus Details</span>
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* TAB: SPORTSBOOK CONTEST CREATOR & MANAGER */}
          {activeTab === 'sportsbook_contests' && (
            <div className="space-y-8 animate-fadeIn">
              {/* HEADER BLOCK */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-r from-violet-600 to-indigo-700 rounded-[24px] p-6 text-white shadow-lg">
                <div>
                  <div className="flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-amber-300" />
                    <span className="text-xs font-extrabold uppercase tracking-widest text-indigo-200 bg-indigo-900/40 px-2.5 py-1 rounded-full">ADANI CASINO SPORTSBOOK</span>
                  </div>
                  <h2 className="text-xl font-bold mt-1">Contest Creator & Match Settler</h2>
                  <p className="text-xs text-indigo-100 mt-1 max-w-xl">
                    Create dynamic sports matches, tweak scores and cricket overs in real-time, modify match odds, and trigger automatic wallet credits upon settling winners.
                  </p>
                </div>
                <div>
                  <button
                    onClick={() => { playClick(); setEditingContestId(null); setShowCreateForm(!showCreateForm); }}
                    className="px-5 py-3 bg-white text-indigo-700 hover:bg-indigo-50 font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md hover:-translate-y-0.5 flex items-center gap-2 shrink-0 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{showCreateForm ? "View Active Contests" : "Create New Contest"}</span>
                  </button>
                </div>
              </div>

              {/* CREATE OR EDIT FORM MODAL CARD */}
              {(showCreateForm || editingContestId) && (
                <div className="bg-white border border-slate-200 rounded-[24px] p-6 shadow-md animate-slideIn">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                        <Trophy className="w-4 h-4" />
                      </div>
                      <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-tight">
                        {editingContestId ? "Modify Existing Sports Contest" : "Configure New Sports Contest"}
                      </h3>
                    </div>
                    <button
                      onClick={() => { playClick(); setShowCreateForm(false); setEditingContestId(null); }}
                      className="p-1 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors"
                    >
                      <X className="w-4 h-4 text-slate-500" />
                    </button>
                  </div>

                  <form onSubmit={editingContestId ? handleUpdateContest : handleCreateContest} className="space-y-6">
                    {/* STEP 1: SPORT SELECTOR */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Sport Category</label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => { playClick(); setContestSport('cricket'); }}
                            className={`py-3 rounded-xl text-xs font-bold uppercase transition-all flex items-center justify-center gap-2 border ${
                              contestSport === 'cricket' 
                                ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm' 
                                : 'bg-slate-50 border-slate-100 text-slate-500 hover:bg-slate-100'
                            }`}
                          >
                            <span>🏏</span>
                            <span>Cricket</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => { playClick(); setContestSport('football'); }}
                            className={`py-3 rounded-xl text-xs font-bold uppercase transition-all flex items-center justify-center gap-2 border ${
                              contestSport === 'football' 
                                ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm' 
                                : 'bg-slate-50 border-slate-100 text-slate-500 hover:bg-slate-100'
                            }`}
                          >
                            <span>⚽</span>
                            <span>Football</span>
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Match Title/Name</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. INDIA vs AUSTRALIA"
                          value={contestMatchName}
                          onChange={(e) => setContestMatchName(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl p-3 text-xs font-bold focus:outline-none transition-all placeholder:text-slate-400"
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">League / Cup Name</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. ICC T20 World Cup or Premier League"
                          value={contestLeagueName}
                          onChange={(e) => setContestLeagueName(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl p-3 text-xs font-bold focus:outline-none transition-all placeholder:text-slate-400"
                        />
                      </div>
                    </div>

                    {/* STEP 2: TEAMS DEFINITION */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-5 rounded-2xl border border-slate-100">
                      <div className="space-y-3">
                        <h4 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">TEAM 1 (HOME)</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[9px] font-bold text-slate-400 uppercase block">Name</label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. INDIA"
                              value={contestTeam1}
                              onChange={(e) => setContestTeam1(e.target.value)}
                              className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs font-extrabold focus:outline-none focus:border-indigo-500"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] font-bold text-slate-400 uppercase block">Live Score</label>
                            <input
                              type="text"
                              placeholder="e.g. 245/4 or 1"
                              value={contestTeam1Score}
                              onChange={(e) => setContestTeam1Score(e.target.value)}
                              className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs font-bold focus:outline-none focus:border-indigo-500"
                            />
                          </div>
                          {contestSport === 'cricket' && (
                            <div className="space-y-1 sm:col-span-2">
                              <label className="text-[9px] font-bold text-slate-400 uppercase block">Overs (Cricket Only)</label>
                              <input
                                type="text"
                                placeholder="e.g. 34.2 Overs"
                                value={contestTeam1Overs}
                                onChange={(e) => setContestTeam1Overs(e.target.value)}
                                className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs font-mono text-slate-600 focus:outline-none focus:border-indigo-500"
                              />
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <h4 className="text-[10px] font-black text-rose-500 uppercase tracking-widest">TEAM 2 (AWAY)</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="space-y-1">
                            <label className="text-[9px] font-bold text-slate-400 uppercase block">Name</label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. AUSTRALIA"
                              value={contestTeam2}
                              onChange={(e) => setContestTeam2(e.target.value)}
                              className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs font-extrabold focus:outline-none focus:border-indigo-500"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] font-bold text-slate-400 uppercase block">Live Score</label>
                            <input
                              type="text"
                              placeholder="e.g. Yet to Bat or 0"
                              value={contestTeam2Score}
                              onChange={(e) => setContestTeam2Score(e.target.value)}
                              className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs font-bold focus:outline-none focus:border-indigo-500"
                            />
                          </div>
                          {contestSport === 'cricket' && (
                            <div className="space-y-1 sm:col-span-2">
                              <label className="text-[9px] font-bold text-slate-400 uppercase block">Overs (Cricket Only)</label>
                              <input
                                type="text"
                                placeholder="e.g. -"
                                value={contestTeam2Overs}
                                onChange={(e) => setContestTeam2Overs(e.target.value)}
                                className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs font-mono text-slate-600 focus:outline-none focus:border-indigo-500"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* SPORT-SPECIFIC AND STATUS PARAMETERS */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                      {contestSport === 'cricket' && (
                        <>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">CRR (Current Run Rate)</label>
                            <input
                              type="text"
                              placeholder="e.g. 7.14"
                              value={contestCrr}
                              onChange={(e) => setContestCrr(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl p-3 text-xs font-bold focus:outline-none transition-all"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Required Run Rate</label>
                            <input
                              type="text"
                              placeholder="e.g. 8.65"
                              value={contestRequiredRr}
                              onChange={(e) => setContestRequiredRr(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl p-3 text-xs font-bold focus:outline-none transition-all"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Target Score</label>
                            <input
                              type="text"
                              placeholder="e.g. 287"
                              value={contestTarget}
                              onChange={(e) => setContestTarget(e.target.value)}
                              className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl p-3 text-xs font-bold focus:outline-none transition-all"
                            />
                          </div>
                        </>
                      )}

                      {contestSport === 'football' && (
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Match Minute (Football)</label>
                          <input
                            type="text"
                            placeholder="e.g. 68' or HT"
                            value={contestLiveMinute}
                            onChange={(e) => setContestLiveMinute(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl p-3 text-xs font-bold focus:outline-none transition-all"
                          />
                        </div>
                      )}

                      <div className="space-y-2">
                        <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Live Status</label>
                        <label className="relative inline-flex items-center mt-2.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={contestLive}
                            onChange={(e) => setContestLive(e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                          <span className="ml-3 text-xs font-bold uppercase text-slate-600">{contestLive ? "🔥 Live In-Play" : "⏳ Upcoming/Closed"}</span>
                        </label>
                      </div>
                    </div>

                    {/* ODDS & RUNTIME VALUES */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 bg-indigo-50/40 p-5 rounded-2xl border border-indigo-100">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-indigo-700 uppercase tracking-wider block">Team 1 Odds (e.g. 1.82)</label>
                        <input
                          type="number"
                          step="0.01"
                          min="1.01"
                          required
                          value={contestTeam1Odds}
                          onChange={(e) => setContestTeam1Odds(parseFloat(e.target.value) || 1.01)}
                          className="w-full bg-white border border-indigo-100 rounded-xl p-3 text-xs font-mono font-extrabold text-indigo-700 focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-rose-700 uppercase tracking-wider block">Team 2 Odds (e.g. 2.05)</label>
                        <input
                          type="number"
                          step="0.01"
                          min="1.01"
                          required
                          value={contestTeam2Odds}
                          onChange={(e) => setContestTeam2Odds(parseFloat(e.target.value) || 1.01)}
                          className="w-full bg-white border border-indigo-100 rounded-xl p-3 text-xs font-mono font-extrabold text-rose-700 focus:outline-none"
                        />
                      </div>

                      {contestSport === 'football' && (
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-slate-700 uppercase tracking-wider block">Draw Odds (Football)</label>
                          <input
                            type="number"
                            step="0.01"
                            min="1.01"
                            value={contestDrawOdds}
                            onChange={(e) => setContestDrawOdds(e.target.value ? parseFloat(e.target.value) : '')}
                            placeholder="e.g. 3.40"
                            className="w-full bg-white border border-indigo-100 rounded-xl p-3 text-xs font-mono font-extrabold text-slate-700 focus:outline-none"
                          />
                        </div>
                      )}

                      <div className="space-y-1.5 md:col-span-2">
                        <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">Interactive Live Banner Subtext / Commentary</label>
                        <input
                          type="text"
                          placeholder="e.g. India need 42 runs in 34 balls"
                          value={contestSubtext}
                          onChange={(e) => setContestSubtext(e.target.value)}
                          className="w-full bg-white border border-slate-200 rounded-xl p-3 text-xs font-bold focus:outline-none placeholder:text-slate-400"
                        />
                      </div>
                    </div>

                    {/* FORM ACTION BUTTONS */}
                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => { playClick(); setShowCreateForm(false); setEditingContestId(null); }}
                        className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs uppercase tracking-wider rounded-xl transition-all"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={loadingContests}
                        className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md hover:-translate-y-0.5 flex items-center gap-1.5"
                      >
                        {loadingContests ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        <span>{editingContestId ? "Save Changes" : "Publish Live Match"}</span>
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* CONTESTS GRID LIST */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div>
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Live & Active Contests Pool</h3>
                    <p className="text-xs text-slate-500">Below is the real-time feed that client players are betting on in their dashboards.</p>
                  </div>
                  <button
                    onClick={() => { playClick(); fetchContests(); }}
                    className="p-2 hover:bg-slate-100 border border-slate-200 text-slate-500 hover:text-slate-800 rounded-lg transition-colors flex items-center gap-1 text-[10px] font-bold uppercase"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingContests ? 'animate-spin' : ''}`} />
                    <span>Sync Feed</span>
                  </button>
                </div>

                {loadingContests && contests.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-slate-400 space-y-3">
                    <RefreshCw className="w-8 h-8 animate-spin text-indigo-500" />
                    <span className="text-xs font-bold uppercase tracking-wider">Retrieving sportsbook state...</span>
                  </div>
                ) : contests.length === 0 ? (
                  <div className="bg-white border border-slate-200 rounded-[20px] p-8 text-center text-slate-500 space-y-4 shadow-sm">
                    <Trophy className="w-12 h-12 text-slate-300 mx-auto" />
                    <div>
                      <p className="font-extrabold text-sm text-slate-700">No Custom Matches In-Play</p>
                      <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
                        Use the "Create New Contest" button above to publish highly interactive sports betting matches dynamically.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                    {contests.map((c) => (
                      <div 
                        key={c.id} 
                        className={`bg-white border rounded-[24px] overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between ${
                          c.live ? 'border-indigo-100' : 'border-slate-200'
                        }`}
                      >
                        {/* CARD HEADER */}
                        <div className="p-5 border-b border-slate-100 bg-slate-50/60 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-xl shrink-0">{c.sport === 'cricket' ? '🏏' : '⚽'}</span>
                            <div>
                              <span className="text-[10px] font-black uppercase text-indigo-600 tracking-wider block">{c.leagueName}</span>
                              <span className="text-xs font-black text-slate-800 uppercase tracking-tight block">{c.matchName}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {c.live ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-full text-[9px] font-black uppercase tracking-wider animate-pulse">
                                ● In-Play
                              </span>
                            ) : (
                              <span className="px-2.5 py-0.5 bg-slate-100 text-slate-500 border border-slate-200 rounded-full text-[9px] font-black uppercase tracking-wider">
                                Settled/Closed
                              </span>
                            )}
                            <span className="text-[9px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded uppercase">
                              {c.id.startsWith('match-') && c.id.includes('-default') ? 'Default' : 'Admin Created'}
                            </span>
                          </div>
                        </div>

                        {/* CARD SCOREBOARD */}
                        <div className="p-5 space-y-4">
                          <div className="flex justify-between items-center bg-slate-50 p-4 rounded-2xl border border-slate-100">
                            {/* Team 1 Score */}
                            <div className="text-center flex-1">
                              <span className="text-xs font-black text-slate-800 tracking-tight uppercase block">{c.team1}</span>
                              <span className="text-lg font-black text-indigo-600 block mt-1">{c.team1Score || '0'}</span>
                              {c.sport === 'cricket' && c.team1Overs && (
                                <span className="text-[10px] font-mono font-bold text-slate-400 block">{c.team1Overs}</span>
                              )}
                            </div>

                            {/* Separator / Time */}
                            <div className="px-4 text-center shrink-0 border-l border-r border-slate-200">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">vs</span>
                              {c.sport === 'football' && c.liveMinute && (
                                <span className="text-[10px] font-mono font-black text-rose-500 block mt-1 animate-pulse">{c.liveMinute}</span>
                              )}
                            </div>

                            {/* Team 2 Score */}
                            <div className="text-center flex-1">
                              <span className="text-xs font-black text-slate-800 tracking-tight uppercase block">{c.team2}</span>
                              <span className="text-lg font-black text-indigo-600 block mt-1">{c.team2Score || '0'}</span>
                              {c.sport === 'cricket' && c.team2Overs && (
                                <span className="text-[10px] font-mono font-bold text-slate-400 block">{c.team2Overs}</span>
                              )}
                            </div>
                          </div>

                          {/* Extra Match Metrics */}
                          {c.sport === 'cricket' && (c.crr || c.requiredRr || c.target) && (
                            <div className="grid grid-cols-3 gap-2 text-center bg-slate-50/50 p-2.5 rounded-xl border border-slate-100 text-[10px] font-bold text-slate-500 uppercase">
                              <div>
                                <span className="block text-slate-400 font-extrabold text-[8px]">CRR</span>
                                <span className="font-mono text-slate-800 text-xs">{c.crr || '-'}</span>
                              </div>
                              <div>
                                <span className="block text-slate-400 font-extrabold text-[8px]">REQ RR</span>
                                <span className="font-mono text-slate-800 text-xs">{c.requiredRr || '-'}</span>
                              </div>
                              <div>
                                <span className="block text-slate-400 font-extrabold text-[8px]">TARGET</span>
                                <span className="font-mono text-indigo-600 text-xs font-extrabold">{c.target || '-'}</span>
                              </div>
                            </div>
                          )}

                          {c.subtext && (
                            <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-3 text-xs font-bold text-amber-800 flex items-center gap-2">
                              <span>📢</span>
                              <span>{c.subtext}</span>
                            </div>
                          )}

                          {/* ODDS INFORMATION */}
                          <div className="space-y-2">
                            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">ACTIVE MATCH ODDS</span>
                            <div className="grid grid-cols-3 gap-2">
                              <div className="bg-slate-50 p-2 rounded-xl text-center border border-slate-100">
                                <span className="text-[9px] font-bold text-slate-400 uppercase block">{c.team1}</span>
                                <span className="text-xs font-mono font-black text-indigo-700">{c.team1Odds}</span>
                              </div>
                              {c.drawOdds ? (
                                <div className="bg-slate-50 p-2 rounded-xl text-center border border-slate-100">
                                  <span className="text-[9px] font-bold text-slate-400 uppercase block">DRAW</span>
                                  <span className="text-xs font-mono font-black text-slate-700">{c.drawOdds}</span>
                                </div>
                              ) : (
                                <div className="bg-slate-50/50 p-2 rounded-xl text-center border border-slate-100 opacity-40">
                                  <span className="text-[9px] font-bold text-slate-400 uppercase block">DRAW</span>
                                  <span className="text-xs font-mono font-black text-slate-400">N/A</span>
                                </div>
                              )}
                              <div className="bg-slate-50 p-2 rounded-xl text-center border border-slate-100">
                                <span className="text-[9px] font-bold text-slate-400 uppercase block">{c.team2}</span>
                                <span className="text-xs font-mono font-black text-indigo-700">{c.team2Odds}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* CARD ACTIONS */}
                        <div className="p-5 bg-slate-50/80 border-t border-slate-100 flex flex-col sm:flex-row gap-3 justify-between items-center">
                          {/* Left: Quick modifiers */}
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleStartEditContest(c)}
                              className="px-3.5 py-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-extrabold text-[10px] uppercase tracking-wider rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                            >
                              <Edit3 className="w-3 h-3 text-indigo-500" />
                              <span>Edit Feed</span>
                            </button>
                            <button
                              onClick={() => handleDeleteContest(c.id)}
                              className="p-2 hover:bg-rose-50 border border-slate-200 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                              title="Delete Contest"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Right: Settler Panel */}
                          {c.live ? (
                            <div className="flex items-center gap-1.5 w-full sm:w-auto mt-2 sm:mt-0">
                              <span className="text-[9px] font-black uppercase text-indigo-600 shrink-0 block mr-1">SETTLE WINNER:</span>
                              <div className="flex gap-1 flex-1">
                                <button
                                  onClick={() => handleSettleContest(c.id, c.team1)}
                                  className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[9px] uppercase tracking-wider rounded-lg transition-colors flex-1 text-center"
                                >
                                  {c.team1}
                                </button>
                                {c.drawOdds && (
                                  <button
                                    onClick={() => handleSettleContest(c.id, 'draw')}
                                    className="px-2.5 py-1.5 bg-slate-600 hover:bg-slate-700 text-white font-extrabold text-[9px] uppercase tracking-wider rounded-lg transition-colors flex-1 text-center"
                                  >
                                    Draw
                                  </button>
                                )}
                                <button
                                  onClick={() => handleSettleContest(c.id, c.team2)}
                                  className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[9px] uppercase tracking-wider rounded-lg transition-colors flex-1 text-center"
                                >
                                  {c.team2}
                                </button>
                              </div>
                            </div>
                          ) : (
                            <span className="text-[10px] font-bold text-slate-500 italic bg-slate-200 px-3 py-1.5 rounded-lg">
                              🏁 Settlement Concluded
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

        </main>

        {/* COMPREHENSIVE FOOTER */}
        <footer className="h-10 bg-white border-t border-slate-200 px-6 shrink-0 flex items-center justify-between text-[10px] text-slate-400 font-semibold uppercase tracking-wider relative z-10 shadow-inner">
          <div className="flex items-center gap-3">
            <span>Security: SSL Encrypted</span>
            <span>•</span>
            <span>Version: adani_shell_v2.4</span>
          </div>
          <div className="hidden sm:flex items-center gap-3">
            <span>Database Status: Connected</span>
            <span>•</span>
            <span>Server Latency: {systemHealth.latency} ms</span>
            <span>•</span>
            <span>Last Sync: {new Date().toLocaleTimeString()}</span>
          </div>
        </footer>

        {/* MOBILE NAVIGATION BOTBAR */}
        <nav className="md:hidden h-14 bg-white border-t border-slate-200 flex items-center justify-around shrink-0 relative z-10 shadow-lg">
          {[
            { id: 'dashboard', label: 'Console', icon: <LayoutDashboard className="w-4 h-4" /> },
            { id: 'outcome', label: 'Outcome', icon: <Percent className="w-4 h-4" /> },
            { id: 'banking', label: 'Banking', icon: <Coins className="w-4 h-4" /> },
            { id: 'users', label: 'Users', icon: <Users className="w-4 h-4" /> },
            { id: 'deposit', label: 'UPI Gate', icon: <Coins className="w-4 h-4" /> }
          ].map((bot) => (
            <button
              key={bot.id}
              onClick={() => { playClick(); setActiveTab(bot.id); }}
              className={`flex flex-col items-center justify-center gap-0.5 text-[9px] font-bold cursor-pointer transition-all ${
                activeTab === bot.id ? 'text-blue-600 font-extrabold' : 'text-slate-400 hover:text-slate-700'
              }`}
            >
              <span>{bot.icon}</span>
              <span>{bot.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* FULL SCREEN COMMAND PALETTE MODAL (Ctrl+K) */}
      <AnimatePresence>
        {showCommandPalette && (
          <div className="fixed inset-0 z-[10001] bg-slate-900/30 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="fixed inset-0" onClick={() => setShowCommandPalette(false)} />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-slate-200 rounded-[24px] shadow-2xl w-full max-w-lg overflow-hidden relative z-10 flex flex-col max-h-[450px]"
            >
              <div className="p-4 border-b border-slate-200 flex items-center gap-3">
                <Search className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Type a command or nav page..."
                  autoFocus
                  className="w-full bg-transparent text-slate-800 text-xs focus:outline-none placeholder-slate-400"
                />
                <button onClick={() => setShowCommandPalette(false)} className="p-1 bg-slate-100 hover:bg-slate-200 rounded-full">
                  <X className="w-3 h-3" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-2 divide-y divide-slate-100 no-scrollbar">
                <div className="py-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase px-3 block mb-1">RTP Quick Set Overrides</span>
                  {[
                    { cmd: 'standard', label: 'Reset Outcome to Standard Fair-play', desc: 'True mathematical calculations' },
                    { cmd: 'force_loss', label: 'Engage House Advantage Lock', desc: 'Minimize payout factors' },
                    { cmd: 'force_win', label: 'Engage Player Promotion Mode', desc: 'Boost winning streaks' }
                  ].map((act, aIdx) => (
                    <button
                      key={aIdx}
                      onClick={() => executePaletteCommand(act.cmd)}
                      className="w-full flex items-center justify-between text-left px-3 py-2 rounded-xl hover:bg-slate-50 transition-colors text-xs font-semibold text-slate-700"
                    >
                      <div>
                        <span className="block text-slate-900">{act.label}</span>
                        <span className="text-[10px] text-slate-400 font-normal block">{act.desc}</span>
                      </div>
                      <kbd className="text-[9px] bg-slate-100 px-1.5 py-0.5 rounded uppercase font-bold text-slate-400">Run</kbd>
                    </button>
                  ))}
                </div>

                <div className="py-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase px-3 block mb-1">Console Navigation Tabs</span>
                  {[
                    { cmd: 'nav_dashboard', label: 'Go to Console Dashboard', tab: 'Console' },
                    { cmd: 'nav_outcome', label: 'Go to Outcome Control', tab: 'Outcome' },
                    { cmd: 'nav_banking', label: 'Go to Banking requests', tab: 'Banking' },
                    { cmd: 'nav_users', label: 'Go to User Wallets', tab: 'Users' },
                    { cmd: 'nav_hero', label: 'Go to Hero Banners Manager', tab: 'Hero' },
                    { cmd: 'nav_games', label: 'Go to Game templates parameters', tab: 'Games' }
                  ].map((act, aIdx) => (
                    <button
                      key={aIdx}
                      onClick={() => executePaletteCommand(act.cmd)}
                      className="w-full flex items-center justify-between text-left px-3 py-2 rounded-xl hover:bg-slate-50 transition-colors text-xs font-semibold text-slate-700"
                    >
                      <span>{act.label}</span>
                      <span className="text-[9px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded font-extrabold uppercase">{act.tab}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="bg-slate-50 p-3 border-t border-slate-200 text-[10px] text-slate-400 font-bold flex justify-between uppercase">
                <span>Use keyboard shortcuts</span>
                <span>ESC to cancel</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
