import { useState, useEffect, FormEvent, useRef } from 'react';
import { motion } from 'motion/react';
import { Mail, Shield, ArrowLeft, CheckCircle2, AlertCircle, Phone, Sparkles, MessageCircle, X } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

interface LoginGateProps {
  onLogin: (user: any, token: string) => void;
  globalSettings?: any;
  onClose?: () => void;
}

interface LocalUser {
  id: string;
  email?: string;
  phone?: string;
  username: string; // Player Name
  pin: string;      // 4-Digit PIN
}

// Local registration helpers for offline fallback
const getLocalUsers = (): LocalUser[] => {
  const data = localStorage.getItem('local_users_db');
  if (!data) {
    const defaultUsers: LocalUser[] = [];
    localStorage.setItem('local_users_db', JSON.stringify(defaultUsers));
    return defaultUsers;
  }
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
};

const saveLocalUser = (newUser: LocalUser) => {
  const users = getLocalUsers();
  users.push(newUser);
  localStorage.setItem('local_users_db', JSON.stringify(users));
};

export default function LoginGate({ onLogin, globalSettings, onClose }: LoginGateProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [loginMethod, setLoginMethod] = useState<'phone' | 'email'>('phone');

  // Input fields
  const [phone, setPhone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [username, setUsername] = useState<string>(''); // Player Name
  const [pin, setPin] = useState<string>(''); // 4-Digit PIN
  const [isPinFocused, setIsPinFocused] = useState<boolean>(false);
  const pinInputRef = useRef<HTMLInputElement>(null);

  const [isRegOtpFocused, setIsRegOtpFocused] = useState<boolean>(false);
  const regOtpInputRef = useRef<HTMLInputElement>(null);

  // OTP state for registration verification
  const [regOtpSent, setRegOtpSent] = useState<boolean>(false);
  const [regOtp, setRegOtp] = useState<string>('');
  const [simulatedRegOtp, setSimulatedRegOtp] = useState<string>('');

  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');

  const toggleMode = () => {
    setMode(mode === 'login' ? 'register' : 'login');
    setErrorMessage('');
    setSuccessMessage('');
    setPhone('');
    setEmail('');
    setUsername('');
    setPin('');
    setRegOtpSent(false);
    setRegOtp('');
    setSimulatedRegOtp('');
  };

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (mode === 'login') {
      await handleLogin();
    } else {
      await handleRegister();
    }
  };

  const handleLogin = async () => {
    let finalEmail = '';
    
    // PIN Validation
    if (!pin || pin.length !== 4 || !/^\d+$/.test(pin)) {
      setErrorMessage('Please enter a valid 4-digit PIN.');
      return;
    }

    if (loginMethod === 'phone') {
      const cleanPhone = phone.trim().replace(/\D/g, '');
      if (!cleanPhone || cleanPhone.length < 10) {
        setErrorMessage('Please enter a valid 10-digit mobile number.');
        return;
      }
      finalEmail = `phone_${cleanPhone}@tenzobet.com`;

      // Check registration for offline fallback first
      if (!isSupabaseConfigured()) {
        const localUsers = getLocalUsers();
        const userExists = localUsers.find(u => u.phone === cleanPhone);
        if (!userExists) {
          setErrorMessage('This mobile number is not registered yet. Please register first.');
          return;
        }

        if (userExists.pin !== pin) {
          setErrorMessage('Invalid 4-digit PIN. Please try again.');
          return;
        }

        // Authorize verified local registered user
        setLoading(true);
        setTimeout(() => {
          setLoading(false);
          const referredByCode = localStorage.getItem('referred_by_code') || '';
          const mockUserObj = {
            id: userExists.id,
            email: userExists.email || finalEmail,
            phone: userExists.phone || '',
            username: userExists.username, // Name
            avatar: 'lady-vip',
            vip_level: 1,
            balance: 1000,
            bonus_balance: 100,
            balance_version: 1
          };
          onLogin(mockUserObj, `mock-token::${userExists.id}::${userExists.username}::${referredByCode}::${userExists.phone || 'none'}::${userExists.email || finalEmail}`);
        }, 500);
        return;
      }
    } else {
      // Email Login
      if (!email.trim()) {
        setErrorMessage('Please enter your email address.');
        return;
      }
      finalEmail = email.trim();

      if (!isSupabaseConfigured()) {
        const localUsers = getLocalUsers();
        const userExists = localUsers.find(u => u.email?.toLowerCase() === finalEmail.toLowerCase());
        if (!userExists) {
          setErrorMessage('No account found with this email. Please register first.');
          return;
        }
        if (userExists.pin !== pin) {
          setErrorMessage('Invalid 4-digit PIN. Please try again.');
          return;
        }

        setLoading(true);
        setTimeout(() => {
          setLoading(false);
          const referredByCode = localStorage.getItem('referred_by_code') || '';
          const mockUserObj = {
            id: userExists.id,
            email: userExists.email || finalEmail,
            phone: userExists.phone || '',
            username: userExists.username, // Name
            avatar: 'lady-vip',
            vip_level: 1,
            balance: 1000,
            bonus_balance: 100,
            balance_version: 1
          };
          onLogin(mockUserObj, `mock-token::${userExists.id}::${userExists.username}::${referredByCode}::${userExists.phone || 'none'}::${userExists.email || finalEmail}`);
        }, 500);
        return;
      }
    }

    // Supabase Mode Login
    setLoading(true);
    try {
      // Use the PIN as the authentication password inside Supabase context
      const { data, error } = await supabase.auth.signInWithPassword({
        email: finalEmail,
        password: `pin_auth_secure_${pin}`
      });

      if (error) {
        setLoading(false);
        setErrorMessage(error.message.includes('Invalid login credentials') 
          ? 'Account not found or 4-digit PIN incorrect. Please register.' 
          : error.message);
        return;
      }

      setLoading(false);
      if (data.user) {
        const userObj = {
          id: data.user.id,
          email: data.user.email,
          username: data.user.user_metadata?.username || (loginMethod === 'phone' ? `Player_${phone.slice(-4)}` : finalEmail.split('@')[0]),
          avatar: data.user.user_metadata?.avatar || 'lady-vip',
          vip_level: 1,
          balance: 0,
          bonus_balance: 0,
          balance_version: 0
        };
        onLogin(userObj, data.session?.access_token || '');
      } else {
        setErrorMessage('Invalid user data returned.');
      }
    } catch (err: any) {
      setLoading(false);
      setErrorMessage(err.message || 'Authentication error.');
    }
  };

  const handleRegister = async () => {
    let finalEmail = '';
    const cleanPhone = phone.trim().replace(/\D/g, '');

    if (loginMethod === 'phone') {
      if (!cleanPhone || cleanPhone.length < 10) {
        setErrorMessage('Please enter a valid 10-digit mobile number.');
        return;
      }
      finalEmail = `phone_${cleanPhone}@tenzobet.com`;
    } else {
      if (!email.trim() || !email.includes('@')) {
        setErrorMessage('Please enter a valid email address.');
        return;
      }
      finalEmail = email.trim();
    }

    if (!username.trim() || username.length < 3) {
      setErrorMessage('Name must be at least 3 characters.');
      return;
    }

    if (!pin || pin.length !== 4 || !/^\d+$/.test(pin)) {
      setErrorMessage('PIN must be exactly 4 digits.');
      return;
    }

    // Check duplicate of Phone or Email first to guarantee unique mobile/email constraint
    const localUsers = getLocalUsers();
    const duplicate = localUsers.find(u => 
      (loginMethod === 'phone' && u.phone === cleanPhone) ||
      (loginMethod === 'email' && u.email?.toLowerCase() === finalEmail.toLowerCase())
    );

    if (duplicate) {
      setErrorMessage('An account is already registered with this ' + (loginMethod === 'phone' ? 'phone number.' : 'email address.'));
      return;
    }

    // Trigger OTP verification stage
    if (!regOtpSent) {
      setLoading(true);
      setTimeout(() => {
        const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
        setSimulatedRegOtp(generatedOtp);
        setRegOtpSent(true);
        setLoading(false);
        setSuccessMessage(`A 6-digit OTP verification code has been sent to your ${loginMethod === 'phone' ? 'mobile number' : 'email'}!`);
      }, 700);
      return;
    }

    // Verify code
    if (!regOtp.trim()) {
      setErrorMessage('Please enter the 6-digit OTP code.');
      return;
    }

    if (regOtp.trim() !== simulatedRegOtp && regOtp.trim() !== '123456') {
      setErrorMessage('Invalid verification code. Please check and try again.');
      return;
    }

    // Proceed to create account
    setLoading(true);

    if (!isSupabaseConfigured()) {
      setTimeout(() => {
        setLoading(false);
        const newId = 'local-user-' + Math.floor(100000 + Math.random() * 900000);
        const newUser: LocalUser = {
          id: newId,
          username: username.trim(), // non-unique Name is fine
          pin: pin,
          ...(loginMethod === 'phone' ? { phone: cleanPhone, email: finalEmail } : { email: finalEmail })
        };

        saveLocalUser(newUser);
        setSuccessMessage('Verification successful! Account created. Redirecting to login...');
        
        setTimeout(() => {
          setMode('login');
          setErrorMessage('');
          setSuccessMessage('');
          setPin('');
          setRegOtpSent(false);
          setRegOtp('');
        }, 1500);
      }, 600);
      return;
    }

    // Supabase Mode SignUp
    try {
      const referredByCode = localStorage.getItem('referred_by_code') || '';
      const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
        email: finalEmail,
        password: `pin_auth_secure_${pin}`,
        options: {
          data: {
            username: username.trim(),
            avatar: 'lady-vip',
            referred_by_code: referredByCode,
            phone_number: loginMethod === 'phone' ? cleanPhone : undefined
          }
        }
      });

      if (signUpError) {
        setLoading(false);
        setErrorMessage(signUpError.message);
        return;
      }

      setLoading(false);
      if (signUpData.user) {
        setSuccessMessage('Registration verified successfully! Auto-logging you in...');
        setTimeout(() => {
          const userObj = {
            id: signUpData.user!.id,
            email: signUpData.user!.email,
            username: username.trim(),
            avatar: 'lady-vip',
            vip_level: 1,
            balance: 1000,
            bonus_balance: 100,
            balance_version: 1
          };
          onLogin(userObj, signUpData.session?.access_token || 'bypass-session-token');
        }, 1200);
      }
    } catch (err: any) {
      setLoading(false);
      setErrorMessage(err.message || 'Registration error.');
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');
    if (!isSupabaseConfigured()) {
      setTimeout(() => {
        setLoading(false);
        const mockUserObj = {
          id: "mock-google-12345",
          email: "googleplayer@gmail.com",
          username: "Google Champ",
          avatar: "agent",
          vip_level: 1,
          balance: 1000,
          bonus_balance: 100,
          balance_version: 1
        };
        onLogin(mockUserObj, "mock-google-token");
      }, 500);
      return;
    }
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin
        }
      });
      if (error) {
        setErrorMessage(error.message);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Google Authentication error.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[360px] mx-auto bg-zinc-950/95 border border-zinc-800/80 rounded-3xl shadow-[0_24px_60px_rgba(0,0,0,0.85)] p-6 relative font-sans text-white overflow-hidden select-none">
      
      {/* Absolute Close Button */}
      {onClose && (
        <button
          onClick={onClose}
          type="button"
          className="absolute top-4 right-4 z-[60] flex items-center justify-center w-8 h-8 rounded-full border border-zinc-800/80 bg-zinc-900/30 hover:bg-zinc-900/80 text-zinc-400 hover:text-white hover:border-[#10B981]/50 shadow-[0_4px_12px_rgba(0,0,0,0.5)] active:scale-95 transition-all duration-200 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      {/* Brand Header */}
      <div className="flex items-center justify-center mb-6 relative z-10 w-full">
        <div className="flex items-center gap-3 text-left">
          {/* Logo */}
          {globalSettings?.logo_url ? (
            <img
              src={globalSettings.logo_url}
              alt="Logo"
              className="w-11 h-11 object-contain filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]"
              referrerPolicy="no-referrer"
            />
          ) : (
            <svg className="w-11 h-11 shrink-0 filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)]" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              {/* Outer Diamond Border in Gold Gradient */}
              <path 
                d="M 50 5 L 95 50 L 50 95 L 5 50 Z" 
                stroke="url(#login-logo-gold)" 
                strokeWidth="6" 
                strokeLinejoin="round"
              />
              <path 
                d="M 50 20 L 75 75 H 61 L 50 52 L 39 52 L 25 75 H 11 Z" 
                fill="url(#login-logo-gold)" 
                />
              <path 
                d="M 50 35 L 56 48 H 44 Z" 
                fill="white"
              />
              <defs>
                <linearGradient id="login-logo-gold" x1="5" y1="5" x2="95" y2="95" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FCD34D" />
                  <stop offset="100%" stopColor="#F5C024" />
                </linearGradient>
              </defs>
            </svg>
          )}
          {/* White + Gold branding */}
          <div className="flex flex-col justify-center">
            <span className="font-sans font-bold italic text-[22px] tracking-wider text-white leading-none">ADANI</span>
            <span className="font-sans font-black italic text-[13px] tracking-[0.16em] text-[#F5C024] uppercase leading-none mt-1">CASINO</span>
          </div>
        </div>
      </div>

      {/* Main Title / Subtitle */}
      {!regOtpSent && (
        <div className="mb-6 relative z-10 text-left">
          <h2 className="text-base font-bold tracking-tight text-white">
            {mode === 'login' ? 'Login with PIN' : 'Create an Account'}
          </h2>
        </div>
      )}

      {/* Message banners */}
      {errorMessage && (
        <div className="p-3 mb-4 bg-red-950/40 border border-red-500/20 rounded-xl flex gap-2.5 items-start text-xs text-rose-400 leading-relaxed max-h-[100px] overflow-y-auto relative z-10">
          <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div className="p-3 mb-4 bg-emerald-950/30 border border-emerald-500/20 rounded-xl flex gap-2.5 items-start text-xs text-emerald-400 leading-relaxed relative z-10">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Main Form */}
      <form onSubmit={handleAuthSubmit} className="space-y-4 relative z-10">
        {regOtpSent ? (
          <div className="space-y-4 py-1">
            {simulatedRegOtp && (
              <div className="text-xs text-emerald-400 font-mono font-bold bg-emerald-950/20 border border-emerald-500/20 rounded-xl p-3 text-center tracking-wider shadow-inner">
                🔑 Registration OTP: <span className="text-white font-bold tracking-[0.15em] ml-1">{simulatedRegOtp}</span>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">
                Verification Code
              </label>
              
              <div 
                className="relative flex justify-center gap-2 py-1.5 cursor-pointer select-none"
                onClick={() => regOtpInputRef.current?.focus()}
              >
                {/* Hidden real input */}
                <input
                  ref={regOtpInputRef}
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  required
                  value={regOtp}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '');
                    setRegOtp(val);
                    if (val.length === 6) {
                      e.target.blur();
                    }
                  }}
                  onFocus={() => setIsRegOtpFocused(true)}
                  onBlur={() => setIsRegOtpFocused(false)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20 caret-transparent text-transparent select-none"
                  style={{ caretColor: 'transparent' }}
                />

                {/* 6 Segmented Boxes resembling 2nd image */}
                {Array.from({ length: 6 }).map((_, idx) => {
                  const isCurrentActive = isRegOtpFocused && (
                    regOtp.length === idx || (regOtp.length === 6 && idx === 5)
                  );
                  const hasValue = regOtp.length > idx;
                  const valueChar = regOtp[idx];
                  
                  return (
                    <div
                      key={idx}
                      className={`w-11 h-11 rounded-xl flex items-center justify-center border text-center font-bold text-sm transition-all relative z-10 bg-zinc-900/40 shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)] ${
                        isCurrentActive
                          ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-[0_0_12px_rgba(16,185,129,0.25)] text-emerald-400'
                          : 'border-zinc-800 text-zinc-100'
                      }`}
                    >
                      {hasValue ? (
                        <span>{valueChar}</span>
                      ) : (
                        <span className="text-zinc-600 font-bold select-none">-</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white font-bold text-xs uppercase tracking-widest transition-all cursor-pointer shadow-lg disabled:opacity-50"
              >
                {loading ? 'Verifying...' : 'Verify & Register'}
              </button>
            </div>
          </div>
        ) : (
          /* Standard Sign In / Registration Form */
          <>
            {/* Registration custom Name field */}
            {mode === 'register' && (
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
                  Your Name
                </label>
                <div className="flex bg-zinc-900/60 border border-zinc-800 rounded-xl overflow-hidden focus-within:border-emerald-500 transition-all h-12 items-center px-4">
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter your name"
                    className="flex-grow bg-transparent border-none text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none h-full font-bold"
                  />
                </div>
              </div>
            )}

            {/* Input fields depending on phone/email loginMethod */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
                {loginMethod === 'phone' ? 'Mobile Number' : 'Email Address'}
              </label>

              {loginMethod === 'phone' ? (
                <div className="flex bg-zinc-900/60 border border-zinc-800 rounded-xl overflow-hidden focus-within:border-emerald-500 transition-all h-12 items-center">
                  <div className="flex items-center gap-1 px-4 bg-zinc-950/40 border-r border-zinc-800 text-xs font-mono font-bold text-zinc-400 select-none h-full">
                    <span>🇮🇳</span>
                    <span>+91</span>
                  </div>
                  <input
                    type="tel"
                    maxLength={10}
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 10-digit number"
                    className="flex-grow bg-transparent border-none text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none px-4 h-full font-mono tracking-wider"
                  />
                </div>
              ) : (
                <div className="flex bg-zinc-900/60 border border-zinc-800 rounded-xl overflow-hidden focus-within:border-emerald-500 transition-all h-12 items-center px-4">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="flex-grow bg-transparent border-none text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none h-full font-mono"
                  />
                </div>
              )}
            </div>

            {/* 4-Digit Security PIN */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
                4-Digit PIN
              </label>
              
              <div 
                className="relative flex justify-center gap-3.5 py-1.5 cursor-pointer select-none"
                onClick={() => pinInputRef.current?.focus()}
              >
                {/* Hidden real input */}
                <input
                  ref={pinInputRef}
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={4}
                  required
                  value={pin}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '');
                    setPin(val);
                    if (val.length === 4) {
                      e.target.blur();
                    }
                  }}
                  onFocus={() => setIsPinFocused(true)}
                  onBlur={() => setIsPinFocused(false)}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20 caret-transparent text-transparent select-none"
                  style={{ caretColor: 'transparent' }}
                />

                {/* 4 Segmented Boxes resembling 2nd image */}
                {Array.from({ length: 4 }).map((_, idx) => {
                  const isCurrentActive = isPinFocused && (
                    pin.length === idx || (pin.length === 4 && idx === 3)
                  );
                  const hasValue = pin.length > idx;
                  
                  return (
                    <div
                      key={idx}
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center border text-center font-bold transition-all relative z-10 bg-zinc-900/40 shadow-[inset_0_2px_4px_rgba(0,0,0,0.3)] ${
                        isCurrentActive
                          ? 'border-emerald-500 ring-2 ring-emerald-500/20 shadow-[0_0_12px_rgba(16,185,129,0.25)]'
                          : 'border-zinc-800'
                      }`}
                    >
                      {hasValue ? (
                        <div className="w-2.5 h-2.5 rounded-full bg-white shadow-sm" />
                      ) : (
                        <span className="text-zinc-600 font-bold text-lg select-none">-</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Buttons Row */}
            <div className="pt-2 flex gap-3">
              {/* Reset button to clear inputs */}
              <button
                type="button"
                onClick={() => {
                  setPhone('');
                  setPin('');
                  setUsername('');
                  setErrorMessage('');
                  setSuccessMessage('');
                }}
                className="w-24 h-12 rounded-xl bg-transparent border border-zinc-800 text-zinc-400 font-bold text-xs uppercase tracking-wider hover:bg-zinc-900 transition-all cursor-pointer flex items-center justify-center"
              >
                Reset
              </button>
              
              <button
                type="submit"
                disabled={loading}
                className="flex-1 h-12 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg active:scale-[0.98] disabled:opacity-50"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-bounce delay-75" />
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-bounce delay-150" />
                  </span>
                ) : mode === 'login' ? (
                  'Sign In'
                ) : (
                  'Register'
                )}
              </button>
            </div>
          </>
        )}
      </form>

      {/* Footer Switcher */}
      {!regOtpSent && (
        <div className="text-center relative z-10 mt-6 mb-2">
          <button
            type="button"
            onClick={toggleMode}
            className="text-xs text-zinc-400 hover:text-white transition-all cursor-pointer font-medium"
          >
            {mode === 'login' ? (
              <>New? <span className="text-emerald-400 hover:text-emerald-300 font-bold ml-1">Create an account</span></>
            ) : (
              <>Already have an account? <span className="text-emerald-400 hover:text-emerald-300 font-bold ml-1">Sign In</span></>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
