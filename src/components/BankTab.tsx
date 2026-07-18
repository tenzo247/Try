import { useState, FormEvent, useEffect, MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import { apiFetch } from '../utils/api';
import { UserProfile, Transaction } from '../types';
import { Clock, ShieldCheck, CreditCard, ChevronRight, Coins, QrCode, Copy, Check, ExternalLink, AlertCircle, RefreshCw, Smartphone, History, Lock, Eye, EyeOff, Building, Landmark, Trash2, Edit3, Plus, ArrowLeft, ArrowRight, CheckCircle2, X, ChevronDown, Calendar, Filter, Headphones, Zap, Bell, Wallet } from 'lucide-react';
import { playClick, playHover } from '../utils/audio';
import { motion, AnimatePresence } from 'motion/react';

interface UPIAccount {
  id: string;
  nickname: string;
  upiId: string;
  isDefault: boolean;
}

interface BankAccount {
  id: string;
  bankName: string;
  holderName: string;
  accountNumber: string;
  ifscCode: string;
  isDefault: boolean;
}

interface BankTabProps {
  user: UserProfile;
  onUpdateUser: (updatedUser: UserProfile) => void;
  transactions: Transaction[];
  onAddTransaction: (tx: Transaction) => void;
  defaultTab?: 'deposit' | 'withdraw';
  onBack?: () => void;
  bankAccounts?: any[];
  onUpdateBankAccounts?: (accounts: any[]) => void;
  upiAccounts?: any[];
  onUpdateUpiAccounts?: (accounts: any[]) => void;
  theme?: 'sports' | 'dark';
  globalSettings?: any;
  onTrackingStatusChange?: (status: string) => void;
}

const CountUpValue = ({ value, duration = 800, prefix = "₹" }: { value: number; duration?: number; prefix?: string }) => {
  const [count, setCount] = useState(value);

  useEffect(() => {
    let startTimestamp: number | null = null;
    const startValue = count;
    const endValue = value;
    
    if (startValue === endValue) return;

    let animId: number;
    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const easedProgress = progress * (2 - progress); // easeOutQuad
      const currentCount = Math.floor(startValue + easedProgress * (endValue - startValue));
      setCount(currentCount);
      
      if (progress < 1) {
        animId = window.requestAnimationFrame(step);
      } else {
        setCount(endValue);
      }
    };
    
    animId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(animId);
  }, [value, duration]);

  return (
    <span>
      {prefix}
      {count.toLocaleString('en-IN')}
    </span>
  );
};

export default function BankTab({ 
  user, 
  onUpdateUser, 
  transactions, 
  onAddTransaction, 
  defaultTab, 
  onBack,
  theme,
  onTrackingStatusChange,
  ...props
}: BankTabProps) {
  const [activeTab, setActiveTab] = useState<'deposit' | 'withdraw'>(defaultTab || 'deposit');
  const [showHistoryLogs, setShowHistoryLogs] = useState<boolean>(false);

  const isSportsTheme = theme === 'sports';

  // Dynamic design variables matching sportsbook branding
  const bgPanelClass = isSportsTheme 
    ? "bg-white border border-[#EDEDED] p-5 rounded-2.5xl space-y-5 font-sans relative overflow-hidden shadow-sm text-neutral-800"
    : "glass-panel p-5 rounded-2xl border border-white/10 space-y-5 font-sans relative overflow-hidden bg-black/45 shadow-[0_15px_40px_rgba(0,0,0,0.65)] text-white";

  const textLabelClass = isSportsTheme ? "text-neutral-400 text-xs font-bold uppercase tracking-wider" : "font-bold text-white/55 uppercase text-xs";
  const subTextLabelClass = isSportsTheme ? "text-neutral-400 text-[10px]" : "text-[10px] text-white/40";
  
  const textTitleClass = isSportsTheme ? "text-neutral-800 font-black uppercase tracking-tight" : "text-white font-black uppercase tracking-tight";
  const textMutedClass = isSportsTheme ? "text-neutral-500 text-xs" : "text-white/60 text-xs";

  const inputFieldClass = isSportsTheme
    ? "w-full bg-neutral-50 border border-neutral-200 rounded-xl py-3.5 pl-8 pr-4 text-sm font-sans text-neutral-900 focus:outline-none focus:border-[#10B981] disabled:opacity-45 disabled:cursor-not-allowed font-semibold"
    : "w-full bg-black/60 border border-white/10 rounded-xl py-3.5 pl-8 pr-4 text-sm font-sans text-white focus:outline-none focus:border-[#10B981] disabled:opacity-45 disabled:cursor-not-allowed";

  const quickChipBtnClass = isSportsTheme
    ? "bg-neutral-50 hover:bg-neutral-100 border border-neutral-200/60 text-neutral-800 font-extrabold text-[10px] font-sans py-1.5 rounded transition-all text-center cursor-pointer disabled:opacity-30 disabled:hover:bg-neutral-100 disabled:cursor-not-allowed"
    : "bg-white/5 hover:bg-white/10 border border-white/5 text-white text-[10px] font-sans py-1.5 rounded transition-all text-center cursor-pointer disabled:opacity-30 disabled:hover:bg-white/5 disabled:cursor-not-allowed";

  const infoRowClass = isSportsTheme
    ? "flex items-center justify-between p-2.5 rounded-xl border border-neutral-200 bg-neutral-50 text-xs text-neutral-700"
    : "flex items-center justify-between p-2.5 rounded-xl border border-white/5 bg-black/30 text-xs text-white";

  const trackingBoxClass = isSportsTheme
    ? "space-y-4 p-4 rounded-xl border border-neutral-200 bg-white text-neutral-850"
    : "space-y-4 p-4 rounded-xl border border-[#10B981]/20 bg-gradient-to-b from-[#235c42] to-[#16402d] text-white";

  const trackingTextMuted = isSportsTheme ? "text-neutral-500 text-[10px]" : "text-stone-400 text-[10px]";

  const actionBtnClass = isSportsTheme
    ? "w-full py-3 rounded-2xl font-extrabold text-xs uppercase tracking-wider text-white bg-[#10B981] hover:brightness-110 active:scale-95 shadow-[0_4px_12px_rgba(16,185,129,0.22)] transition-all text-center cursor-pointer"
    : "w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider text-white bg-[#10B981] hover:bg-[#059669] active:scale-95 transition-all text-center cursor-pointer";

  const secActionBtnClass = isSportsTheme
    ? "w-full py-3 bg-white hover:bg-[#F9F9F9] border border-[#EDEDED] text-[#111111] font-extrabold uppercase tracking-wide text-xs rounded-2xl flex items-center justify-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
    : "w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold uppercase tracking-wide text-xs rounded-xl flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer";

  const modalContainerClass = isSportsTheme
    ? "bg-white border-t border-[#EDEDED] p-5 rounded-t-3xl max-w-md w-full shadow-lg text-neutral-850"
    : "bg-[#16402d] border-t border-[#10B981]/20 p-5 rounded-t-3xl max-w-md w-full shadow-2xl text-white";

  const lastDepositTx = transactions.find((t) => t.type === 'deposit');
  const lastWithdrawTx = transactions.find((t) => t.type === 'withdraw');

  const lastDepositAmount = lastDepositTx ? lastDepositTx.amount : 50000;
  const lastWithdrawAmount = lastWithdrawTx ? lastWithdrawTx.amount : 12000;

  useEffect(() => {
    if (defaultTab) {
      setActiveTab(defaultTab);
    }
  }, [defaultTab]);

  const [amount, setAmount] = useState<string>('');
  const [selectedMethod, setSelectedMethod] = useState<string>('upi');
  
  // Method B Dynamic Configurations (Saved in local storage for persistence)
  const [receiverVpa, setReceiverVpa] = useState<string>(() => {
    return props.globalSettings?.deposit_upi_id || localStorage.getItem('rwp_receiver_vpa') || 'payouts@okaxis';
  });
  const [receiverName, setReceiverName] = useState<string>(() => {
    return props.globalSettings?.deposit_receiver_name || localStorage.getItem('rwp_receiver_name') || 'RoyalWinPro';
  });

  useEffect(() => {
    if (props.globalSettings?.deposit_upi_id) {
      setReceiverVpa(props.globalSettings.deposit_upi_id);
    }
    if (props.globalSettings?.deposit_receiver_name) {
      setReceiverName(props.globalSettings.deposit_receiver_name);
    }
  }, [props.globalSettings]);

  const [webhookToken, setWebhookToken] = useState<string>(() => {
    return localStorage.getItem('rwp_webhook_token') || 'tok_sec_' + Math.floor(100000 + Math.random() * 900000);
  });
  const [trackingMode, setTrackingMode] = useState<'A' | 'B'>('B'); // Default to Method B (Notification Forwarder) as requested
  const [currentOrderId, setCurrentOrderId] = useState<string>('');
  
  // UPI QR Flow States
  const [depositStep, setDepositStep] = useState<'amount' | 'qr'>('qr');
  const [utr, setUtr] = useState<string>('');
  const [showUtrModal, setShowUtrModal] = useState<boolean>(false);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(300); // 5 minutes count down
  const [copiedUpi, setCopiedUpi] = useState<boolean>(false);
  const [copiedName, setCopiedName] = useState<boolean>(false);
  const [copiedAmount, setCopiedAmount] = useState<boolean>(false);
  const [copiedOrderId, setCopiedOrderId] = useState<boolean>(false);
  const [copiedWebhook, setCopiedWebhook] = useState<boolean>(false);
  const [selectedApp, setSelectedApp] = useState<'phonepe' | 'gpay' | 'paytm' | 'amazonpay'>('phonepe');
  
  const [showConfigPanel, setShowConfigPanel] = useState<boolean>(false);

  // Redesigned Withdrawal Premium State Managers
  const [withdrawalTab, setWithdrawalTab] = useState<'upi' | 'bank'>('bank');
  const [showBalance, setShowBalance] = useState<boolean>(true);
  
  // Saved accounts state loaded from localStorage
  const [localUpiAccounts, setLocalUpiAccounts] = useState<UPIAccount[]>(() => {
    try {
      const saved = localStorage.getItem('tenzo_saved_upi_accounts');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const filtered = parsed.filter((item: any) => {
            const vpa = String(item.upiId || item.vpa || '');
            return !vpa.toLowerCase().includes('debupam');
          });
          if (filtered.length > 0) return [filtered[0]];
        }
      }
    } catch (e) {
      console.error("Failed to parse upi accounts:", e);
    }
    return [];
  });
  const upiAccounts = props.upiAccounts || localUpiAccounts;
  const setUpiAccounts = (updated: any) => {
    const nextVal = typeof updated === 'function' ? updated(upiAccounts) : updated;
    const finalVal = Array.isArray(nextVal) ? nextVal.slice(0, 1) : nextVal;
    if (props.onUpdateUpiAccounts) {
      props.onUpdateUpiAccounts(finalVal);
    } else {
      setLocalUpiAccounts(finalVal);
    }
  };

  const [localBankAccounts, setLocalBankAccounts] = useState<BankAccount[]>(() => {
    try {
      const saved = localStorage.getItem('tenzo_saved_bank_accounts');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const filtered = parsed.filter((item: any) => {
            const accNum = String(item.accountNumber || item.number || '');
            const holder = String(item.holderName || item.holder || '');
            return !accNum.includes('501004819') && !holder.toLowerCase().includes('debupam');
          });
          if (filtered.length > 0) return [filtered[0]];
        }
      }
    } catch (e) {
      console.error("Failed to parse bank accounts:", e);
    }
    return [];
  });
  const bankAccounts = props.bankAccounts || localBankAccounts;
  const setBankAccounts = (updated: any) => {
    const nextVal = typeof updated === 'function' ? updated(bankAccounts) : updated;
    const finalVal = Array.isArray(nextVal) ? nextVal.slice(0, 1) : nextVal;
    if (props.onUpdateBankAccounts) {
      props.onUpdateBankAccounts(finalVal);
    } else {
      setLocalBankAccounts(finalVal);
    }
  };

  // Track the currently selected account ID for each method
  const [selectedUpiAccountId, setSelectedUpiAccountId] = useState<string>(() => {
    const def = upiAccounts.find(a => a.isDefault);
    return def ? def.id : (upiAccounts[0]?.id || '');
  });

  const [selectedBankAccountId, setSelectedBankAccountId] = useState<string>(() => {
    const def = bankAccounts.find(a => a.isDefault);
    return def ? def.id : (bankAccounts[0]?.id || '');
  });

  // Persist accounts state on changes
  useEffect(() => {
    localStorage.setItem('tenzo_saved_upi_accounts', JSON.stringify(upiAccounts));
  }, [upiAccounts]);

  useEffect(() => {
    localStorage.setItem('tenzo_saved_bank_accounts', JSON.stringify(bankAccounts));
  }, [bankAccounts]);

  // Bottom sheets modals state
  const [isUpiModalOpen, setIsUpiModalOpen] = useState<boolean>(false);
  const [isBankModalOpen, setIsBankModalOpen] = useState<boolean>(false);
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null);

  // New UPI Account Form States
  const [newUpiId, setNewUpiId] = useState<string>('');
  const [newUpiNickname, setNewUpiNickname] = useState<string>('');
  const [newUpiSetDefault, setNewUpiSetDefault] = useState<boolean>(false);
  const [upiValidationError, setUpiValidationError] = useState<string>('');

  // New Bank Account Form States
  const [newBankHolderName, setNewBankHolderName] = useState<string>('');
  const [newBankAccountNumber, setNewBankAccountNumber] = useState<string>('');
  const [newBankConfirmAccountNumber, setNewBankConfirmAccountNumber] = useState<string>('');
  const [newBankIfscCode, setNewBankIfscCode] = useState<string>('');
  const [newBankName, setNewBankName] = useState<string>('');
  const [newBankSetDefault, setNewBankSetDefault] = useState<boolean>(false);
  const [bankValidationError, setBankValidationError] = useState<string>('');

  // Submit button state indicators
  const [isPendingRequest, setIsPendingRequest] = useState<boolean>(false);
  const [showRequestSuccess, setShowRequestSuccess] = useState<boolean>(false);
  const [successTxId, setSuccessTxId] = useState<string>('');

  const [isCancellingId, setIsCancellingId] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [cancelSuccess, setCancelSuccess] = useState<string | null>(null);

  const handleCancelWithdrawal = async (wthId: string) => {
    if (!wthId) return;
    setIsCancellingId(wthId);
    setCancelError(null);
    setCancelSuccess(null);
    playClick();

    try {
      const response = await apiFetch('/api/client/cancel-withdrawal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('sb-access-token') || ''}`
        },
        body: JSON.stringify({ withdrawalId: wthId })
      });

      const resData = await response.json();
      if (response.ok && resData.status === 'ok') {
        setCancelSuccess(resData.message || "Withdrawal cancelled successfully.");
        if (resData.user) {
          onUpdateUser({
            ...user,
            walletBalance: Number(resData.user.walletBalance ?? resData.user.balance ?? 0),
            bonusBalance: Number(resData.user.bonusBalance ?? resData.user.bonus_balance ?? 0),
            balanceVersion: Number(resData.user.balanceVersion ?? resData.user.balance_version ?? 0)
          });
        }
      } else {
        setCancelError(resData.message || "Failed to cancel withdrawal.");
      }
    } catch (err: any) {
      console.error("Cancellation error:", err);
      setCancelError(err.message || "Network error occurred.");
    } finally {
      setIsCancellingId(null);
    }
  };

  // Expand and collapse states for account selections
  const [isUpiExpanded, setIsUpiExpanded] = useState<boolean>(false);
  const [isBankExpanded, setIsBankExpanded] = useState<boolean>(false);

  // Withdrawal History view state filtering
  const [historyFilterTab, setHistoryFilterTab] = useState<'PENDING' | 'COMPLETED' | 'REJECTED'>('PENDING');
  const [ledgerTypeFilter, setLedgerTypeFilter] = useState<'all' | 'deposit' | 'withdraw'>('all');
  const [ledgerDateFilter, setLedgerDateFilter] = useState<'all' | 'today' | '7days' | '30days' | 'custom'>('all');
  const [ledgerCustomDate, setLedgerCustomDate] = useState<string>('');

  // Bank Name Auto Fetch based on IFSC Code prefix
  useEffect(() => {
    const code = newBankIfscCode.trim().toUpperCase();
    if (code.length >= 4) {
      const bankPrefix = code.slice(0, 4);
      if (bankPrefix === 'HDFC') {
        setNewBankName('HDFC BANK');
      } else if (bankPrefix === 'ICIC') {
        setNewBankName('ICICI BANK');
      } else if (bankPrefix === 'SBIN') {
        setNewBankName('STATE BANK OF INDIA');
      } else if (bankPrefix === 'BARB') {
        setNewBankName('BANK OF BARODA');
      } else if (bankPrefix === 'UTIB') {
        setNewBankName('AXIS BANK');
      } else if (bankPrefix === 'PUNB') {
        setNewBankName('PUNJAB NATIONAL BANK');
      } else if (bankPrefix === 'KKBK') {
        setNewBankName('KOTAK MAHINDRA BANK');
      } else if (bankPrefix === 'YESB') {
        setNewBankName('YES BANK');
      } else if (bankPrefix === 'IBKL') {
        setNewBankName('IDBI BANK');
      } else if (bankPrefix === 'ANDB') {
        setNewBankName('ANDHRA BANK');
      } else {
        setNewBankName('AUTO-DETECTED BANK GATEWAY');
      }
    } else {
      setNewBankName('');
    }
  }, [newBankIfscCode]);

  // UPI Account CRUD Operations
  const handleSaveUpiAccount = (e: FormEvent) => {
    e.preventDefault();
    setUpiValidationError('');

    const upiRegex = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/;
    if (!upiRegex.test(newUpiId.trim())) {
      setUpiValidationError('Please enter a valid UPI ID (e.g. user@ybl, user@paytm)');
      return;
    }

    if (!newUpiNickname.trim()) {
      setUpiValidationError('Account Nickname is required.');
      return;
    }

    playClick();

    if (editingAccountId) {
      const updated = upiAccounts.map(acc => {
        if (acc.id === editingAccountId) {
          return {
            ...acc,
            upiId: newUpiId.trim(),
            nickname: newUpiNickname.trim(),
            isDefault: newUpiSetDefault
          };
        }
        if (newUpiSetDefault) {
          return { ...acc, isDefault: false };
        }
        return acc;
      });

      setUpiAccounts(updated);
      setEditingAccountId(null);
    } else {
      const newAcc: UPIAccount = {
        id: `upi-${Date.now()}`,
        nickname: newUpiNickname.trim(),
        upiId: newUpiId.trim(),
        isDefault: newUpiSetDefault || upiAccounts.length === 0
      };

      let updated = [...upiAccounts];
      if (newAcc.isDefault) {
        updated = updated.map(acc => ({ ...acc, isDefault: false }));
      }
      updated.push(newAcc);
      setUpiAccounts(updated);
      setSelectedUpiAccountId(newAcc.id);
    }

    setNewUpiId('');
    setNewUpiNickname('');
    setNewUpiSetDefault(false);
    setIsUpiModalOpen(false);
  };

  const handleEditUpiAccount = (acc: UPIAccount) => {
    playClick();
    setEditingAccountId(acc.id);
    setNewUpiId(acc.upiId);
    setNewUpiNickname(acc.nickname);
    setNewUpiSetDefault(acc.isDefault);
    setIsUpiModalOpen(true);
  };

  const handleDeleteUpiAccount = (id: string, e: MouseEvent) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this UPI account?")) {
      playClick();
      const updated = upiAccounts.filter(acc => acc.id !== id);
      if (updated.length > 0 && !updated.some(a => a.isDefault)) {
        updated[0].isDefault = true;
      }
      setUpiAccounts(updated);
      if (selectedUpiAccountId === id) {
        setSelectedUpiAccountId(updated[0]?.id || '');
      }
    }
  };

  // Bank Account CRUD Operations
  const handleSaveBankAccount = (e: FormEvent) => {
    e.preventDefault();
    setBankValidationError('');

    if (!newBankHolderName.trim()) {
      setBankValidationError('Account Holder Name is required.');
      return;
    }
    if (!newBankAccountNumber.trim()) {
      setBankValidationError('Account Number is required.');
      return;
    }
    if (newBankAccountNumber.trim() !== newBankConfirmAccountNumber.trim()) {
      setBankValidationError('Account numbers do not match!');
      return;
    }

    const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
    if (!ifscRegex.test(newBankIfscCode.trim().toUpperCase())) {
      setBankValidationError('Please enter a valid IFSC code (e.g. HDFC0001234)');
      return;
    }

    playClick();

    if (editingAccountId) {
      const updated = bankAccounts.map(acc => {
        if (acc.id === editingAccountId) {
          return {
            ...acc,
            holderName: newBankHolderName.trim(),
            accountNumber: newBankAccountNumber.trim(),
            ifscCode: newBankIfscCode.trim().toUpperCase(),
            bankName: newBankName || 'Auto-Detected Bank Gateway',
            isDefault: newBankSetDefault
          };
        }
        if (newBankSetDefault) {
          return { ...acc, isDefault: false };
        }
        return acc;
      });
      setBankAccounts(updated);
      setEditingAccountId(null);
    } else {
      const newAcc: BankAccount = {
        id: `bank-${Date.now()}`,
        bankName: newBankName || 'Auto-Detected Bank Gateway',
        holderName: newBankHolderName.trim(),
        accountNumber: newBankAccountNumber.trim(),
        ifscCode: newBankIfscCode.trim().toUpperCase(),
        isDefault: newBankSetDefault || bankAccounts.length === 0
      };

      let updated = [...bankAccounts];
      if (newAcc.isDefault) {
        updated = updated.map(acc => ({ ...acc, isDefault: false }));
      }
      updated.push(newAcc);
      setBankAccounts(updated);
      setSelectedBankAccountId(newAcc.id);
    }

    setNewBankHolderName('');
    setNewBankAccountNumber('');
    setNewBankConfirmAccountNumber('');
    setNewBankIfscCode('');
    setNewBankName('');
    setNewBankSetDefault(false);
    setIsBankModalOpen(false);
  };

  const handleEditBankAccount = (acc: BankAccount) => {
    playClick();
    setEditingAccountId(acc.id);
    setNewBankHolderName(acc.holderName);
    setNewBankAccountNumber(acc.accountNumber);
    setNewBankConfirmAccountNumber(acc.accountNumber);
    setNewBankIfscCode(acc.ifscCode);
    setNewBankName(acc.bankName);
    setNewBankSetDefault(acc.isDefault);
    setIsBankModalOpen(true);
  };

  const handleDeleteBankAccount = (id: string, e: MouseEvent) => {
    e.stopPropagation();
    if (confirm("Are you sure you want to delete this bank account?")) {
      playClick();
      const updated = bankAccounts.filter(acc => acc.id !== id);
      if (updated.length > 0 && !updated.some(a => a.isDefault)) {
        updated[0].isDefault = true;
      }
      setBankAccounts(updated);
      if (selectedBankAccountId === id) {
        setSelectedBankAccountId(updated[0]?.id || '');
      }
    }
  };

  // Automated Real-Time UPI Tracking System States
  const [trackingStatus, setTrackingStatus] = useState<'idle' | 'awaiting_payment' | 'verifying' | 'success' | 'failed'>('idle');
  const [trackingLog, setTrackingLog] = useState<string>('Initializing secure UPI tracker...');
  const [trackingProgress, setTrackingProgress] = useState<number>(0);
  const [generatedUtr, setGeneratedUtr] = useState<string>('');
  const [utrInput, setUtrInput] = useState<string>('');
  const [reconciliationStatus, setReconciliationStatus] = useState<'APPROVED' | 'PENDING'>('PENDING');

  // Auto generate unique order id
  useEffect(() => {
    if (trackingStatus === 'idle') {
      setCurrentOrderId('RWP' + Date.now().toString().slice(-6));
    }
  }, [trackingStatus]);

  useEffect(() => {
    if (onTrackingStatusChange) {
      onTrackingStatusChange(trackingStatus);
    }
  }, [trackingStatus, onTrackingStatusChange]);

  // Save configurations helper
  const handleSaveConfigs = (vpa: string, name: string, token: string) => {
    setReceiverVpa(vpa);
    setReceiverName(name);
    setWebhookToken(token);
    localStorage.setItem('rwp_receiver_vpa', vpa);
    localStorage.setItem('rwp_receiver_name', name);
    localStorage.setItem('rwp_webhook_token', token);
  };

  // Register real order on fullstack backend before listening to webhook
  const registerOrderOnServer = async (orderId: string, amt: number, vpa: string) => {
    try {
      await apiFetch('/api/upi-initiate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, amount: amt, receiverVpa: vpa, username: user.username })
      });
      console.log(`[UPI Register] Successfully initiated ₹${amt} with ID ${orderId} for player ${user.username}`);
    } catch (err) {
      console.warn("Failed to contact fullstack backend for initiate:", err);
    }
  };

  // Redesigned Manual UTR Confirmation Handler
  const handleManualConfirmUtr = async (providedUtr: string) => {
    if (!providedUtr.trim() || providedUtr.length < 12) {
      alert("Please enter a valid 12-digit UTR number.");
      return;
    }
    playClick();
    setTrackingStatus('verifying');
    setTrackingProgress(40);
    setTrackingLog("🔍 Initiating manual verification: Reconciling UTR " + providedUtr + "...");
    
    // Brief verification delay for realistic bank portal checking
    setTimeout(async () => {
      setTrackingProgress(80);
      setTrackingLog("📡 Querying clearinghouse records for transaction match...");

      const numAmt = parseInt(amount) || 0;
      const token = localStorage.getItem('tenzo_bet_token');
      const authHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) authHeaders['Authorization'] = `Bearer ${token}`;

      try {
        const res = await apiFetch('/api/client/deposit-request', {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({
            username: user.username,
            amount: numAmt,
            paymentMethod: 'UPI_AUTO',
            utrNumber: providedUtr
          })
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.message || "Failed to submit deposit request.");
        }

        const data = await res.json();
        const serverStatus = data.deposit?.status || "PENDING";
        
        setGeneratedUtr(providedUtr);
        setTrackingProgress(100);

        if (serverStatus === "APPROVED") {
          setReconciliationStatus("APPROVED");
          setTrackingStatus('success');
          setTrackingLog("✨ Ledger Consistency Confirmed! Deposit approved and credited.");

          // Update local user state
          if (data.user) {
            onUpdateUser(data.user);
          } else {
            const updated = {
              ...user,
              walletBalance: user.walletBalance + numAmt,
              totalDeposited: user.totalDeposited + numAmt
            };
            onUpdateUser(updated);
          }

          onAddTransaction({
            id: data.deposit?.deposit_id || `dep-${Date.now()}`,
            type: 'deposit',
            amount: numAmt,
            timestamp: new Date().toLocaleTimeString(),
            status: 'SUCCESS',
            description: `Manual UTR (Ref: ${providedUtr}, ID: ${currentOrderId})`
          });
        } else {
          // Real PENDING state
          setReconciliationStatus("PENDING");
          setTrackingStatus('success'); // Open the success overlay with pending style
          setTrackingLog("✔️ Request Submitted: Awaiting verification by finance department.");

          onAddTransaction({
            id: data.deposit?.deposit_id || `dep-${Date.now()}`,
            type: 'deposit',
            amount: numAmt,
            timestamp: new Date().toLocaleTimeString(),
            status: 'PENDING',
            description: `Manual UTR (Ref: ${providedUtr}, ID: ${currentOrderId})`
          });
        }
      } catch (err: any) {
        console.warn("Manual UTR registration failed:", err);
        setTrackingStatus('failed');
        setTrackingLog(`❌ Verification failed: ${err.message || "The UTR could not be registered."}`);
      }
    }, 1500);
  };

  // Clear states when active tab/method shifts
  useEffect(() => {
    setDepositStep('qr');
    setUtr('');
    setUtrInput('');
    setShowUtrModal(false);
    setIsVerifying(false);
    setTimeLeft(300);
    setTrackingStatus('idle');
    setTrackingProgress(0);
    setGeneratedUtr('');
  }, [activeTab, selectedMethod]);

  // Keep countdown active for UPI QR Code
  useEffect(() => {
    let timer: any;
    if (activeTab === 'deposit' && depositStep === 'qr' && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && depositStep === 'qr') {
      setTimeLeft(300); // reset gracefully for infinite play testing
    }
    return () => clearInterval(timer);
  }, [activeTab, depositStep, timeLeft]);

  // Automated UPI Ledger Tracking State Machine (Stepper 1: Awaiting Payment)
  // Keeps the portal active, cycling network updates without automatically approving
  useEffect(() => {
    let timer: any;
    if (trackingStatus === 'awaiting_payment') {
      let currentProgress = 5;
      setTrackingProgress(5);
      setTrackingLog("📟 Connecting... Awaiting payment...");

      const waitingMessages = [
        "📡 Listening for transaction...",
        "📟 Checking clearinghouse logs...",
        "🔐 Awaiting confirmation...",
        "🔄 Synchronizing ledger...",
        "⚡ Polling active... Auto-updating wallet..."
      ];

      timer = setInterval(() => {
        const randomIndex = Math.floor(Math.random() * waitingMessages.length);
        setTrackingLog(waitingMessages[randomIndex]);
        // Animate progress gently between 10% and 45% to reflect active polling/listening state
        setTrackingProgress((prev) => {
          const next = prev + Math.floor(Math.random() * 8) + 2;
          return next > 45 ? 10 : next;
        });
      }, 4000);
    }
    return () => clearInterval(timer);
  }, [trackingStatus]);

  // Real-Time Method B Backend Webhook Poller
  useEffect(() => {
    let pollInterval: any;
    if (trackingMode === 'B' && (trackingStatus === 'awaiting_payment' || trackingStatus === 'verifying')) {
      pollInterval = setInterval(async () => {
        try {
          const res = await apiFetch(`/api/upi-status/${currentOrderId}`);
          if (!res.ok) return;
          const data = await res.json();
          if (data.status === 'ok' && data.order) {
            const serverOrder = data.order;
            
            // If server reports successful credit, update frontend wallet/ledger!
            if (serverOrder.status === 'success') {
              clearInterval(pollInterval);
              setTrackingStatus('success');
              setTrackingLog(serverOrder.log || `✨ webhook authorized! Credit verified & deposited instantly.`);
              setGeneratedUtr(serverOrder.referenceUtr || '300000000000');
              setTrackingProgress(100);

              const numAmt = serverOrder.amount || parseInt(amount) || 0;
              const updated = {
                ...user,
                walletBalance: user.walletBalance + numAmt,
                totalDeposited: user.totalDeposited + numAmt
              };
              onUpdateUser(updated);

              onAddTransaction({
                id: `dep-${Date.now()}`,
                type: 'deposit',
                amount: numAmt,
                timestamp: new Date().toLocaleTimeString(),
                status: 'SUCCESS',
                description: `Webhook Direct Forward (Ref: ${serverOrder.referenceUtr || 'N/A'}, ID: ${currentOrderId})`
              });
            } else if (serverOrder.status === 'failed') {
              clearInterval(pollInterval);
              setTrackingStatus('failed');
              setTrackingLog(serverOrder.log || `❌ Webhook Discarded for Note ID: ${currentOrderId}`);
            } else if (trackingStatus === 'awaiting_payment' && serverOrder.status === 'verifying') {
              setTrackingStatus('verifying');
              setTrackingLog(serverOrder.log || `📡 Webhook payload received! Parsing payload...`);
              setTrackingProgress(50);
            }
          }
        } catch (e) {
          console.warn("Error polling UPI webhook status:", e);
        }
      }, 1500);
    }
    return () => clearInterval(pollInterval);
  }, [trackingStatus, trackingMode, currentOrderId, amount, user, onAddTransaction, onUpdateUser]);

  const formatBalance = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const handleInitiateWithdrawal = async (e: FormEvent) => {
    e.preventDefault();

    const numAmt = parseInt(amount) || 0;
    if (numAmt <= 0) {
      alert("Please specify a valid positive INR amount.");
      return;
    }

    if (numAmt < 500) {
      alert("Minimum withdrawal limit is ₹500.");
      return;
    }

    if (numAmt > user.walletBalance) {
      alert("Wait, high roller! Withdraw balance cannot surpass your actual loaded wallet state.");
      return;
    }

    playClick();
    setIsPendingRequest(true);

    // Simulate premium fintech delay
    setTimeout(async () => {
      const selectedBankAcc = bankAccounts[0] || {
        id: 'bank-1',
        bankName: 'Bank Account',
        accountNumber: user.phone || '9999999999',
        holderName: user.username || 'User',
        ifscCode: 'BANK0001234'
      };

      try {
        const token = localStorage.getItem('tenzo_bet_token');
        const authHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
        if (token) authHeaders['Authorization'] = `Bearer ${token}`;

        await apiFetch('/api/client/withdraw-request', {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({
            username: user.username,
            amount: numAmt,
            bankName: selectedBankAcc.bankName,
            accountNumber: selectedBankAcc.accountNumber,
            ifscCode: selectedBankAcc.ifscCode,
          })
        });
      } catch (err) {
        console.warn("REST withdrawal request failed:", err);
      }

      // Deduct balance
      const updated = {
        ...user,
        walletBalance: user.walletBalance - numAmt,
        totalWithdrawn: user.totalWithdrawn + numAmt
      };
      onUpdateUser(updated);

      const generatedTxId = `WTH-${Date.now().toString().slice(-6)}`;
      const payoutLabel = `IMPS/NEFT Transfer A/C: ${selectedBankAcc.accountNumber.slice(-4)}`;

      // Add transaction ledger log
      onAddTransaction({
        id: generatedTxId,
        type: 'withdraw',
        amount: numAmt,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: 'PENDING',
        description: payoutLabel
      });

      setSuccessTxId(generatedTxId);
      setIsPendingRequest(false);
      setShowRequestSuccess(true);
    }, 1800);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const numAmt = parseInt(amount) || 0;
    if (numAmt <= 0) {
      alert("Please specify a valid positive INR amount.");
      return;
    }

    if (numAmt < 200) {
      alert("Minimum deposit allowed is ₹200.");
      return;
    }

    if (numAmt > 50000) {
      alert("Maximum deposit allowed is ₹50,000.");
      return;
    }

    if (activeTab === 'deposit') {
      if (selectedMethod === 'upi') {
        playClick();
        setDepositStep('qr');
        setTimeLeft(300); // Reset timer to 5 minutes
      } else {
        // Real reconciliation for non-UPI gateways (IMPS / Crypto / Netbanking)
        playClick();
        let createdTxId = `dep-${Date.now()}`;

        try {
          const token = localStorage.getItem('tenzo_bet_token');
          const authHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
          if (token) authHeaders['Authorization'] = `Bearer ${token}`;

          const res = await apiFetch('/api/client/deposit-request', {
            method: 'POST',
            headers: authHeaders,
            body: JSON.stringify({
              username: user.username,
              amount: numAmt,
              paymentMethod: selectedMethod.toUpperCase()
            })
          });
          if (res.ok) {
            const data = await res.json();
            if (data.deposit?.deposit_id) {
              createdTxId = data.deposit.deposit_id;
            }
          }
        } catch (err) {
          console.warn("REST deposit failed:", err);
        }

        onAddTransaction({
          id: createdTxId,
          type: 'deposit',
          amount: numAmt,
          timestamp: new Date().toLocaleTimeString(),
          status: 'PENDING',
          description: `Deposit via ${selectedMethod.toUpperCase()} (Pending verification)`
        });

        alert(`Deposit request of ₹${numAmt} registered successfully! Awaiting verification by the finance team.`);
        setAmount('');
      }
    } else {
      // Cash out withdrawal limit checks
      if (numAmt > user.walletBalance) {
        alert("Wait, high roller! Withdraw balance cannot surpass your actual loaded wallet state.");
        return;
      }

      try {
        const token = localStorage.getItem('tenzo_bet_token');
        const authHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
        if (token) authHeaders['Authorization'] = `Bearer ${token}`;

        await apiFetch('/api/client/withdraw-request', {
          method: 'POST',
          headers: authHeaders,
          body: JSON.stringify({
            username: user.username,
            amount: numAmt,
            bankName: "HDFC Bank",
            accountNumber: "5010048192811",
            ifscCode: "HDFC0000104",
            upiId: `${user.username.toLowerCase()}@okaxis`
          })
        });
      } catch (err) {
        console.warn("REST withdrawal request failed:", err);
      }

      const updated = {
        ...user,
        walletBalance: user.walletBalance - numAmt,
        totalWithdrawn: user.totalWithdrawn + numAmt
      };
      onUpdateUser(updated);

      onAddTransaction({
        id: `wth-${Date.now()}`,
        type: 'withdraw',
        amount: numAmt,
        timestamp: new Date().toLocaleTimeString(),
        status: 'PENDING',
        description: `Withdrawal transfer via ${selectedMethod.toUpperCase()}`
      });

      alert(`Hold tight! Withdrawal request of ₹${numAmt} is queued correctly for backend settlement status.`);
      setAmount('');
    }
  };

  const renderRedesignedAuthorization = () => {
    return (
      <div className="fixed inset-0 z-[10000] bg-[#020906] bg-gradient-to-b from-[#03110b] via-[#052014] to-[#010503] w-full h-full flex flex-col items-center p-4 sm:p-6 select-none overflow-y-auto no-scrollbar font-sans text-white">
        
        {/* Decorative Background Accents */}
        <div className="absolute top-1/4 left-1/4 w-[30rem] h-[30rem] rounded-full bg-emerald-500/5 blur-[150px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-[30rem] h-[30rem] rounded-full bg-amber-500/5 blur-[150px] pointer-events-none" />

        {/* Core Content Box - No centered card frame boundaries, full screen content */}
        <div className="relative w-full max-w-xl py-6 flex flex-col flex-1">
          
          {/* Header branding */}
          <div className="flex items-center justify-between border-b border-[#cda250]/20 pb-4 mb-6 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-gradient-to-b from-[#cda250]/20 to-transparent border border-[#cda250]/35 rounded-xl text-[#cda250]">
                <Smartphone className="w-5 h-5" />
              </div>
              <div className="text-left">
                <h2 className="text-sm font-black uppercase tracking-widest text-[#cda250]">UPI INSTANT PORTAL</h2>
                <span className="text-[9px] text-[#10B981] font-bold uppercase tracking-wider block">NPCI SECURE NODE</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[9px] bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 font-bold uppercase tracking-wider px-2 py-1 rounded-full animate-pulse">
                ● Live Handshake
              </span>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setTrackingStatus('idle');
                }}
                className="p-1.5 rounded-lg border border-zinc-800 bg-zinc-900/50 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-all cursor-pointer flex items-center justify-center"
                title="Close Portal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* AWAITING PAYMENT STEP */}
          {trackingStatus === 'awaiting_payment' && (
            <div className="space-y-6">
              {/* Dynamic Amount Highlight */}
              <div className="bg-gradient-to-r from-[#051e14] via-[#09291b] to-[#051e14] border border-[#cda250]/20 rounded-2xl py-4 px-6 text-center space-y-1 relative">
                <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block">AMOUNT TO TRANSFER</span>
                <span className="text-3xl font-black text-[#cda250] tracking-tight block">₹{(parseInt(amount) || 0).toLocaleString('en-IN')}</span>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1.5 px-2.5 py-1 bg-amber-500/15 border border-[#cda250]/30 rounded-lg text-[#cda250] text-[9px] font-mono font-bold">
                  <Clock className="w-3.5 h-3.5 animate-pulse" />
                  <span>{Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}</span>
                </div>
              </div>

              {/* UPI Transfer Details Panel */}
              <div className="relative py-4 text-center rounded-2xl border p-4 space-y-3.5 bg-black/40 border-[#cda250]/15">
                <div className="flex items-center justify-between text-[11px] px-1 font-bold text-[#cda250]">
                  <span className="flex items-center gap-1.5 uppercase tracking-wide">
                    <Smartphone className="w-4 h-4 text-[#cda250]" /> Copy Transfer Details
                  </span>
                  <span className="px-2 py-0.5 rounded border border-[#cda250]/20 bg-[#cda250]/5 text-[9px] font-mono leading-none">
                    SECURE INSTANT PAY
                  </span>
                </div>

                {/* Copyable Details List */}
                <div className="space-y-2.5 pt-1.5">
                  {/* Amount Field */}
                  <div className="px-3 py-2.5 rounded-xl border flex items-center justify-between text-[11px] bg-black/60 border-white/5">
                    <div className="text-left font-sans">
                      <span className="text-[8px] block uppercase font-bold leading-none text-zinc-500">Amount to Transfer:</span>
                      <span className="font-mono font-black text-[13px] leading-tight tracking-wide text-white">₹{(parseInt(amount) || 0).toLocaleString()}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        navigator.clipboard.writeText((parseInt(amount) || 0).toString());
                        setCopiedAmount(true);
                        setTimeout(() => setCopiedAmount(false), 2000);
                      }}
                      className="px-2.5 py-1 rounded text-[8.5px] font-extrabold uppercase transition-all cursor-pointer font-sans border bg-[#cda250]/10 border-[#cda250]/20 text-[#cda250] hover:bg-white/5"
                    >
                      {copiedAmount ? 'COPIED ✓' : 'COPY'}
                    </button>
                  </div>

                  {/* UPI VPA (Address) Field */}
                  <div className="px-3 py-2.5 rounded-xl border flex items-center justify-between text-[11px] bg-black/60 border-white/5">
                    <div className="text-left font-sans">
                      <span className="text-[8px] block uppercase font-bold leading-none text-zinc-500">UPI VPA (Address):</span>
                      <span className="font-mono font-black text-[13px] leading-tight tracking-normal text-white">{receiverVpa}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        navigator.clipboard.writeText(receiverVpa);
                        setCopiedUpi(true);
                        setTimeout(() => setCopiedUpi(false), 2000);
                      }}
                      className="px-2.5 py-1 rounded text-[8.5px] font-extrabold uppercase transition-all cursor-pointer font-sans border bg-[#cda250]/10 border-[#cda250]/20 text-[#cda250] hover:bg-white/5"
                    >
                      {copiedUpi ? 'COPIED ✓' : 'COPY'}
                    </button>
                  </div>

                  {/* Payee Name Field */}
                  <div className="px-3 py-2.5 rounded-xl border flex items-center justify-between text-[11px] bg-black/60 border-white/5">
                    <div className="text-left font-sans">
                      <span className="text-[8px] block uppercase font-bold leading-none text-zinc-500">Payee Name:</span>
                      <span className="font-mono font-black text-[13px] leading-tight tracking-wide text-white">{receiverName}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        navigator.clipboard.writeText(receiverName);
                        setCopiedName(true);
                        setTimeout(() => setCopiedName(false), 2000);
                      }}
                      className="px-2.5 py-1 rounded text-[8.5px] font-extrabold uppercase transition-all cursor-pointer font-sans border bg-[#cda250]/10 border-[#cda250]/20 text-[#cda250] hover:bg-white/5"
                    >
                      {copiedName ? 'COPIED ✓' : 'COPY'}
                    </button>
                  </div>

                  {/* Remarks Field */}
                  <div className="px-3 py-2.5 rounded-xl border flex items-center justify-between text-[11px] bg-black/60 border-white/5">
                    <div className="text-left font-sans">
                      <span className="text-[8px] block uppercase font-bold leading-none text-zinc-500">Required Remarks/Note:</span>
                      <span className="font-mono font-black text-[13px] leading-tight tracking-wider text-[#FFB347]">{currentOrderId}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        navigator.clipboard.writeText(currentOrderId);
                        setCopiedOrderId(true);
                        setTimeout(() => setCopiedOrderId(false), 2000);
                      }}
                      className="px-2.5 py-1 rounded text-[8.5px] font-extrabold uppercase transition-all cursor-pointer font-sans border bg-[#cda250]/10 border-[#cda250]/20 text-[#cda250] hover:bg-white/5"
                    >
                      {copiedOrderId ? 'COPIED ✓' : 'COPY NOTE'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Automatic Success Waiting State Card */}
              <div className="bg-white/[0.02] border border-white/5 rounded-2.5xl p-6 flex flex-col items-center justify-center text-center space-y-4 relative overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#10B981] to-transparent animate-pulse" />
                
                {/* Visual loading indicator */}
                <div className="relative w-16 h-16 flex items-center justify-center bg-gradient-to-b from-emerald-500/10 to-transparent border border-emerald-500/20 rounded-full p-4 shadow-[0_0_24px_rgba(16,185,129,0.15)]">
                  <div className="absolute inset-0 rounded-full border-2 border-emerald-500/10 border-t-emerald-500 animate-spin" style={{ animationDuration: '1.2s' }} />
                  <Smartphone className="w-6 h-6 text-emerald-400 animate-bounce" />
                </div>

                <div className="space-y-1 max-w-sm">
                  <h3 className="font-sans font-black text-xs uppercase tracking-widest text-[#10B981] flex items-center justify-center gap-2">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    Awaiting Credit
                  </h3>
                  <p className="text-[11px] text-zinc-400 leading-normal">
                    Complete payment in UPI app. Credit will be processed automatically.
                  </p>
                </div>

                {/* Progress Tracking Log indicator */}
                <div className="w-full bg-black/40 border border-white/5 rounded-xl p-3 text-left font-mono text-[9px] text-[#cda250] flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-[#cda250] rounded-full shrink-0 animate-ping" />
                  <span className="truncate">{trackingLog}</span>
                </div>
              </div>

              {/* Manual Confirmation Alternative Card (UTR option) */}
              <div className="bg-gradient-to-b from-white/[0.03] to-transparent border border-white/5 rounded-2.5xl p-4 space-y-3 text-left">
                <div className="space-y-0.5">
                  <span className="text-[9px] text-[#cda250] font-black uppercase tracking-widest block">
                    Or Enter UTR Manually
                  </span>
                  <p className="text-[10px] text-zinc-400 leading-normal">
                    Enter your 12-digit UPI Reference Number (UTR) below to reconcile instantly.
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="relative flex items-center">
                    <input
                      type="text"
                      maxLength={12}
                      placeholder="Enter 12-Digit Reference No. (UTR)"
                      value={utrInput}
                      onChange={(e) => setUtrInput(e.target.value.replace(/[^0-9]/g, ''))}
                      className="w-full bg-black/50 hover:bg-black/80 focus:bg-black/80 border border-white/10 focus:border-[#cda250] text-[#cda250] font-mono text-sm placeholder:text-zinc-600 px-4 py-3 rounded-xl focus:outline-none transition-all pr-20"
                    />
                    <button
                      type="button"
                      onClick={async () => {
                        playClick();
                        try {
                          const text = await navigator.clipboard.readText();
                          const numeric = text.replace(/[^0-9]/g, '').slice(0, 12);
                          if (numeric) {
                            setUtrInput(numeric);
                          }
                        } catch (e) {
                          console.warn("Clipboard access denied", e);
                        }
                      }}
                      className="absolute right-2 px-3 py-1.5 bg-white/5 hover:bg-white/10 hover:text-white border border-white/10 rounded-lg text-zinc-400 text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer"
                    >
                      Paste
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleManualConfirmUtr(utrInput)}
                    disabled={utrInput.length < 12}
                    className="w-full py-3 px-4 rounded-xl font-sans font-black text-[11px] uppercase tracking-wider text-zinc-950 bg-gradient-to-r from-[#cda250] to-[#f59e0b] hover:brightness-110 active:scale-95 disabled:opacity-30 disabled:pointer-events-none transition-all text-center cursor-pointer shadow-[0_4px_16px_rgba(205,162,80,0.15)]"
                  >
                    SUBMIT UTR REFERENCE & RECONCILE
                  </button>
                </div>
              </div>

              {/* Cancel Option */}
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setTrackingStatus('idle');
                  }}
                  className="px-6 py-2 text-[10px] font-black uppercase tracking-widest text-zinc-500 hover:text-red-400 transition-colors cursor-pointer border border-white/5 hover:border-red-500/20 rounded-full bg-black/20"
                >
                  Cancel Deposit Request
                </button>
              </div>
            </div>
          )}

          {/* VERIFYING STEP */}
          {trackingStatus === 'verifying' && (
            <div className="flex flex-col items-center justify-center py-8 space-y-4 text-center">
              <div className="relative w-16 h-16 flex items-center justify-center bg-gradient-to-b from-[#cda250]/25 to-transparent border border-[#cda250]/30 rounded-full p-4 shadow-[0_0_30px_rgba(205,162,80,0.15)] animate-pulse">
                <div className="w-full h-full rounded-full border-4 border-[#cda250]/10 border-t-[#cda250] animate-spin" />
              </div>
              <div className="text-center space-y-1">
                <h3 className="font-sans font-black text-xs uppercase tracking-widest text-white">
                  RECONCILING PAYMENT
                </h3>
                <p className="text-[11px] text-zinc-400 max-w-xs mx-auto leading-normal">
                  Verifying your UTR against incoming banking ledger feeds.
                </p>
              </div>

              {/* Progress Line */}
              <div className="w-full space-y-1.5 pt-4 text-left">
                <div className="flex justify-between items-center text-[9px] font-mono text-zinc-500 uppercase px-1">
                  <span>Settlement handshake</span>
                  <span className="text-[#cda250] font-bold">{trackingProgress}%</span>
                </div>
                <div className="h-2 w-full bg-black/60 rounded-full overflow-hidden border border-white/5">
                  <div 
                    className="h-full rounded-full bg-gradient-to-r from-[#cda250] to-[#f59e0b] transition-all duration-300"
                    style={{ width: `${trackingProgress}%` }}
                  />
                </div>
              </div>

              {/* Force Cancel/Return Option */}
              <div className="pt-4 text-center w-full">
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setTrackingStatus('idle');
                  }}
                  className="px-6 py-2 text-[10px] font-black uppercase tracking-widest text-zinc-500 hover:text-red-400 transition-colors cursor-pointer border border-white/5 hover:border-red-500/20 rounded-full bg-black/20"
                >
                  Cancel & Go Back
                </button>
              </div>
            </div>
          )}

          {/* SUCCESS STEP */}
          {trackingStatus === 'success' && (
            <div className="flex flex-col items-center justify-center py-6 space-y-6 text-center animate-fade-in">
              {reconciliationStatus === 'APPROVED' ? (
                <>
                  <div className="w-16 h-16 bg-[#10B981]/15 border border-[#10B981]/40 rounded-full flex items-center justify-center text-[#10B981] shadow-[0_4px_32px_rgba(16,185,129,0.25)] animate-bounce">
                    <Check className="w-9 h-9 stroke-[3]" />
                  </div>
                  <div className="text-center space-y-1">
                    <h3 className="font-sans font-black text-xs uppercase tracking-widest text-[#10B981]">
                      TRANSACTION APPROVED
                    </h3>
                    <p className="text-[11px] text-zinc-400 leading-normal">
                      Credits successfully added to your wallet.
                    </p>
                  </div>

                  {/* Receipt card */}
                  <div className="w-full bg-[#051e14] border border-[#10B981]/25 rounded-2xl p-5 space-y-3.5 text-xs text-left">
                    <div className="flex justify-between items-center">
                      <span className="text-zinc-400 text-[10px] uppercase font-bold tracking-wider">CREDIT VALUE ADDED:</span>
                      <span className="font-sans font-black text-xl text-emerald-400">
                        ₹{(parseInt(amount) || 0).toLocaleString('en-IN')}
                      </span>
                    </div>
                    
                    <div className="border-t border-white/10 pt-3 flex justify-between items-center font-mono text-[10px]">
                      <span className="text-zinc-500 uppercase font-black tracking-wider text-[9px]">CORRELATION ID</span>
                      <span className="text-zinc-300 font-semibold">{currentOrderId}</span>
                    </div>

                    {generatedUtr && (
                      <div className="border-t border-white/10 pt-3 flex justify-between items-center font-mono text-[10px]">
                        <span className="text-zinc-500 uppercase font-black tracking-wider text-[9px]">NPCI SETTLEMENT REF</span>
                        <span className="text-[#cda250] font-black select-all">{generatedUtr}</span>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setTrackingStatus('idle');
                      setAmount('');
                      setUtrInput('');
                      if (onBack) {
                        onBack();
                      }
                    }}
                    className="w-full py-4 rounded-xl font-sans font-black text-xs uppercase tracking-widest text-zinc-950 bg-gradient-to-r from-[#10B981] to-[#34D399] hover:brightness-110 active:scale-95 transition-all text-center cursor-pointer shadow-[0_4px_24px_rgba(16,185,129,0.25)]"
                  >
                    Return to Lobby & Play
                  </button>
                </>
              ) : (
                <>
                  <div className="w-16 h-16 bg-amber-500/15 border border-amber-500/40 rounded-full flex items-center justify-center text-amber-400 shadow-[0_4px_32px_rgba(245,158,11,0.2)] relative">
                    <Clock className="w-9 h-9 animate-pulse" />
                    <span className="absolute -top-1 -right-1 flex h-4 w-4">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-4 w-4 bg-amber-500 text-[8px] font-bold text-black items-center justify-center">?</span>
                    </span>
                  </div>
                  <div className="text-center space-y-1">
                    <h3 className="font-sans font-black text-xs uppercase tracking-widest text-amber-400">
                      DEPOSIT SUBMITTED
                    </h3>
                    <p className="text-[11px] text-zinc-400 px-4 leading-normal">
                      Transaction status is <strong className="text-amber-400 font-bold uppercase">PENDING</strong>. Credits will apply after ledger review.
                    </p>
                  </div>

                  {/* Receipt card */}
                  <div className="w-full bg-[#1b1509] border border-amber-500/25 rounded-2xl p-5 space-y-3.5 text-xs text-left">
                    <div className="flex justify-between items-center">
                      <span className="text-zinc-400 text-[10px] uppercase font-bold tracking-wider">RECONCILIATION AMOUNT:</span>
                      <span className="font-sans font-black text-xl text-amber-400">
                        ₹{(parseInt(amount) || 0).toLocaleString('en-IN')}
                      </span>
                    </div>

                    <div className="border-t border-white/10 pt-3 flex justify-between items-center font-mono text-[10px]">
                      <span className="text-zinc-500 uppercase font-black tracking-wider text-[9px]">RECONCILIATION STATUS</span>
                      <span className="text-amber-400 font-bold tracking-wider uppercase text-[9px] px-2 py-0.5 bg-amber-400/10 border border-amber-500/30 rounded">PENDING</span>
                    </div>
                    
                    <div className="border-t border-white/10 pt-3 flex justify-between items-center font-mono text-[10px]">
                      <span className="text-zinc-500 uppercase font-black tracking-wider text-[9px]">CORRELATION ID</span>
                      <span className="text-zinc-300 font-semibold">{currentOrderId}</span>
                    </div>

                    {generatedUtr && (
                      <div className="border-t border-white/10 pt-3 flex justify-between items-center font-mono text-[10px]">
                        <span className="text-zinc-500 uppercase font-black tracking-wider text-[9px]">UTR REFERENCE NO</span>
                        <span className="text-[#cda250] font-black select-all">{generatedUtr}</span>
                      </div>
                    )}
                  </div>

                  <div className="w-full space-y-3">
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        setTrackingStatus('idle');
                        setAmount('');
                        setUtrInput('');
                        if (onBack) {
                          onBack();
                        }
                      }}
                      className="w-full py-4 rounded-xl font-sans font-black text-xs uppercase tracking-widest text-zinc-950 bg-gradient-to-r from-[#cda250] to-[#f59e0b] hover:brightness-110 active:scale-95 transition-all text-center cursor-pointer shadow-[0_4px_24px_rgba(205,162,80,0.25)]"
                    >
                      Return to Lobby & Wait
                    </button>
                    
                    <p className="text-[10px] text-zinc-500 text-center leading-normal">
                      💡 Balance updates automatically upon ledger verification.
                    </p>
                  </div>
                </>
              )}
            </div>
          )}

          {/* FAILED STEP */}
          {trackingStatus === 'failed' && (
            <div className="flex flex-col items-center justify-center py-6 space-y-6 text-center">
              <div className="w-16 h-16 bg-rose-500/15 border border-rose-500/40 rounded-full flex items-center justify-center text-rose-400 shadow-[0_4px_32px_rgba(239,68,68,0.25)]">
                <AlertCircle className="w-9 h-9 stroke-[3]" />
              </div>
              
              <div className="text-center space-y-1">
                <h3 className="font-sans font-black text-xs uppercase tracking-widest text-rose-400">
                  VERIFICATION FAILED
                </h3>
                <p className="text-[11px] text-zinc-400 leading-normal">
                  Could not match reference ID with bank logs.
                </p>
              </div>

              <div className="w-full bg-[#200508]/40 border border-rose-500/20 rounded-2xl p-3 text-center">
                <p className="text-[11px] text-zinc-400 leading-normal font-medium">
                  Please verify the 12-digit UTR is correct, wait a few minutes, or contact helpdesk.
                </p>
              </div>

              <div className="w-full space-y-2 text-left shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setTrackingStatus('awaiting_payment');
                  }}
                  className="w-full py-3.5 rounded-xl font-sans font-black text-xs uppercase tracking-widest text-white bg-white/5 hover:bg-white/10 active:scale-95 border border-white/10 transition-all text-center cursor-pointer"
                >
                  Retry Statement Verification
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setTrackingStatus('idle');
                    setUtrInput('');
                  }}
                  className="w-full py-2 text-[10px] font-black uppercase tracking-widest text-zinc-500 hover:text-white transition-colors text-center cursor-pointer"
                >
                  Discard Deposit Request
                </button>
              </div>
            </div>
          )}

          {/* Removed Real-Time Sync Console log & Webhook simulator panel for clean user view */}

        </div>
      </div>
    );
  };

  return (
    <>
      {activeTab === 'deposit' && trackingStatus !== 'idle' && createPortal(renderRedesignedAuthorization(), document.body)}
      <div className={`space-y-6 max-w-md mx-auto ${isSportsTheme ? 'text-[#111111] font-sans' : 'text-white'}`}>
      
      {/* Main Bank Action Form or UPI QR Interface */}
      {activeTab === 'deposit' ? (
        <div className={bgPanelClass}>
          
          {/* Specify INR Amount Input & Presets - Styled like Image 2 */}
          <div className="space-y-4">
            <div className="space-y-3.5 text-left">
              <div className="text-[10px] uppercase font-extrabold text-[#cda250] tracking-wider select-none">
                Amount
              </div>
              <div className="flex items-baseline font-sans text-2xl font-black tracking-tight text-white gap-2">
                <span>₹</span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="10000"
                  disabled={trackingStatus !== 'idle'}
                  className="bg-transparent text-[#F5C024] outline-none font-sans font-black w-full text-2xl [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>
              <div className="h-[1px] w-full bg-zinc-800 my-1" />
              <div className="text-[9.5px] text-zinc-500 font-medium tracking-normal select-none">
                Min/max Limit: 101/ 2,00,000
              </div>
            </div>

            {/* Quick Selection Chips - Styled like Image 2 */}
            <div className="grid grid-cols-4 gap-2 pb-1.5 pt-1">
              {[101, 200, 500, 1000, 2000, 5000, 10000, 20000].map((quickAmt) => {
                const isSelected = (parseInt(amount) || 0) === quickAmt;
                return (
                  <button
                    type="button"
                    key={quickAmt}
                    disabled={trackingStatus !== 'idle'}
                    onClick={() => {
                      playClick();
                      setAmount(quickAmt.toString());
                    }}
                    onMouseEnter={() => playHover()}
                    className={`py-2 rounded-lg text-[10.5px] font-bold transition-all duration-200 cursor-pointer text-center flex items-center justify-center ${
                      isSelected
                        ? 'bg-zinc-900 border-2 border-[#F5C024] text-white shadow-md shadow-[#F5C024]/5'
                        : 'bg-[#18181b] border border-zinc-800 text-zinc-300 hover:bg-zinc-800'
                    }`}
                  >
                    ₹{quickAmt}
                  </button>
                );
              })}
            </div>
          </div>

          {trackingStatus !== 'idle' ? (
            <div className="hidden">
              {false && (
                <>
                  {/* Header Status Bar */}
              <div className={`flex items-center justify-between text-xs pb-1 border-b ${isSportsTheme ? 'border-neutral-200' : 'border-white/5'}`}>
                <span className={`flex items-center gap-1.5 font-bold uppercase tracking-wider ${isSportsTheme ? 'text-[#10B981]' : 'text-[#10B981]'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full animate-ping shrink-0 ${isSportsTheme ? 'bg-[#10B981]' : 'bg-[#10B981]'}`} />
                  Live UPI Tracker
                </span>
                <span className={`text-[9px] font-mono ${isSportsTheme ? 'text-neutral-400' : 'text-stone-500'}`}>
                  NPCI SECURE MATCH
                </span>
              </div>

              {/* Status Graphic & Radar Animation */}
              <div className="flex flex-col items-center justify-center py-4 space-y-3 relative overflow-hidden">
                <AnimatePresence mode="wait">
                  {trackingStatus === 'awaiting_payment' && (
                    <motion.div 
                      key="awaiting"
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      className="relative flex items-center justify-center w-14 h-14"
                    >
                      <span className="absolute inline-flex h-full w-full rounded-full bg-amber-500/15 animate-ping opacity-75" />
                      <div className="w-12 h-12 rounded-full bg-amber-500/25 border border-amber-500/40 flex items-center justify-center text-amber-400">
                        <Smartphone className="w-5 h-5 animate-pulse" />
                      </div>
                    </motion.div>
                  )}

                  {trackingStatus === 'verifying' && (
                    <motion.div 
                      key="verifying"
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      className="relative flex items-center justify-center w-14 h-14"
                    >
                      <span className="absolute inline-flex h-full w-full rounded-full bg-black/15 animate-ping opacity-75" />
                      <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-lg">
                        <div className="w-7 h-7 rounded-full border-[3.5px] border-zinc-200 border-t-black animate-spin" />
                      </div>
                    </motion.div>
                  )}

                  {trackingStatus === 'success' && (
                    <motion.div 
                      key="success"
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1.1, opacity: 1 }}
                      className="w-14 h-14 bg-emerald-500/20 border-2 border-emerald-500 rounded-full flex items-center justify-center text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.35)] animate-bounce-subtle"
                    >
                      <Check className="w-7 h-7 stroke-[3]" />
                    </motion.div>
                  )}

                  {trackingStatus === 'failed' && (
                    <motion.div 
                      key="failed"
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1.1, opacity: 1 }}
                      className="w-14 h-14 bg-[#10B981]/20 border-2 border-[#10B981] rounded-full flex items-center justify-center text-[#10B981] shadow-[0_0_20px_rgba(255, 51, 51,0.35)]"
                    >
                      <AlertCircle className="w-7 h-7 stroke-[3]" />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Status Main Label */}
                <div className="text-center space-y-0.5 z-10">
                  <div className="font-bold text-xs tracking-tight uppercase">
                    {trackingStatus === 'awaiting_payment' && 'Awaiting UPI Authorization'}
                    {trackingStatus === 'verifying' && 'Reconciling Instant Ledger'}
                    {trackingStatus === 'success' && 'Deposit Approved'}
                    {trackingStatus === 'failed' && 'Payment Matching Failed'}
                  </div>
                  <div className="text-[10px] text-stone-400">
                    Routing: <span className="text-white font-[700] font-sans">₹{(parseInt(amount) || 0).toLocaleString()}</span> via UPI
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-[8px] font-mono text-zinc-500 uppercase px-1">
                  <span>Connection integrity</span>
                  <span>{trackingProgress}%</span>
                </div>
                <div style={{ height: '0.3cm' }} className="w-full bg-zinc-950 rounded-full overflow-hidden border border-white/5">
                  <div 
                    className={`h-full rounded-full transition-all duration-300 ${
                      trackingStatus === 'success' ? 'bg-emerald-500' :
                      trackingStatus === 'failed' ? 'bg-[#10B981]' : 'bg-[#10B981]'
                    }`}
                    style={{ width: `${trackingProgress}%` }}
                  />
                </div>
              </div>

              {/* Retro Log Screen Container */}
              <div className="font-mono bg-black/75 border border-white/5 rounded-lg p-3 text-[10px] leading-relaxed text-zinc-300 min-h-[58px] flex items-center gap-2 relative">
                <div className={`w-1.5 h-1.5 rounded-full shrink-0 self-start mt-1 animate-pulse ${
                  trackingStatus === 'success' ? 'bg-emerald-500' :
                  trackingStatus === 'failed' ? 'bg-[#10B981]' : 'bg-amber-500'
                }`} />
                <span className="flex-1 text-left select-text">{trackingLog}</span>
              </div>

              {/* Success metadata */}
              {trackingStatus === 'success' && generatedUtr && (
                <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-lg p-3 space-y-1 text-xs text-stone-300">
                  <div className="flex justify-between">
                    <span className="text-[10px] text-zinc-500 uppercase">FUNDS ADDED TO WALLET</span>
                    <span className="font-extrabold text-emerald-400 font-sans">+₹{(parseInt(amount) || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center font-mono text-[9px]">
                    <span className="text-zinc-500">NPCI REF UTR:</span>
                    <span className="text-white font-bold">{generatedUtr}</span>
                  </div>
                </div>
              )}

              {/* Webhook Simulator Panel for Method B */}
              {(trackingStatus === 'awaiting_payment' || trackingStatus === 'verifying') && trackingMode === 'B' && (
                <div className="p-3 bg-emerald-500/5 rounded-xl border border-emerald-500/10 text-xs space-y-2 text-stone-300">
                  <div className="flex items-center gap-1.5 text-emerald-400 font-bold uppercase text-[9px] tracking-wide">
                    <Smartphone className="w-3.5 h-3.5 animate-pulse" />
                    <span>Method B Webhook Console</span>
                  </div>
                  <p className="leading-relaxed text-[9.5px] text-zinc-400">
                    Your forwarder must send secure ping back matching correlation note <span className="font-mono text-white bg-[#10B981]/10 border border-[#10B981]/20 px-1 py-0.5 rounded">{currentOrderId}</span> to:
                  </p>
                  
                  <div className="bg-black/80 p-3 text-left rounded-lg font-mono text-[8.5px] leading-relaxed text-[#9EFFAD] space-y-1.5 border border-white/5 relative group/code">
                    <div className="flex items-center justify-between border-b border-white/5 pb-1 mb-1">
                      <span className="text-zinc-500 font-bold uppercase text-[7.5px] tracking-wider">LIVE TARGET GATEWAY</span>
                      <button
                        type="button"
                        onClick={() => {
                          playClick();
                          navigator.clipboard.writeText(window.location.origin + "/api/upi-webhook");
                          setCopiedWebhook(true);
                          setTimeout(() => setCopiedWebhook(false), 2000);
                        }}
                        className="flex items-center gap-1 px-1.5 py-0.5 bg-white/5 hover:bg-white/10 rounded border border-white/10 text-white hover:text-emerald-400 transition-colors text-[7.5px]"
                      >
                        {copiedWebhook ? (
                          <>
                            <Check className="w-2.5 h-2.5 text-emerald-400" />
                            <span>COPIED!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-2.5 h-2.5" />
                            <span>COPY URL</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div><span className="text-emerald-500 font-bold">POST</span> <span className="text-white select-all">{window.location.origin}/api/upi-webhook</span></div>
                    <div><span className="text-zinc-500 font-semibold">Headers:</span></div>
                    <div className="pl-3 text-zinc-300">"x-webhook-token": <span className="text-amber-300 select-all">"{webhookToken}"</span></div>
                    <div><span className="text-zinc-500 font-semibold">Body:</span></div>
                    <div className="pl-3">{"{"}</div>
                    <div className="pl-6">"amount": <span className="text-[#10B981]">{parseInt(amount) || 0}</span>,</div>
                    <div className="pl-6">"receiverVpa": <span className="text-zinc-300">"{receiverVpa}"</span>,</div>
                    <div className="pl-6">"noteRemarks": <span className="text-zinc-300">"{currentOrderId}"</span>,</div>
                    <div className="pl-6">"senderName": <span className="text-zinc-400">"Customer UPI App"</span>,</div>
                    <div className="pl-6">"referenceUtr": <span className="text-zinc-400">"TXN3{Date.now()}"</span></div>
                    <div className="pl-3">{"}"}</div>
                  </div>

                  <button
                    type="button"
                    onClick={async () => {
                      playClick();
                      setTrackingStatus('verifying');
                      setTrackingLog(`📡 Webhook payload matched! Routing orderId: ${currentOrderId} on ledger...`);
                      try {
                        await apiFetch('/api/upi-webhook', {
                          method: 'POST',
                          headers: {
                            'Content-Type': 'application/json',
                            'x-webhook-token': webhookToken
                          },
                          body: JSON.stringify({
                            amount: parseInt(amount) || 0,
                            receiverVpa: receiverVpa,
                            noteRemarks: currentOrderId,
                            senderName: "Customer UPI App",
                            referenceUtr: "TXN3" + Date.now()
                          })
                        });
                      } catch (err) {
                        console.warn("Mock webhook fetch failed:", err);
                      }
                    }}
                    disabled={trackingStatus === 'verifying'}
                    className="w-full py-2 bg-emerald-500 hover:bg-emerald-400 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-black font-extrabold text-[10px] uppercase tracking-wider rounded-lg transition-all cursor-pointer text-center"
                  >
                    {trackingStatus === 'verifying' ? 'Verifying Webhook...' : '⚡ Trigger Mock Android Forwarder SMS Webhook'}
                  </button>
                </div>
              )}

              {/* Guide/Hint Box explaining simulations */}
              {trackingStatus === 'failed' && (
                <div className="bg-[#071A3D]/5 border border-[#10B981]/20 rounded-lg p-2.5 text-[9px] text-stone-400 space-y-1 font-sans">
                  <span className="font-bold text-[#10B981] uppercase tracking-wider block">Diagnostics:</span>
                  <p className="leading-relaxed font-sans">
                    Automated tracker could not locate corresponding credit logs for ₹{(parseInt(amount) || 0).toLocaleString()} at VPA <span className="text-white font-semibold font-mono">{receiverVpa}</span>.
                  </p>
                  <p className="text-[#FFB347] leading-relaxed mt-1 italic block">
                    💡 Simulated testing: Deposit values ending in "9" or "4" (e.g. ₹99, ₹499) trigger simulated failure modes. Other values succeed instantly!
                  </p>
                </div>
              )}

              {/* Action controller CTA buttons */}
              <div className="pt-1">
                {trackingStatus === 'failed' && (
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setTrackingStatus('idle');
                    }}
                    className={actionBtnClass}
                  >
                    Retry Deposit
                  </button>
                )}

                {trackingStatus === 'success' && (
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setTrackingStatus('idle');
                      setAmount('');
                      if (onBack) {
                        onBack();
                      }
                    }}
                    className={isSportsTheme ? "w-full py-2.5 rounded-lg font-extrabold text-xs uppercase tracking-wider text-white bg-emerald-600 hover:bg-emerald-550 active:scale-95 transition-all text-center cursor-pointer font-sans shadow-sm" : "w-full py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider text-white bg-emerald-600 hover:bg-emerald-500 active:scale-95 transition-all text-center cursor-pointer font-sans"}
                  >
                    Done & Return
                  </button>
                )}

                {(trackingStatus === 'awaiting_payment' || trackingStatus === 'verifying') && (
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setTrackingStatus('idle');
                    }}
                    className={`w-full py-2 text-[10px] font-black uppercase tracking-widest transition-colors text-center cursor-pointer ${isSportsTheme ? 'text-neutral-500 hover:text-neutral-800' : 'text-neutral-450 hover:text-white'}`}
                  >
                    Cancel Track Connection
                  </button>
                )}
              </div>
                </>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              
              {/* Payment Method selector - Styled like Image 3 */}
              <div className="space-y-3 pt-4 text-left border-t border-zinc-900/45">
                <h3 className="text-sm font-bold tracking-tight text-white select-none">
                  Payment Method
                </h3>
                <div className="grid grid-cols-2 gap-3.5">
                  {[
                    {
                      id: 'phonepe',
                      label: 'PhonePe',
                      icon: (
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-[#5F259F] rounded-lg flex items-center justify-center text-white font-sans font-black text-[15px] shadow-sm leading-none shrink-0 select-none">
                            पे
                          </div>
                          <span className="text-[15px] font-extrabold text-[#5F259F]">PhonePe</span>
                        </div>
                      ),
                    },
                    {
                      id: 'gpay',
                      label: 'GPay',
                      icon: (
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow-sm shrink-0 select-none">
                            <svg viewBox="0 0 24 24" className="w-[18px] h-[18px]">
                              <path
                                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                fill="#4285F4"
                              />
                              <path
                                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                fill="#34A853"
                              />
                              <path
                                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                                fill="#FBBC05"
                              />
                              <path
                                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                                fill="#EA4335"
                              />
                            </svg>
                          </div>
                          <div className="flex items-baseline font-sans font-black text-[15px] tracking-tight leading-none select-none">
                            <span className="text-white">G</span>
                            <span className="text-white font-medium ml-0.5">Pay</span>
                          </div>
                        </div>
                      ),
                    },
                    {
                      id: 'paytm',
                      label: 'Paytm',
                      icon: (
                        <div className="flex items-center gap-1.5">
                          <div className="w-8 h-8 rounded-lg bg-[#002E6E] border border-[#00B9F5]/30 flex items-center justify-center text-white font-sans font-black text-[10px] shrink-0 select-none">
                            paytm
                          </div>
                          <div className="flex items-baseline font-sans font-black text-[15px] tracking-tight leading-none select-none">
                            <span className="text-white">Pay</span>
                            <span className="text-[#00B9F5]">tm</span>
                          </div>
                        </div>
                      ),
                    },
                    {
                      id: 'amazonpay',
                      label: 'Amazon Pay',
                      icon: (
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-lg bg-[#232F3E] border border-[#FF9900]/20 flex items-center justify-center text-white shrink-0 select-none">
                            <svg viewBox="0 8 24 14" className="w-[20px] h-[11px] text-[#FF9900]" fill="currentColor">
                              <path d="M18.12 17.51c-2.48 1.95-6.09 3.12-9.42 3.12-4.91 0-8.91-2.58-10.15-6.22-.16-.48.24-.87.72-.63 3.69 1.83 8.14 2.85 11.83 2.85 3.33 0 7.02-.87 9.87-2.85.55-.39.95.16.55.55l-3.4 3.18z" />
                              <path d="M20.24 15.65c-.24.31-.63.24-.79-.08l-1.34-2.61c-.16-.31.08-.63.39-.55l2.84.71c.31.08.39.47.16.71l-1.26 1.82z" />
                            </svg>
                          </div>
                          <div className="flex flex-col items-start leading-none shrink-0 select-none">
                            <div className="flex items-baseline gap-0.5">
                              <span className="text-[13px] font-black text-white tracking-tighter">amazon</span>
                              <span className="text-[12px] font-medium text-[#FF9900] ml-0.5">pay</span>
                            </div>
                            {/* Smile arrow */}
                            <svg className="w-8 h-2 text-[#FF9900] ml-0.5 mt-[1px]" viewBox="0 8 24 14" fill="currentColor">
                              <path d="M18.12 17.51c-2.48 1.95-6.09 3.12-9.42 3.12-4.91 0-8.91-2.58-10.15-6.22-.16-.48.24-.87.72-.63 3.69 1.83 8.14 2.85 11.83 2.85 3.33 0 7.02-.87 9.87-2.85.55-.39.95.16.55.55l-3.4 3.18z" />
                              <path d="M20.24 15.65c-.24.31-.63.24-.79-.08l-1.34-2.61c-.16-.31.08-.63.39-.55l2.84.71c.31.08.39.47.16.71l-1.26 1.82z" />
                            </svg>
                          </div>
                        </div>
                      ),
                    },
                  ].map((app) => {
                    const isSelected = selectedApp === app.id;
                    return (
                      <button
                        type="button"
                        key={app.id}
                        onClick={() => {
                          playClick();
                          setSelectedApp(app.id as any);
                        }}
                        className={`relative h-[95px] rounded-xl border flex flex-col justify-between p-3.5 transition-all duration-200 cursor-pointer text-left ${
                          isSelected
                            ? 'bg-[#18181b] border-2 border-[#F5C024] shadow-[0_0_12px_rgba(245,192,36,0.15)]'
                            : 'bg-[#121214] border-zinc-800/80 hover:bg-[#18181b] hover:border-zinc-700'
                        }`}
                      >
                        {/* App Header / Logo */}
                        <div className="w-full flex items-center justify-between">
                          {app.icon}
                        </div>

                        {/* INSTANT badge at the bottom */}
                        <div className="absolute bottom-2.5 right-3">
                          <span className="text-[9px] font-black tracking-wider text-[#F5C024] font-mono leading-none">
                            INSTANT
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Redesigned Proceed to Pay Button - Styled like Image 2, No Symbols */}
              <div className="pt-4 border-t border-zinc-900/40">
                <motion.button
                  type="button"
                  onClick={() => {
                    const numAmt = parseInt(amount) || 0;
                    if (numAmt < 101) {
                      alert("Minimum deposit allowed is ₹101.");
                      return;
                    }
                    if (numAmt > 200000) {
                      alert("Maximum deposit allowed is ₹2,00,000.");
                      return;
                    }
                    playClick();
                    // Generate Order ID if empty
                    const activeOrderId = currentOrderId || ('RWP' + Date.now().toString().slice(-6));
                    setCurrentOrderId(activeOrderId);

                    // Auto launch real mobile UPI app payment deep link if on mobile!
                    const upiString = `upi://pay?pa=${receiverVpa}&pn=${receiverName}&am=${numAmt}&cu=INR&tn=${activeOrderId}`;
                    try {
                      if (/Android|iPhone|iPad/i.test(navigator.userAgent)) {
                        window.location.href = upiString;
                      }
                    } catch (e) {
                      console.warn("Deep linking failed or unsupported.", e);
                    }

                    // Trigger live automation tracking!
                    if (trackingMode === 'B') {
                      registerOrderOnServer(activeOrderId, numAmt, receiverVpa);
                    }
                    setTrackingStatus('awaiting_payment');
                    setTrackingProgress(0);
                    setTrackingLog(trackingMode === 'B' 
                      ? `📡 Webhook Listener Active... Awaiting payload for Note ID: ${activeOrderId}`
                      : "📡 Listening on NPCI Network... Awaiting UPI Callback Handshake"
                    );
                  }}
                  onMouseEnter={() => playHover()}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className="w-full py-2.5 rounded-full font-sans font-black text-sm uppercase tracking-wider text-zinc-950 bg-[#F5C024] hover:bg-[#e0b020] transition-all text-center cursor-pointer shadow-[0_4px_20px_rgba(245,192,36,0.25)] select-none border-none"
                >
                  PROCEED TO PAY
                </motion.button>
              </div>

            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4 font-sans relative bg-[#090909] text-white p-4 rounded-2xl border border-white/5 overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.8)]">
          {/* Luxurious Ambient Background Glows */}
          <div className="absolute top-[-10%] right-[-10%] w-[320px] h-[320px] rounded-full bg-[#F5C024]/5 blur-[100px] pointer-events-none" />
          <div className="absolute bottom-[15%] left-[-10%] w-[280px] h-[280px] rounded-full bg-[#F5B84D]/4 blur-[90px] pointer-events-none" />

          {/* Thin Animated Gold Divider */}
          <div className="relative h-[1.5px] w-full bg-gradient-to-r from-transparent via-[#F5B84D]/30 to-transparent overflow-hidden my-1 shadow-[0_0_8px_rgba(245,184,77,0.3)]">
            <motion.div
              animate={{ x: ['-100%', '150%'] }}
              transition={{ repeat: Infinity, repeatType: 'reverse', duration: 3, ease: 'easeInOut' }}
              className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-[#FFE082] to-transparent shadow-[0_0_10px_#FFE082] opacity-80"
            />
          </div>

          <AnimatePresence mode="wait">
            {!showRequestSuccess ? (
              <motion.div
                key="withdrawal-form"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className="space-y-4"
              >
                {/* ═══════════════════════ REMAINING BALANCE PREVIEW CARD ═══════════════════════ */}
                <div className="relative p-4 rounded-xl border border-white/5 bg-gradient-to-br from-[#0c0c0c] via-[#080808] to-[#040404] shadow-[0_15px_30px_rgba(0,0,0,0.5)] overflow-hidden group">
                  {/* Glowing background spotlights */}
                  {(() => {
                    const withdrawAmt = parseInt(amount) || 0;
                    const remaining = user.walletBalance - withdrawAmt;
                    const isOverdrawn = remaining < 0;
                    return (
                      <>
                        <div className={`absolute -top-10 -right-10 w-24 h-24 rounded-full blur-2xl transition-all duration-500 ${isOverdrawn ? 'bg-red-500/10' : 'bg-[#F5C024]/5'}`} />
                        <div className={`absolute -bottom-10 -left-10 w-24 h-24 rounded-full blur-2xl transition-all duration-500 ${isOverdrawn ? 'bg-red-500/5' : 'bg-amber-500/5'}`} />
                        
                        <div className="relative flex justify-between items-start z-10">
                          <div>
                            <span className="text-[7.5px] font-black text-zinc-500 uppercase tracking-widest block">ADANI SECURE WALLET LEDGER</span>
                            <span className="text-xs font-bold text-zinc-300 mt-1 block">VIP Premium Card</span>
                          </div>
                        </div>

                        {/* Mid-divider line with EMV elements */}
                        <div className="flex items-center gap-3 my-3">
                          <div className="w-7 h-5 rounded bg-gradient-to-br from-zinc-300 via-zinc-400 to-zinc-600 opacity-30 shrink-0" />
                          <div className="h-[1px] flex-1 bg-white/[0.04]" />
                        </div>

                        {/* Balance display area with smooth count-up */}
                        <div className="grid grid-cols-2 gap-4 relative z-10">
                          <div>
                            <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-widest block leading-none">CURRENT BALANCE</span>
                            <span className="text-lg font-black text-white mt-1 block leading-tight font-mono">
                              {formatBalance(user.walletBalance)}
                            </span>
                          </div>
                          
                          <div className="text-right">
                            <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-widest block leading-none">REMAINING BALANCE</span>
                            <span className={`text-lg font-black mt-1 block leading-tight font-mono transition-all duration-300 ${isOverdrawn ? 'text-red-400 drop-shadow-[0_0_8px_rgba(239,68,68,0.2)]' : 'text-[#F5C024] drop-shadow-[0_0_8px_rgba(245,192,36,0.2)]'}`}>
                              <CountUpValue value={isOverdrawn ? remaining : Math.max(0, remaining)} />
                            </span>
                          </div>
                        </div>

                        {/* Responsive Interactive Progress Bar showing fraction of wallet being withdrawn */}
                        {user.walletBalance > 0 && (
                          <div className="mt-3.5 pt-3.5 border-t border-white/[0.03] space-y-1.5">
                            <div className="flex justify-between items-center text-[7.5px] font-bold uppercase tracking-wider text-zinc-500">
                              <span>Settlement Proportion</span>
                              <span>{Math.min(100, Math.round((withdrawAmt / user.walletBalance) * 100))}% of funds</span>
                            </div>
                            <div className="h-1 w-full bg-zinc-950 rounded-full overflow-hidden border border-white/[0.02]">
                              <motion.div 
                                className={`h-full bg-gradient-to-r transition-all duration-500 ${isOverdrawn ? 'from-red-500 to-rose-600' : 'from-[#F5C024] to-[#D4A313]'}`}
                                animate={{
                                  width: `${Math.min(100, (withdrawAmt / user.walletBalance) * 100)}%`
                                }}
                                transition={{ type: "spring", damping: 15 }}
                                style={{
                                  boxShadow: isOverdrawn ? '0 0 6px rgba(239, 68, 68, 0.4)' : '0 0 6px rgba(245, 192, 36, 0.4)'
                                }}
                              />
                            </div>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>

                {/* ═══════════════════════ AMOUNT INPUT ═══════════════════════ */}
                <div className="space-y-1.5 text-left">
                  <label className="text-[8.5px] uppercase font-black tracking-widest text-zinc-500 pl-1">
                    Amount to Withdraw
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-0 bg-[#F5C024]/5 rounded-xl blur-lg group-focus-within:bg-[#F5C024]/10 transition-all duration-300 pointer-events-none" />
                    
                    <div className="relative bg-[#0c0c0c] border border-white/10 group-focus-within:border-[#F5C024] rounded-xl px-3.5 py-2.5 flex items-center justify-between transition-all duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.6)]">
                      <span className="text-xl font-black text-[#F5C024] pr-2 select-none">
                        ₹
                      </span>

                      <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="0"
                        className="w-full bg-transparent border-none text-white text-xl font-black focus:outline-none transition-colors font-sans text-center placeholder:text-zinc-800 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />

                      <span className="text-xs font-bold text-zinc-600 pl-2 select-none">
                        .00
                      </span>
                    </div>
                  </div>
                </div>

                {/* ═══════════════════════ QUICK AMOUNTS ═══════════════════════ */}
                <div className="grid grid-cols-6 gap-1.5 pt-0.5 font-sans">
                  {[10, 25, 50, 75, 100].map((percentVal) => {
                    const calculated = Math.floor((user.walletBalance * percentVal) / 100);
                    const isSelected = parseInt(amount) === calculated && calculated > 0;
                    return (
                      <button
                        type="button"
                        key={percentVal}
                        onClick={() => {
                          playClick();
                          setAmount(calculated.toString());
                        }}
                        className={`py-1.5 rounded-lg text-[10px] font-black tracking-tight transition-all select-none cursor-pointer active:scale-95 text-center ${
                          isSelected
                            ? 'bg-gradient-to-r from-[#FCD34D] to-[#F5C024] text-black font-black shadow-[0_0_10px_rgba(245,192,36,0.3)] scale-[1.03]'
                            : 'bg-[#121212] border border-white/5 hover:border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-900/50'
                        }`}
                      >
                        {percentVal}%
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setAmount(Math.floor(user.walletBalance).toString());
                    }}
                    className={`py-1.5 rounded-lg text-[10px] font-black tracking-tight transition-all select-none cursor-pointer active:scale-95 text-center ${
                      parseInt(amount) === Math.floor(user.walletBalance) && user.walletBalance > 0
                        ? 'bg-gradient-to-r from-[#FCD34D] to-[#F5C024] text-black shadow-[0_0_10px_rgba(245,192,36,0.3)] scale-[1.03]'
                        : 'bg-[#121212] border border-[#F5C024]/25 text-[#F5C024] hover:bg-[#F5C024]/5'
                    }`}
                  >
                    MAX
                  </button>
                </div>

                {/* ═══════════════════════ BANK ACCOUNT SELECTOR ═══════════════════════ */}
                <div className="space-y-1.5 text-left pt-0.5">
                  <label className="text-[8.5px] uppercase font-black tracking-widest text-zinc-500 pl-1">
                    Withdraw To
                  </label>
                  
                  {bankAccounts.length > 0 ? (
                    <div 
                      onClick={() => {
                        playClick();
                        const acc = bankAccounts[0];
                        setEditingAccountId(acc.id);
                        setNewBankHolderName(acc.holderName);
                        setNewBankAccountNumber(acc.accountNumber);
                        setNewBankConfirmAccountNumber(acc.accountNumber);
                        setNewBankIfscCode(acc.ifscCode);
                        setNewBankName(acc.bankName);
                        setNewBankSetDefault(acc.isDefault);
                        setIsBankModalOpen(true);
                      }}
                      className="bg-zinc-950/90 border border-white/5 rounded-xl p-3 flex items-center justify-between hover:border-white/10 transition-all duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.5)] cursor-pointer group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#F5C024]/20 to-transparent border border-[#F5C024]/30 flex items-center justify-center text-[#F5C024] shadow-[0_0_10px_rgba(245,192,36,0.1)] group-hover:scale-105 transition-transform shrink-0">
                          <Building className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col text-left">
                          <span className="text-[9px] uppercase font-black tracking-wider text-zinc-500 flex items-center gap-1.5 leading-none">
                            🏦 Default Bank Account
                          </span>
                          <span className="text-[12.5px] font-extrabold text-white font-sans mt-1 leading-none">
                            {bankAccounts[0].bankName}
                          </span>
                          <span className="text-[9.5px] font-mono text-zinc-400 mt-1 leading-none font-medium">
                            •••• {bankAccounts[0].accountNumber.slice(-4)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-0.5 text-[#F5C024] hover:text-[#D4A313] text-[10px] font-black uppercase tracking-wider transition-colors shrink-0">
                        <span>Change</span>
                        <ChevronRight className="w-3.5 h-3.5 transform group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  ) : (
                    <div 
                      onClick={() => {
                        playClick();
                        setEditingAccountId(null);
                        setNewBankHolderName('');
                        setNewBankAccountNumber('');
                        setNewBankConfirmAccountNumber('');
                        setNewBankIfscCode('');
                        setNewBankName('');
                        setNewBankSetDefault(true);
                        setIsBankModalOpen(true);
                      }}
                      className="bg-[#0c0c0c] border border-dashed border-[#F5C024]/30 hover:border-[#F5C024] rounded-xl p-4 text-center transition-all duration-300 shadow-md cursor-pointer group"
                    >
                      <div className="inline-flex w-8 h-8 rounded-full bg-[#F5C024]/10 flex items-center justify-center text-[#F5C024] mb-1.5 group-hover:scale-110 transition-transform">
                        <Plus className="w-4 h-4" />
                      </div>
                      <p className="text-[11px] font-black text-white uppercase tracking-wider">Link Bank Account</p>
                      <p className="text-[9px] text-zinc-500 font-medium mt-0.5">Please configure your destination account details for settlement</p>
                    </div>
                  )}
                </div>

                {/* ═══════════════════════ PRIMARY BUTTON ═══════════════════════ */}
                <button
                  type="button"
                  disabled={isPendingRequest}
                  onClick={handleInitiateWithdrawal}
                  className="relative w-full h-[50px] rounded-xl overflow-hidden flex items-center justify-center transition-all duration-300 active:scale-[0.98] select-none disabled:opacity-50 text-black cursor-pointer group/btn shadow-[0_6px_20px_rgba(245,192,36,0.3)]"
                >
                  {/* Glowing Pulse Background */}
                  <div className="absolute inset-0 bg-gradient-to-r from-[#FCD34D] via-[#F5C024] to-[#D4A313] transition-all duration-300 group-hover/btn:brightness-110" />
                  
                  {/* Subtle gloss hover highlight */}
                  <div className="absolute inset-x-0 top-0 h-[35%] bg-gradient-to-b from-white/20 to-transparent pointer-events-none rounded-t-xl" />
                  
                  {/* Moving Shimmer Effect */}
                  <div className="absolute inset-0 opacity-20 bg-gradient-to-r from-transparent via-white to-transparent -translate-x-full group-hover/btn:animate-[shimmer_2.5s_infinite]" />

                  {isPendingRequest ? (
                    <div className="relative flex items-center gap-2 text-black font-black text-xs uppercase tracking-widest z-10">
                      <div className="w-4 h-4 border-[3px] border-black/20 border-t-black rounded-full animate-spin" />
                      <span>DISPATCHING SECURE REQUEST...</span>
                    </div>
                  ) : (
                    <div className="relative flex justify-center items-center gap-2 w-full px-4 text-black z-10 font-sans">
                      <Lock className="w-3.5 h-3.5 stroke-[2.5] shrink-0" />
                      <span className="tracking-wider font-extrabold text-xs uppercase">
                        Withdraw ₹{amount || '0'}
                      </span>
                    </div>
                  )}
                </button>
              </motion.div>
            ) : (
              /* ═══════════════════════ SUCCESS RECEIPT CARD ═══════════════════════ */
              <motion.div
                key="withdrawal-success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="p-4 rounded-xl border border-[#F5C024]/20 bg-zinc-950/90 text-center space-y-4 font-sans text-white py-6 shadow-[0_20px_50px_rgba(0,0,0,0.8)] relative overflow-hidden"
              >
                {/* Micro-glow background circles */}
                <div className="absolute top-[-20%] left-[-20%] w-[150px] h-[150px] rounded-full bg-[#F5C024]/10 blur-3xl pointer-events-none" />

                <div className="w-14 h-14 rounded-full bg-[#F5C024]/10 border border-[#F5C024]/30 flex items-center justify-center mx-auto shadow-[0_0_25px_rgba(245,192,36,0.25)] animate-pulse-subtle">
                  <CheckCircle2 className="w-7 h-7 text-[#F5C024]" />
                </div>

                <div className="space-y-0.5">
                  <h3 className="font-sans font-black text-base text-[#F5C024] tracking-tight uppercase leading-none">REQUEST QUEUED</h3>
                  <p className="text-[8.5px] text-zinc-500 uppercase tracking-widest font-black mt-1">NPCI Settlement Handshake initiated</p>
                </div>

                <div className="bg-zinc-900/60 p-4 rounded-lg border border-white/5 text-[11px] text-left text-neutral-300 space-y-2.5 uppercase font-sans">
                  <div className="flex justify-between items-center pb-2 border-b border-white/5">
                    <span className="text-zinc-500 font-extrabold text-[9px]">Transaction ID:</span>
                    <span className="font-mono text-white font-black text-xs tracking-tight">{successTxId}</span>
                  </div>
                  <div className="flex justify-between items-center pb-2 border-b border-white/5">
                    <span className="text-zinc-500 font-extrabold text-[9px]">Destination:</span>
                    <span className="text-[#F5C024] font-black truncate max-w-[150px]">
                      {bankAccounts.length > 0 ? `${bankAccounts[0].bankName} A/C` : 'DEFAULT BANK GATEWAY'} (XX{bankAccounts[0]?.accountNumber.slice(-4) || '5678'})
                    </span>
                  </div>
                  <div className="flex justify-between items-center pb-2 border-b border-white/5">
                    <span className="text-zinc-500 font-extrabold text-[9px]">Amount Sent:</span>
                    <span className="text-[#F5B84D] font-black text-xs font-mono">₹{(parseInt(amount) || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-500 font-extrabold text-[9px]">Processing Time:</span>
                    <span className="text-[#F5C024] font-black">5-15 mins</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    playClick();
                    setShowRequestSuccess(false);
                    setAmount('');
                  }}
                  className="w-full h-10 rounded-lg font-black text-[10.5px] uppercase tracking-widest text-black bg-[#F5C024] hover:bg-[#D4A313] transition-all cursor-pointer font-sans shadow-[0_4px_10px_rgba(245,192,36,0.25)] active:scale-[0.98]"
                >
                  Acknowledge & Close
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ═══════════════════════ BOTTOM INFO ═══════════════════════ */}
          <div className="flex items-center justify-center gap-1.5 text-[9px] text-zinc-500 font-medium font-sans pt-2">
            <Lock className="w-3 h-3 text-zinc-500 shrink-0" />
            <span>Your transactions are protected with 256-bit SSL encryption.</span>
          </div>

          {/* ═══════════════════════ BANK ACCOUNT MODAL OVERLAY ═══════════════════════ */}
          <AnimatePresence>
            {isBankModalOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/90 backdrop-blur-md z-50 flex flex-col justify-end p-4 rounded-2xl"
              >
                <motion.div
                  initial={{ y: '100%' }}
                  animate={{ y: 0 }}
                  exit={{ y: '100%' }}
                  transition={{ type: 'spring', damping: 25, stiffness: 220 }}
                  className="bg-zinc-900 border border-white/10 rounded-2xl p-4 w-full max-h-[90%] overflow-y-auto space-y-4 shadow-[0_-10px_30px_rgba(0,0,0,0.5)] text-left"
                >
                  <div className="flex justify-between items-center border-b border-white/5 pb-2.5">
                    <div className="flex items-center gap-1.5">
                      <Building className="w-4 h-4 text-[#F5C024]" />
                      <h3 className="text-sm font-black uppercase tracking-wider text-white">
                        {editingAccountId ? 'Edit Bank Account' : 'Link Bank Account'}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        setIsBankModalOpen(false);
                      }}
                      className="w-6 h-6 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <form onSubmit={handleSaveBankAccount} className="space-y-3">
                    {/* Bank Name Selector / Input */}
                    <div className="space-y-1">
                      <label className="text-[8.5px] uppercase font-black tracking-widest text-zinc-400 pl-1">
                        Bank Name
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          value={newBankName}
                          onChange={(e) => setNewBankName(e.target.value)}
                          placeholder="e.g. HDFC Bank, ICICI Bank"
                          className="w-full h-10 bg-black/50 border border-white/5 rounded-lg px-3 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-[#F5C024]/50 transition-colors"
                        />
                      </div>
                      {/* Popular Banks Autocomplete buttons */}
                      <div className="flex flex-wrap gap-1 pt-1 pl-1">
                        {['SBI', 'HDFC', 'ICICI', 'AXIS', 'PNB'].map((b) => (
                          <button
                            key={b}
                            type="button"
                            onClick={() => {
                              playClick();
                              setNewBankName(b + ' Bank');
                            }}
                            className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase transition-colors cursor-pointer ${
                              newBankName.toLowerCase().includes(b.toLowerCase())
                                ? 'bg-[#F5C024]/20 border border-[#F5C024]/40 text-[#F5C024]'
                                : 'bg-white/5 border border-white/5 text-zinc-400 hover:text-white hover:bg-white/10'
                            }`}
                          >
                            {b}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Account Holder Name */}
                    <div className="space-y-1">
                      <label className="text-[8.5px] uppercase font-black tracking-widest text-zinc-400 pl-1">
                        Account Holder Name
                      </label>
                      <input
                        type="text"
                        required
                        value={newBankHolderName}
                        onChange={(e) => setNewBankHolderName(e.target.value)}
                        placeholder="Enter full name as in bank record"
                        className="w-full h-10 bg-black/50 border border-white/5 rounded-lg px-3 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-[#F5C024]/50 transition-colors"
                      />
                    </div>

                    {/* Account Number */}
                    <div className="space-y-1">
                      <label className="text-[8.5px] uppercase font-black tracking-widest text-zinc-400 pl-1">
                        Account Number
                      </label>
                      <input
                        type="text"
                        required
                        value={newBankAccountNumber}
                        onChange={(e) => setNewBankAccountNumber(e.target.value)}
                        placeholder="Enter account number"
                        className="w-full h-10 bg-black/50 border border-white/5 rounded-lg px-3 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-[#F5C024]/50 transition-colors font-mono"
                      />
                    </div>

                    {/* Confirm Account Number */}
                    <div className="space-y-1">
                      <label className="text-[8.5px] uppercase font-black tracking-widest text-zinc-400 pl-1">
                        Confirm Account Number
                      </label>
                      <input
                        type="text"
                        required
                        value={newBankConfirmAccountNumber}
                        onChange={(e) => setNewBankConfirmAccountNumber(e.target.value)}
                        placeholder="Re-enter account number"
                        className="w-full h-10 bg-black/50 border border-white/5 rounded-lg px-3 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-[#F5C024]/50 transition-colors font-mono"
                      />
                    </div>

                    {/* IFSC Code */}
                    <div className="space-y-1">
                      <label className="text-[8.5px] uppercase font-black tracking-widest text-zinc-400 pl-1">
                        IFSC Code
                      </label>
                      <input
                        type="text"
                        required
                        value={newBankIfscCode}
                        onChange={(e) => setNewBankIfscCode(e.target.value)}
                        placeholder="e.g. HDFC0001234"
                        className="w-full h-10 bg-black/50 border border-white/5 rounded-lg px-3 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-[#F5C024]/50 transition-colors font-mono uppercase"
                      />
                    </div>

                    {/* Error message */}
                    {bankValidationError && (
                      <div className="p-2 bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] rounded-lg font-medium text-left">
                        {bankValidationError}
                      </div>
                    )}

                    {/* Buttons: Submit & Delete option if editing */}
                    <div className="flex gap-2 pt-2">
                      {editingAccountId && (
                        <button
                          type="button"
                          onClick={(e) => {
                            handleDeleteBankAccount(editingAccountId, e);
                            setIsBankModalOpen(false);
                          }}
                          className="px-3 h-10 rounded-lg font-black text-[10px] uppercase tracking-wider text-red-400 bg-red-500/10 border border-red-500/25 hover:bg-red-500/20 hover:text-red-300 transition-colors cursor-pointer"
                        >
                          Delete
                        </button>
                      )}
                      <button
                        type="submit"
                        className="flex-1 h-10 rounded-lg font-black text-[10px] uppercase tracking-widest text-black bg-[#F5C024] hover:bg-[#D4A313] transition-colors cursor-pointer text-center flex items-center justify-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{editingAccountId ? 'Save Changes' : 'Link & Select'}</span>
                      </button>
                    </div>
                  </form>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

    </div>
    </>
  );
}
