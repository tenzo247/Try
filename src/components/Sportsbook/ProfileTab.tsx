import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, MessageSquare, Send, Check, Copy } from 'lucide-react';
import { playClick, playWin } from '../../utils/audio';

interface ProfileTabProps {
  username: string;
  vipLevel: string;
  onUpdateUsername: (newName: string) => void;
  onApplyPromo: (amount: number, promo: string) => void;
}

interface ChatMessage {
  id: string;
  sender: 'concierge' | 'user';
  text: string;
  time: string;
}

export default function ProfileTab({
  username,
  vipLevel,
  onUpdateUsername,
  onApplyPromo
}: ProfileTabProps) {
  // Username editing state
  const [nickInput, setNickInput] = useState(username);
  const [isSaved, setIsSaved] = useState(false);

  // Promo code states
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState('');

  // VIP Concierge Chat states
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', sender: 'concierge', text: `Welcome to the VIP Concierge Desk, ${username}. I am Dev, your dedicated casino host. How can I assist you today?`, time: 'Just now' }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSaveNickname = () => {
    playClick();
    if (!nickInput.trim()) return;
    onUpdateUsername(nickInput);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handlePromoSubmit = () => {
    playClick();
    setPromoError('');
    const code = promoCode.trim().toUpperCase();

    if (code === 'WELCOME100') {
      onApplyPromo(1000, 'WELCOME100');
      playWin();
      setPromoApplied(true);
      setPromoCode('');
    } else if (code === 'ADANI500') {
      onApplyPromo(5000, 'ADANI500');
      playWin();
      setPromoApplied(true);
      setPromoCode('');
    } else {
      setPromoError('Invalid coupon or promotion code!');
    }
  };

  const handleSendMessage = () => {
    if (!chatInput.trim()) return;
    playClick();

    const newMsg: ChatMessage = {
      id: String(Date.now()),
      sender: 'user',
      text: chatInput,
      time: 'Just now'
    };

    setMessages(prev => [...prev, newMsg]);
    setChatInput('');
    setIsTyping(true);

    // Auto responder after 1 second
    setTimeout(() => {
      setIsTyping(false);
      let replyText = "Your inquiry has been logged securely in our VIP registry. Our financial desk is reviewing your account parameters immediately. Is there anything else I can coordinate for you?";
      
      const textLower = newMsg.text.toLowerCase();
      if (textLower.includes('bonus') || textLower.includes('free')) {
        replyText = "We appreciate your interest! You can enter promotional coupons like 'WELCOME100' or check out the Rewards Tab to claim ₹250 directly right now! Let me know if that helps.";
      } else if (textLower.includes('withdraw') || textLower.includes('money') || textLower.includes('payout')) {
        replyText = "Rest assured! All VIP withdrawals are cleared using lightning bank-grade settlement lanes, generally completing in <90 seconds. Your pending cashout requests are being prioritized.";
      } else if (textLower.includes('cricket') || textLower.includes('football')) {
        replyText = "Superb! We support live match bets across multiple sports. Multi-bet slips automatically receive an aggregated 3% booster as part of your Platinum perk. Best of luck with your stakes!";
      }

      setMessages(prev => [...prev, {
        id: String(Date.now() + 1),
        sender: 'concierge',
        text: replyText,
        time: 'Just now'
      }]);
      playWin();
    }, 1200);
  };

  return (
    <div className="flex-1 flex flex-col overflow-y-auto no-scrollbar pb-32 px-4 select-none">
      
      {/* 1. PROFILE DETAILS MANAGEMENT CARD */}
      <div className="bg-white border border-neutral-100 rounded-[22px] p-4.5 mt-3 shadow-[0_4px_24px_rgba(0,0,0,0.01)] text-left">
        <span className="text-[9px] font-black uppercase text-neutral-400 tracking-wider">VIP Personal parameters</span>
        
        <div className="flex items-center gap-4 mt-3">
          {/* Avatar Ring */}
          <div className="relative">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#6C4CF7] to-[#FF5C8A] p-[2.5px] shadow-md">
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-xl font-black text-[#6C4CF7]">
                {username ? username.substring(0, 1).toUpperCase() : 'A'}
              </div>
            </div>
            <div className="absolute bottom-0 right-0 w-4.5 h-4.5 rounded-full bg-[#FFC857] text-white flex items-center justify-center text-[10px] shadow border border-white">
              👑
            </div>
          </div>

          <div className="flex-1 space-y-1.5">
            <h3 className="text-sm font-black text-neutral-800 leading-none">{username}</h3>
            <span className="text-[10px] font-extrabold text-neutral-400 uppercase tracking-widest block">{vipLevel} VIP CLUB MEMBER</span>
          </div>
        </div>

        {/* Change Nickname field */}
        <div className="mt-4 space-y-1.5">
          <span className="text-[9px] font-black uppercase text-neutral-400 tracking-wider">Update Nickname</span>
          <div className="flex gap-2">
            <input
              type="text"
              value={nickInput}
              onChange={(e) => setNickInput(e.target.value)}
              className="flex-1 h-9 border border-neutral-100 bg-[#FAFAFA] px-3 text-xs font-black text-neutral-900 rounded-xl focus:border-[#6C4CF7] focus:bg-white outline-none"
            />
            <button
              onClick={handleSaveNickname}
              className="h-9 px-4 bg-neutral-900 text-white text-[10px] font-black uppercase rounded-xl flex items-center justify-center gap-1 hover:brightness-105 active:scale-95 transition-transform cursor-pointer"
            >
              {isSaved ? <Check className="w-3.5 h-3.5 text-[#28C840]" /> : 'Save'}
            </button>
          </div>
        </div>
      </div>

      {/* 2. PROMO CODE COUPONS BLOCK */}
      <div className="bg-white border border-neutral-100 rounded-[22px] p-4.5 mt-3.5 shadow-[0_4px_24px_rgba(0,0,0,0.01)] text-left">
        <span className="text-[9px] font-black uppercase text-neutral-400 tracking-wider">VIP Promo Coupons</span>
        
        <div className="mt-2.5 space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
              placeholder="e.g. WELCOME100"
              className="flex-1 h-9 border border-neutral-100 bg-[#FAFAFA] px-3 text-xs font-black text-neutral-900 font-mono rounded-xl focus:border-[#6C4CF7] focus:bg-white outline-none"
            />
            <button
              onClick={handlePromoSubmit}
              className="h-9 px-4 bg-[#6C4CF7] text-white text-[10px] font-black uppercase rounded-xl hover:brightness-105 active:scale-95 transition-transform cursor-pointer"
            >
              Apply
            </button>
          </div>

          {promoError && (
            <p className="text-[10px] font-bold text-[#FF5C8A] px-1">{promoError}</p>
          )}

          {promoApplied && (
            <p className="text-[10px] font-bold text-[#28C840] px-1">Success! Promotional balance credited instantly.</p>
          )}

          {/* Quick info list of secret codes for testing */}
          <div className="p-2.5 bg-[#FAFAFA] border border-dashed border-neutral-200 rounded-xl space-y-1.5">
            <span className="text-[8px] font-black text-neutral-400 uppercase tracking-widest block">Available secret coupons:</span>
            <div className="flex justify-between items-center text-[10px] font-bold text-neutral-600">
              <span className="font-mono bg-neutral-200 px-1.5 py-0.5 rounded text-neutral-700">WELCOME100</span>
              <span>Claim +₹1,000.00 Free balance</span>
            </div>
            <div className="flex justify-between items-center text-[10px] font-bold text-neutral-600">
              <span className="font-mono bg-neutral-200 px-1.5 py-0.5 rounded text-neutral-700">ADANI500</span>
              <span>Claim +₹5,000.00 Free balance</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. INTERACTIVE VIP CONCIERGE CHAT DESK */}
      <div className="bg-white border border-neutral-100 rounded-[22px] shadow-[0_4px_24px_rgba(0,0,0,0.01)] p-4.5 mt-3.5 flex flex-col h-[280px] text-left">
        <div className="flex items-center gap-1.5 pb-2.5 border-b border-neutral-50 flex-shrink-0">
          <MessageSquare className="w-4 h-4 text-[#6C4CF7]" />
          <span className="text-xs font-black text-neutral-800 uppercase tracking-wider">VIP Concierge Live Desk</span>
          <span className="w-2 h-2 rounded-full bg-[#28C840] animate-pulse ml-auto" />
        </div>

        {/* Chat Feed Messages Area */}
        <div 
          ref={chatScrollRef}
          className="flex-1 overflow-y-auto no-scrollbar py-3 space-y-2.5"
        >
          {messages.map(msg => {
            const isMe = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col max-w-[80%] ${isMe ? 'ml-auto items-end' : 'mr-auto items-start'}`}
              >
                <div className={`p-3 rounded-[18px] text-[11px] font-bold leading-relaxed ${
                  isMe 
                    ? 'bg-[#6C4CF7] text-white rounded-tr-none' 
                    : 'bg-[#FAFAFA] border border-neutral-100 text-neutral-700 rounded-tl-none'
                }`}>
                  {msg.text}
                </div>
                <span className="text-[8px] text-neutral-400 font-semibold mt-1 uppercase font-mono px-1">{msg.time}</span>
              </div>
            );
          })}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex flex-col mr-auto items-start max-w-[80%]">
              <div className="p-3 rounded-[18px] bg-neutral-50 border border-neutral-100 text-[11px] text-neutral-400 rounded-tl-none flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 animate-bounce [animation-delay:0.2s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          )}
        </div>

        {/* Send Input Area */}
        <div className="relative flex items-center mt-1 pt-2 border-t border-neutral-50 flex-shrink-0">
          <input
            type="text"
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Type your VIP query here..."
            className="w-full h-10 border border-neutral-100 bg-[#FAFAFA] pl-3 pr-12 text-xs font-black text-neutral-800 rounded-xl focus:border-[#6C4CF7] focus:bg-white outline-none"
          />
          <button
            onClick={handleSendMessage}
            className="absolute right-1.5 w-7.5 h-7.5 rounded-lg bg-[#6C4CF7] text-white flex items-center justify-center hover:brightness-105 active:scale-95 cursor-pointer transition-transform"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

    </div>
  );
}
