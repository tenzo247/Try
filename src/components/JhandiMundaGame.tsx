import { useState, useEffect, useRef, useMemo, memo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Game, UserProfile, Transaction } from '../types';
import jhandiRollerImg from '../assets/images/jhandi_roller.jpg';
import { 
  Menu, X, HelpCircle, Activity, Bell, Info, ArrowLeft, RotateCw, Trash2, ChevronLeft, ChevronRight, Home, Play, Briefcase, RefreshCw, User, Trophy, XCircle
} from 'lucide-react';
import { playClick, playHover, playWin } from '../utils/audio';

// Authentic Jhandi Munda Symbol Types
export type JhandiSymbol = 'SIRIYA' | 'JHANDI' | 'LALPAN' | 'ETA' | 'KALAPAN' | 'MUNDA';

interface JhandiMundaProps {
  game: Game;
  user: UserProfile;
  onUpdateUser: (updatedUser: UserProfile) => void;
  onClose: () => void;
  onAddTransaction: (tx: Transaction) => void;
}

// 1. High-Fidelity Authentic SVGs matching the reference image exactly

export function SiriyaSymbol({ lightBg }: { lightBg?: boolean }) {
  return (
    <svg className="w-full h-full p-1" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        {/* Soft elegant ambient shadow for depth under the targets */}
        <filter id="siriyaAmbientShadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="5.5" stdDeviation="4.5" floodColor="#000000" floodOpacity="0.32" />
        </filter>

        {/* 3D Embossed Bevel effect tailored for satin/machined black ceramic */}
        <filter id="siriyaPremiumBevel" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.5" result="blur" />
          <feSpecularLighting in="blur" surfaceScale="4" specularConstant="1.5" specularExponent="16" lightingColor="#ffffff" result="spec">
            <fePointLight x="-25" y="-25" z="35" />
          </feSpecularLighting>
          <feComposite in="spec" in2="SourceAlpha" operator="in" result="specOut" />
          <feComposite in="SourceGraphic" in2="specOut" operator="arithmetic" k2="1" k3="0.3" result="lit" />
        </filter>

        {/* Translucent premium glossy gradient overlay */}
        <linearGradient id="siriyaGlossyHighlight" x1="0%" y1="0%" x2="30%" y2="70%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.25" />
          <stop offset="40%" stopColor="#FFFFFF" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        {/* Individual target disc model */}
        <g id="siriyaTargetDisc">
          {/* Base matte black disc */}
          <circle cx="0" cy="0" r="17" fill="#111111" />
          {/* Outer white groove */}
          <circle cx="0" cy="0" r="13.5" fill="#FFFFFF" />
          {/* Middle matte black ring */}
          <circle cx="0" cy="0" r="11" fill="#111111" />
          {/* Inner white groove */}
          <circle cx="0" cy="0" r="8" fill="#FFFFFF" />
          {/* Inner matte black ring */}
          <circle cx="0" cy="0" r="5.5" fill="#111111" />
          {/* Center white groove */}
          <circle cx="0" cy="0" r="3" fill="#FFFFFF" />
          {/* Center matte black dot */}
          <circle cx="0" cy="0" r="1.5" fill="#111111" />
        </g>
      </defs>

      {/* Triple Target Discs group with ambient shadow */}
      <g filter="url(#siriyaAmbientShadow)">
        <g filter="url(#siriyaPremiumBevel)">
          {/* One on Top Center */}
          <use href="#siriyaTargetDisc" x="50" y="34" />
          {/* Two Below: Bottom Left */}
          <use href="#siriyaTargetDisc" x="33" y="63" />
          {/* Two Below: Bottom Right */}
          <use href="#siriyaTargetDisc" x="67" y="63" />
        </g>

        {/* Soft glossy overlay across the whole group */}
        <circle cx="50" cy="34" r="17" fill="url(#siriyaGlossyHighlight)" pointerEvents="none" />
        <circle cx="33" cy="63" r="17" fill="url(#siriyaGlossyHighlight)" pointerEvents="none" />
        <circle cx="67" cy="63" r="17" fill="url(#siriyaGlossyHighlight)" pointerEvents="none" />
      </g>
    </svg>
  );
}

export function JhandiSymbolComponent({ lightBg }: { lightBg?: boolean }) {
  // Always use premium matte black for poles and outlines
  const strokeColor = "#111111";

  return (
    <svg className="w-full h-full p-1" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        {/* Soft elegant ambient shadow under the entire crossed flags symbol */}
        <filter id="jhandiAmbientShadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="5.5" stdDeviation="4.5" floodColor="#000000" floodOpacity="0.32" />
        </filter>

        {/* 3D Embossed Bevel effect for the flags (gives fabric volume) */}
        <filter id="jhandiPremiumBevel" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.5" result="blur" />
          <feSpecularLighting in="blur" surfaceScale="4" specularConstant="1.5" specularExponent="16" lightingColor="#ffffff" result="spec">
            <fePointLight x="-25" y="-25" z="35" />
          </feSpecularLighting>
          <feComposite in="spec" in2="SourceAlpha" operator="in" result="specOut" />
          <feComposite in="SourceGraphic" in2="specOut" operator="arithmetic" k2="1" k3="0.35" result="lit" />
        </filter>

        {/* Tactile 3D Bevel specifically for the matte black poles */}
        <filter id="polePremiumBevel" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1" result="blur" />
          <feSpecularLighting in="blur" surfaceScale="2.5" specularConstant="1.3" specularExponent="12" lightingColor="#ffffff" result="spec">
            <fePointLight x="-15" y="-15" z="25" />
          </feSpecularLighting>
          <feComposite in="spec" in2="SourceAlpha" operator="in" result="specOut" />
          <feComposite in="SourceGraphic" in2="specOut" operator="arithmetic" k2="1" k3="0.25" result="lit" />
        </filter>

        {/* Translucent premium glossy gradient overlay for realistic satin waves */}
        <linearGradient id="jhandiGlossyHighlight" x1="0%" y1="0%" x2="30%" y2="70%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.35" />
          <stop offset="40%" stopColor="#FFFFFF" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Main Jhandi Symbol with ambient shadow */}
      <g filter="url(#jhandiAmbientShadow)">
        
        {/* ==================== 1. RED FLAGS LAYER ==================== */}
        <g filter="url(#jhandiPremiumBevel)">
          {/* LEFT FLAG - Deep Ruby Red Fabric (#C8102E) with thin black border */}
          <path
            d="M 43.2,29.5 C 36,25 24,37 18.2,40.5 C 16,52 20,62 27,65 C 34,60 41,49 51,53 Z"
            fill="#C8102E"
            stroke={strokeColor}
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* LEFT FLAG WHITE EMBOSSED SQUARE TILES (Column-by-column following waves) */}
          <g fill="#FFFFFF" stroke={strokeColor} strokeWidth="0.8" strokeLinejoin="round">
            {/* Inner Column (3 squares closest to pole) */}
            <path d="M 39,33.5 L 43,32.5 L 44,36.5 L 40,37.5 Z" />
            <path d="M 42,41 L 46,40 L 47,44 L 43,45 Z" />
            <path d="M 45,48.5 L 49,47.5 L 50,51.5 L 46,52.5 Z" />

            {/* Middle Column (4 squares) */}
            <path d="M 31,33.5 L 35,32.5 L 36,36.5 L 32,37.5 Z" />
            <path d="M 33,41 L 37,40 L 38,44 L 34,45 Z" />
            <path d="M 35,48.5 L 39,47.5 L 40,51.5 L 36,52.5 Z" />
            <path d="M 37,55.5 L 41,54.5 L 42,58.5 L 38,59.5 Z" />

            {/* Outer Column (3 squares closest to left edge) */}
            <path d="M 22,40.5 L 26,39.5 L 27,43.5 L 23,44.5 Z" />
            <path d="M 24.5,48 L 28.5,47 L 29.5,51 L 25.5,52 Z" />
            <path d="M 27,55.5 L 31,54.5 L 32,58.5 L 28,59.5 Z" />
          </g>

          {/* RIGHT FLAG - Deep Ruby Red Fabric (#C8102E) with thin black border */}
          <path
            d="M 56.8,29.5 C 64,25 76,37 81.8,40.5 C 84,52 80,62 73,65 C 66,60 59,49 49,53 Z"
            fill="#C8102E"
            stroke={strokeColor}
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* RIGHT FLAG WHITE EMBOSSED SQUARE TILES (Symmetrically reflected) */}
          <g fill="#FFFFFF" stroke={strokeColor} strokeWidth="0.8" strokeLinejoin="round">
            {/* Inner Column (3 squares closest to pole) */}
            <path d="M 61,33.5 L 57,32.5 L 56,36.5 L 60,37.5 Z" />
            <path d="M 58,41 L 54,40 L 53,44 L 57,45 Z" />
            <path d="M 55,48.5 L 51,47.5 L 50,51.5 L 54,52.5 Z" />

            {/* Middle Column (4 squares) */}
            <path d="M 69,33.5 L 65,32.5 L 64,36.5 L 68,37.5 Z" />
            <path d="M 67,41 L 63,40 L 62,44 L 66,45 Z" />
            <path d="M 65,48.5 L 61,47.5 L 60,51.5 L 64,52.5 Z" />
            <path d="M 63,55.5 L 59,54.5 L 58,58.5 L 62,59.5 Z" />

            {/* Outer Column (3 squares closest to right edge) */}
            <path d="M 78,40.5 L 74,39.5 L 73,43.5 L 77,44.5 Z" />
            <path d="M 75.5,48 L 71.5,47 L 70.5,51 L 74.5,52 Z" />
            <path d="M 73,55.5 L 69,54.5 L 68,58.5 L 72,59.5 Z" />
          </g>
        </g>

        {/* ==================== 2. GLOSSY HIGHLIGHT OVERLAYS ==================== */}
        {/* Left flag glossy satin shine */}
        <path
          d="M 43.2,29.5 C 36,25 24,37 18.2,40.5 C 22,40.5 35,35 43.2,29.5 Z"
          fill="url(#jhandiGlossyHighlight)"
          pointerEvents="none"
        />
        {/* Right flag glossy satin shine */}
        <path
          d="M 56.8,29.5 C 64,25 76,37 81.8,40.5 C 78,40.5 65,35 56.8,29.5 Z"
          fill="url(#jhandiGlossyHighlight)"
          pointerEvents="none"
        />

        {/* ==================== 3. BLACK POLES LAYER ==================== */}
        <g filter="url(#polePremiumBevel)">
          {/* Pole A (top-left to bottom-right) */}
          <line x1="42.5" y1="26.5" x2="59" y2="74.5" stroke="#111111" strokeWidth="4.5" strokeLinecap="round" />
          {/* Pole B (top-right to bottom-left) */}
          <line x1="57.5" y1="26.5" x2="41" y2="74.5" stroke="#111111" strokeWidth="4.5" strokeLinecap="round" />
          
          {/* Rounded knob ends */}
          <circle cx="42.5" cy="26.5" r="4" fill="#111111" />
          <circle cx="57.5" cy="26.5" r="4" fill="#111111" />
          <circle cx="41" cy="74.5" r="4" fill="#111111" />
          <circle cx="59" cy="74.5" r="4" fill="#111111" />
        </g>

      </g>
    </svg>
  );
}

export function LalpanSymbol({ lightBg }: { lightBg?: boolean }) {
  // Always use a premium deep black outline for maximum luxury contrast
  const strokeColor = "#120A0A";
  
  return (
    <svg className="w-full h-full p-1" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        {/* Soft elegant ambient shadow for depth under the spade */}
        <filter id="lalpanAmbientShadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="5.5" stdDeviation="4.5" floodColor="#000000" floodOpacity="0.32" />
        </filter>

        {/* 3D Embossed Bevel effect */}
        <filter id="lalpanPremiumBevel" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.5" result="blur" />
          <feSpecularLighting in="blur" surfaceScale="4.5" specularConstant="1.6" specularExponent="18" lightingColor="#ffffff" result="spec">
            <fePointLight x="-25" y="-25" z="35" />
          </feSpecularLighting>
          <feComposite in="spec" in2="SourceAlpha" operator="in" result="specOut" />
          <feComposite in="SourceGraphic" in2="specOut" operator="arithmetic" k2="1" k3="0.4" result="lit" />
        </filter>

        {/* Translucent premium glossy gradient overlay */}
        <linearGradient id="lalpanGlossyHighlight" x1="0%" y1="0%" x2="40%" y2="80%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Main Spade Symbol with ambient shadow and 3D bevel */}
      <g filter="url(#lalpanAmbientShadow)">
        {/* 1. Underlying Stroke & Base Shape */}
        <path
          d="M50,14 C55,29 83,43 83,57 C83,72 69,78 57.5,70.5 C55,68.8 53,66 53,66 C53,74 61,81 63.5,84.5 L36.5,84.5 C39,81 47,74 47,66 C47,66 45,68.8 42.5,70.5 C31,78 17,72 17,57 C17,43 45,29 50,14 Z"
          fill="#C8102E"
          stroke={strokeColor}
          strokeWidth="2.5"
          strokeLinejoin="round"
          filter="url(#lalpanPremiumBevel)"
        />

        {/* 2. Seamless Glossy Highlight Overlay covering the top-left area of the spade to enhance realistic glossiness */}
        <path
          d="M50,14.5 C45,29.5 17.5,43.5 17.5,57 C17.5,57.5 18,57.5 18.5,57 C24,45 47.5,32 50,14.5 Z"
          fill="url(#lalpanGlossyHighlight)"
          pointerEvents="none"
        />
      </g>
    </svg>
  );
}

export function EtaSymbol({ lightBg }: { lightBg?: boolean }) {
  return (
    <svg className="w-full h-full p-1" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        {/* Soft elegant ambient shadow for depth under the entire Eta symbol */}
        <filter id="etaAmbientShadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="5.5" stdDeviation="4.5" floodColor="#000000" floodOpacity="0.32" />
        </filter>

        {/* 3D Embossed Bevel effect tailored for premium ceramic */}
        <filter id="etaPremiumBevel" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.5" result="blur" />
          <feSpecularLighting in="blur" surfaceScale="4.5" specularConstant="1.6" specularExponent="18" lightingColor="#ffffff" result="spec">
            <fePointLight x="-25" y="-25" z="35" />
          </feSpecularLighting>
          <feComposite in="spec" in2="SourceAlpha" operator="in" result="specOut" />
          <feComposite in="SourceGraphic" in2="specOut" operator="arithmetic" k2="1" k3="0.4" result="lit" />
        </filter>

        {/* Translucent premium glossy gradient overlay */}
        <linearGradient id="etaGlossyHighlight" x1="0%" y1="0%" x2="35%" y2="75%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.4" />
          <stop offset="30%" stopColor="#FFFFFF" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Main Symbol Group with Ambient Shadow */}
      <g filter="url(#etaAmbientShadow)">
        
        {/* Main Diamond and Beads with Bevel */}
        <g filter="url(#etaPremiumBevel)">
          {/* 1. Main Diamond - Deep Ruby Red with thick Satin Black Outer Frame */}
          <path 
            d="M 50,20 L 80,50 L 50,80 L 20,50 Z" 
            fill="#C8102E" 
            stroke="#111111" 
            strokeWidth="3" 
            strokeLinejoin="round" 
          />

          {/* 2. Small White Corner Diamonds (rotated 45 deg) */}
          <path d="M 50,27.5 L 52.5,30 L 50,32.5 L 47.5,30 Z" fill="#FFFFFF" />
          <path d="M 50,67.5 L 52.5,70 L 50,72.5 L 47.5,70 Z" fill="#FFFFFF" />
          <path d="M 30,47.5 L 32.5,50 L 30,52.5 L 27.5,50 Z" fill="#FFFFFF" />
          <path d="M 70,47.5 L 72.5,50 L 70,52.5 L 67.5,50 Z" fill="#FFFFFF" />

          {/* 3. Central Symmetrical Concentric Target Rings */}
          <circle cx="50" cy="50" r="16.5" fill="none" stroke="#FFFFFF" strokeWidth="2.8" />
          <circle cx="50" cy="50" r="9" fill="none" stroke="#FFFFFF" strokeWidth="2.8" />
          <circle cx="50" cy="50" r="4.8" fill="#C8102E" />

          {/* 4. Three-Dot Corner Ornaments in Satin Black */}
          <g fill="#111111">
            {/* Top Corner Cluster */}
            <circle cx="50" cy="11" r="2.8" />
            <circle cx="46.5" cy="16" r="2.8" />
            <circle cx="53.5" cy="16" r="2.8" />

            {/* Bottom Corner Cluster */}
            <circle cx="50" cy="89" r="2.8" />
            <circle cx="46.5" cy="84" r="2.8" />
            <circle cx="53.5" cy="84" r="2.8" />

            {/* Left Corner Cluster */}
            <circle cx="11" cy="50" r="2.8" />
            <circle cx="16" cy="46.5" r="2.8" />
            <circle cx="16" cy="53.5" r="2.8" />

            {/* Right Corner Cluster */}
            <circle cx="89" cy="50" r="2.8" />
            <circle cx="84" cy="46.5" r="2.8" />
            <circle cx="84" cy="53.5" r="2.8" />
          </g>
        </g>

        {/* Elegant Satin Highlight overlay to emphasize realistic glossiness */}
        <path
          d="M 50,20 L 80,50 L 50,50 Z"
          fill="url(#etaGlossyHighlight)"
          pointerEvents="none"
        />
      </g>
    </svg>
  );
}

export function KalapanSymbol({ lightBg }: { lightBg?: boolean }) {
  // Thin dark outline to enhance definition
  const strokeColor = "#000000";
  
  return (
    <svg className="w-full h-full p-1" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        {/* Soft elegant ambient shadow for depth under the spade */}
        <filter id="kalapanAmbientShadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="5.5" stdDeviation="4.5" floodColor="#000000" floodOpacity="0.32" />
        </filter>

        {/* 3D Embossed Bevel effect tailored for satin black */}
        <filter id="kalapanPremiumBevel" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.5" result="blur" />
          <feSpecularLighting in="blur" surfaceScale="4" specularConstant="1.4" specularExponent="15" lightingColor="#ffffff" result="spec">
            <fePointLight x="-25" y="-25" z="35" />
          </feSpecularLighting>
          <feComposite in="spec" in2="SourceAlpha" operator="in" result="specOut" />
          <feComposite in="SourceGraphic" in2="specOut" operator="arithmetic" k2="1" k3="0.25" result="lit" />
        </filter>

        {/* Translucent premium glossy gradient overlay for subtle satin gloss */}
        <linearGradient id="kalapanGlossyHighlight" x1="0%" y1="0%" x2="40%" y2="80%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
          <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Main Spade Symbol with ambient shadow and 3D bevel */}
      <g filter="url(#kalapanAmbientShadow)">
        {/* 1. Underlying Stroke & Base Shape (matte black #111111) */}
        <path
          d="M50,14 C55,29 83,43 83,57 C83,72 69,78 57.5,70.5 C55,68.8 53,66 53,66 C53,74 61,81 63.5,84.5 L36.5,84.5 C39,81 47,74 47,66 C47,66 45,68.8 42.5,70.5 C31,78 17,72 17,57 C17,43 45,29 50,14 Z"
          fill="#111111"
          stroke={strokeColor}
          strokeWidth="2.5"
          strokeLinejoin="round"
          filter="url(#kalapanPremiumBevel)"
        />

        {/* 2. Seamless Glossy Highlight Overlay covering the top-left area to enhance realistic glossiness */}
        <path
          d="M50,14.5 C45,29.5 17.5,43.5 17.5,57 C17.5,57.5 18,57.5 18.5,57 C24,45 47.5,32 50,14.5 Z"
          fill="url(#kalapanGlossyHighlight)"
          pointerEvents="none"
        />
      </g>
    </svg>
  );
}

export function MundaSymbol({ lightBg }: { lightBg?: boolean }) {
  const strokeColor = "#111111";
  
  return (
    <svg className="w-full h-full p-1" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        {/* Soft elegant ambient shadow for depth under the Munda face */}
        <filter id="mundaAmbientShadow" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="5.5" stdDeviation="4.5" floodColor="#000000" floodOpacity="0.32" />
        </filter>

        {/* 3D Embossed Bevel effect */}
        <filter id="mundaPremiumBevel" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="1.5" result="blur" />
          <feSpecularLighting in="blur" surfaceScale="4" specularConstant="1.5" specularExponent="16" lightingColor="#ffffff" result="spec">
            <fePointLight x="-25" y="-25" z="35" />
          </feSpecularLighting>
          <feComposite in="spec" in2="SourceAlpha" operator="in" result="specOut" />
          <feComposite in="SourceGraphic" in2="specOut" operator="arithmetic" k2="1" k3="0.35" result="lit" />
        </filter>

        {/* Translucent premium glossy gradient overlay */}
        <linearGradient id="mundaGlossyHighlight" x1="0%" y1="0%" x2="30%" y2="70%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.3" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>

        {/* Clip path for the vertical red bars on the lower collar ornament */}
        <clipPath id="mundaCollarClip">
          <path d="M 23,61.5 L 77,61.5 C 77,61.5 76.5,72.5 71,74.5 C 65.5,76.5 54.5,75 52.5,75 C 51.5,75 51.2,71.5 50,71.5 C 48.8,71.5 48.5,75 47.5,75 C 45.5,75 34.5,76.5 29,74.5 C 23.5,72.5 23,61.5 23,61.5 Z" />
        </clipPath>
      </defs>

      {/* Main Munda Symbol with ambient shadow */}
      <g filter="url(#mundaAmbientShadow)">
        
        {/* Face background & facial outline group with 3D Bevel */}
        <g filter="url(#mundaPremiumBevel)">
          
          {/* ==================== 1. BEADED BRAID HAIR ARCH ==================== */}
          {/* Backing structural wire/band for hair arch */}
          <path d="M 22,58 C 18,48 24,24 50,18 C 76,24 82,48 78,58" stroke="#111111" strokeWidth="2" fill="none" />
          
          {/* Top Hair Tuft (3 stylized organic spikes) */}
          <g fill="#111111">
            <path d="M 50,18 C 49,14 47,10 45,9 C 47.5,12 48.5,15 48.5,18 Z" />
            <path d="M 50,18 C 50,13 50,8 50,7 C 50.5,10 51,13 50,18 Z" />
            <path d="M 50,18 C 51,14 53,10 55,9 C 52.5,12 51.5,15 51.5,18 Z" />
          </g>

          {/* Smooth black rounded beads (hair braid) */}
          <g fill="#111111">
            {/* Left Braid Beads */}
            <circle cx="28" cy="56.5" r="3.2" />
            <circle cx="24.5" cy="51.5" r="3.2" />
            <circle cx="22.5" cy="45.5" r="3.2" />
            <circle cx="22.5" cy="39" r="3.2" />
            <circle cx="24" cy="32.5" r="3.2" />
            <circle cx="27.5" cy="27" r="3.2" />
            <circle cx="32.5" cy="22.5" r="3.2" />
            <circle cx="38.5" cy="19.5" r="3.2" />
            <circle cx="45" cy="18" r="3.2" />

            {/* Right Braid Beads */}
            <circle cx="72" cy="56.5" r="3.2" />
            <circle cx="75.5" cy="51.5" r="3.2" />
            <circle cx="77.5" cy="45.5" r="3.2" />
            <circle cx="77.5" cy="39" r="3.2" />
            <circle cx="76" cy="32.5" r="3.2" />
            <circle cx="72.5" cy="27" r="3.2" />
            <circle cx="67.5" cy="22.5" r="3.2" />
            <circle cx="61.5" cy="19.5" r="3.2" />
            <circle cx="55" cy="18" r="3.2" />
          </g>

          {/* ==================== 2. THREE CONCENTRIC RED EYES ==================== */}
          {/* Top Eye */}
          <circle cx="50" cy="27" r="7.5" fill="#C8102E" stroke="#111111" strokeWidth="1" />
          <circle cx="50" cy="27" r="4" fill="#FFFFFF" />
          <circle cx="50" cy="27" r="2.2" fill="#C8102E" />

          {/* Bottom Left Eye */}
          <circle cx="42" cy="37" r="7.5" fill="#C8102E" stroke="#111111" strokeWidth="1" />
          <circle cx="42" cy="37" r="4" fill="#FFFFFF" />
          <circle cx="42" cy="37" r="2.2" fill="#C8102E" />

          {/* Bottom Right Eye */}
          <circle cx="58" cy="37" r="7.5" fill="#C8102E" stroke="#111111" strokeWidth="1" />
          <circle cx="58" cy="37" r="4" fill="#FFFFFF" />
          <circle cx="58" cy="37" r="2.2" fill="#C8102E" />

          {/* Symmetrical tribal eyebrow curves */}
          <path d="M 45,22 C 39,22 35,28 35,34 C 35,39 34,40 34,40" stroke="#C8102E" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          <path d="M 55,22 C 61,22 65,28 65,34 C 65,39 66,40 66,40" stroke="#C8102E" strokeWidth="2.2" strokeLinecap="round" fill="none" />

          {/* ==================== 3. COMB-SHAPED MOUTH ==================== */}
          {/* Main mouth outline pill shape */}
          <rect x="31" y="44" width="38" height="11" rx="5.5" fill="none" stroke="#111111" strokeWidth="3.2" strokeLinejoin="round" />
          {/* Vertical bars inside mouth */}
          <g stroke="#111111" strokeWidth="2.2" strokeLinecap="round">
            <line x1="36" y1="45" x2="36" y2="54" />
            <line x1="40" y1="44.5" x2="40" y2="54.5" />
            <line x1="44" y1="44" x2="44" y2="55" />
            <line x1="48" y1="44" x2="48" y2="55" />
            <line x1="52" y1="44" x2="52" y2="55" />
            <line x1="56" y1="44" x2="56" y2="55" />
            <line x1="60" y1="44.5" x2="60" y2="54.5" />
            <line x1="64" y1="45" x2="64" y2="54" />
          </g>

          {/* ==================== 4. LOWER ORNAMENT ==================== */}
          {/* Double-layered curved collar ornament with red stripes */}
          <g clipPath="url(#mundaCollarClip)">
            {/* Base fill */}
            <path d="M 20,60 L 80,60 L 80,78 L 20,78 Z" fill="#FFFFFF" />
            {/* Evenly spaced premium vertical red bars */}
            <g stroke="#C8102E" strokeWidth="2.4" strokeLinecap="round">
              <line x1="50" y1="60" x2="50" y2="78" />
              <line x1="47.5" y1="60" x2="47.5" y2="78" /><line x1="52.5" y1="60" x2="52.5" y2="78" />
              <line x1="45.0" y1="60" x2="45.0" y2="78" /><line x1="55.0" y1="60" x2="55.0" y2="78" />
              <line x1="42.5" y1="60" x2="42.5" y2="78" /><line x1="57.5" y1="60" x2="57.5" y2="78" />
              <line x1="40.0" y1="60" x2="40.0" y2="78" /><line x1="60.0" y1="60" x2="60.0" y2="78" />
              <line x1="37.5" y1="60" x2="37.5" y2="78" /><line x1="62.5" y1="60" x2="62.5" y2="78" />
              <line x1="35.0" y1="60" x2="35.0" y2="78" /><line x1="65.0" y1="60" x2="65.0" y2="78" />
              <line x1="32.5" y1="60" x2="32.5" y2="78" /><line x1="67.5" y1="60" x2="67.5" y2="78" />
              <line x1="30.0" y1="60" x2="30.0" y2="78" /><line x1="70.0" y1="60" x2="70.0" y2="78" />
              <line x1="27.5" y1="60" x2="27.5" y2="78" /><line x1="72.5" y1="60" x2="72.5" y2="78" />
              <line x1="25.0" y1="60" x2="25.0" y2="78" /><line x1="75.0" y1="60" x2="75.0" y2="78" />
              <line x1="22.5" y1="60" x2="22.5" y2="78" /><line x1="77.5" y1="60" x2="77.5" y2="78" />
            </g>
          </g>
          
          {/* Clean crimson outer contour/beading around the collar */}
          <path 
            d="M 23,61.5 L 77,61.5 C 77,61.5 76.5,72.5 71,74.5 C 65.5,76.5 54.5,75 52.5,75 C 51.5,75 51.2,71.5 50,71.5 C 48.8,71.5 48.5,75 47.5,75 C 45.5,75 34.5,76.5 29,74.5 C 23.5,72.5 23,61.5 23,61.5 Z" 
            fill="none" 
            stroke="#C8102E" 
            strokeWidth="3.2" 
            strokeLinejoin="round" 
          />

        </g>

        {/* Subtle top-left satin light reflection layer overlay */}
        <path
          d="M 25,50 C 25,35 35,22 50,22 C 55,22 58,25 58,25 C 58,25 45,25 35,38 C 28,47 25,50 25,50 Z"
          fill="url(#mundaGlossyHighlight)"
          pointerEvents="none"
        />

      </g>
    </svg>
  );
}

// Render dynamic symbol by key
export const RenderSymbol = memo(function RenderSymbol({ symbol, lightBg }: { symbol: JhandiSymbol; lightBg?: boolean }) {
  switch (symbol) {
    case 'SIRIYA':
      return <div className="w-full h-full"><SiriyaSymbol lightBg={lightBg} /></div>;
    case 'JHANDI':
      return <div className="w-full h-full"><JhandiSymbolComponent lightBg={lightBg} /></div>;
    case 'LALPAN':
      return <div className="w-full h-full"><LalpanSymbol lightBg={lightBg} /></div>;
    case 'ETA':
      return <div className="w-full h-full"><EtaSymbol lightBg={lightBg} /></div>;
    case 'KALAPAN':
      return <div className="w-full h-full"><KalapanSymbol lightBg={lightBg} /></div>;
    case 'MUNDA':
      return <div className="w-full h-full"><MundaSymbol lightBg={lightBg} /></div>;
    default:
      return null;
  }
});

interface Die3DProps {
  symbol: JhandiSymbol;
  isRolling: boolean;
  index: number;
  key?: number | string;
}

export function Die3D({ symbol, isRolling, index }: Die3DProps) {
  // Map target symbols to target 3D rotations so they face the user upright
  const getTargetRotation = (sym: JhandiSymbol) => {
    switch (sym) {
      case 'SIRIYA': return { x: 0, y: 0 };
      case 'JHANDI': return { x: 0, y: 180 };
      case 'LALPAN': return { x: 0, y: 90 };
      case 'ETA': return { x: 0, y: -90 };
      case 'KALAPAN': return { x: -90, y: 0 };
      case 'MUNDA': return { x: 90, y: 0 };
      default: return { x: 0, y: 0 };
    }
  };

  const targetRot = getTargetRotation(symbol);

  // High-fidelity tumbling keyframes during roll, offset by index for a realistic, independent physical look
  const animateState = isRolling 
    ? {
        rotateX: [targetRot.x, targetRot.x + 720 + index * 90, targetRot.x + 1440 + (index % 3) * 45],
        rotateY: [targetRot.y, targetRot.y + 1080 + index * 120, targetRot.y + 2160 + (index % 2) * 90],
        rotateZ: [0, 180 + index * 30, 360 + (index % 2) * 60],
        scale: [1, 1.25, 0.8, 1.1, 1],
        x: [0, (index - 2.5) * 8, -(index - 2.5) * 6, 0],
        y: [0, (index - 2.5) * -6, (index - 2.5) * 8, 0]
      }
    : {
        rotateX: targetRot.x,
        rotateY: targetRot.y,
        rotateZ: 0,
        scale: 1,
        x: 0,
        y: 0
      };

  return (
    <div className="cube-viewport select-none cursor-default">
      <motion.div
        animate={animateState}
        transition={{ duration: 1.2, ease: [0.25, 1, 0.5, 1] }}
        className="cube-3d"
      >
        {/* Front Face - SIRIYA */}
        <div className="cube-face face-front">
          <RenderSymbol symbol="SIRIYA" />
        </div>
        {/* Back Face - JHANDI */}
        <div className="cube-face face-back">
          <RenderSymbol symbol="JHANDI" />
        </div>
        {/* Left Face - LALPAN */}
        <div className="cube-face face-left">
          <RenderSymbol symbol="LALPAN" />
        </div>
        {/* Right Face - ETA */}
        <div className="cube-face face-right">
          <RenderSymbol symbol="ETA" />
        </div>
        {/* Top Face - KALAPAN */}
        <div className="cube-face face-top">
          <RenderSymbol symbol="KALAPAN" />
        </div>
        {/* Bottom Face - MUNDA */}
        <div className="cube-face face-bottom">
          <RenderSymbol symbol="MUNDA" />
        </div>
      </motion.div>
    </div>
  );
}

interface RollerColumnProps {
  symbol: JhandiSymbol;
  isRolling: boolean;
  delay: number;
  key?: any;
}

const RollerColumn = memo(function RollerColumn({ symbol, isRolling, delay }: RollerColumnProps) {
  const SYMBOLS_LIST: JhandiSymbol[] = ['SIRIYA', 'JHANDI', 'LALPAN', 'ETA', 'MUNDA', 'KALAPAN'];
  
  // A longer repeated strip (24 cycles) to allow extensive and ultra-fast forward scroll for 10-15 spins
  const REEL_STRIP: JhandiSymbol[] = [
    ...SYMBOLS_LIST, // Repetition 0: index 0 to 5
    ...SYMBOLS_LIST, // Repetition 1
    ...SYMBOLS_LIST, // Repetition 2
    ...SYMBOLS_LIST, // Repetition 3
    ...SYMBOLS_LIST, // Repetition 4
    ...SYMBOLS_LIST, // Repetition 5
    ...SYMBOLS_LIST, // Repetition 6
    ...SYMBOLS_LIST, // Repetition 7
    ...SYMBOLS_LIST, // Repetition 8
    ...SYMBOLS_LIST, // Repetition 9
    ...SYMBOLS_LIST, // Repetition 10
    ...SYMBOLS_LIST, // Repetition 11
    ...SYMBOLS_LIST, // Repetition 12
    ...SYMBOLS_LIST, // Repetition 13
    ...SYMBOLS_LIST, // Repetition 14
    ...SYMBOLS_LIST, // Repetition 15
    ...SYMBOLS_LIST, // Repetition 16
    ...SYMBOLS_LIST, // Repetition 17
    ...SYMBOLS_LIST, // Repetition 18
    ...SYMBOLS_LIST, // Repetition 19
    ...SYMBOLS_LIST, // Repetition 20
    ...SYMBOLS_LIST, // Repetition 21
    ...SYMBOLS_LIST, // Repetition 22
    ...SYMBOLS_LIST, // Repetition 23
  ];

  // Number of elements in our strip
  const totalItems = REEL_STRIP.length;
  // Translation percentage per single item slot
  const stepPercent = 100 / totalItems;

  const [currentY, setCurrentY] = useState<string>("0%");
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const prevSymbolRef = useRef<JhandiSymbol>(symbol);

  useEffect(() => {
    // Determine column index based on standard 0.12 second stagger interval
    const colIndex = Math.round(delay / 0.12);
    // Stagger rotations: Column 0 rotates 10 times (60 symbols), Column 5 rotates 15 times (90 symbols)
    const spinsCount = 10 + colIndex;
    const extraOffset = spinsCount * 6;

    if (isRolling) {
      // 1. Instantly jump track back to Repetition 0 (indices 0-5) corresponding to the PREVIOUS symbol.
      // Since index b and b + extraOffset show the identical symbol, this is 100% invisible to the user.
      const prevBaseIndex = SYMBOLS_LIST.indexOf(prevSymbolRef.current);
      setCurrentY(`-${prevBaseIndex * stepPercent}%`);
      setIsAnimating(true);

      // 2. Schedule the forward spin in the next animation frame.
      // This forces the browser to apply the instant jump first, then smoothly animate forward.
      const raf = requestAnimationFrame(() => {
        const newBaseIndex = SYMBOLS_LIST.indexOf(symbol);
        // We spin all the way to the staggered targetIndex to guarantee at least 10 to 15 full spins (60 to 90 symbols)
        const targetIndex = newBaseIndex + extraOffset;
        setCurrentY(`-${targetIndex * stepPercent}%`);
      });

      return () => cancelAnimationFrame(raf);
    } else {
      // When not rolling, rest stably on the staggered repetition of the target symbol.
      const targetBaseIndex = SYMBOLS_LIST.indexOf(symbol);
      setCurrentY(`-${(targetBaseIndex + extraOffset) * stepPercent}%`);
      setIsAnimating(false);
      prevSymbolRef.current = symbol;
    }
  }, [isRolling, symbol, delay, stepPercent]);

  return (
    <div className="relative w-full h-full overflow-hidden flex items-center justify-center bg-gradient-to-r from-slate-100 via-white to-slate-100 first:rounded-l-lg last:rounded-r-lg border-y border-r first:border-l border-cyan-500/20 last:border-r-0 shadow-[inset_0_4px_10px_rgba(0,0,0,0.18),_0_2px_4px_rgba(0,0,0,0.25)] mx-0">
      {/* 3D cylindrical lighting shadow overlays to give realistic roundness to the rollers */}
      <div className="absolute inset-x-0 top-0 h-4 bg-gradient-to-b from-black/40 via-black/15 to-transparent pointer-events-none z-20" />
      <div className="absolute inset-x-0 bottom-0 h-4 bg-gradient-to-t from-black/40 via-black/15 to-transparent pointer-events-none z-20" />

      {/* Physical vertical track of symbols */}
      <motion.div 
        className="absolute w-full flex flex-col items-center justify-start"
        style={{
          height: `${totalItems * 100}%`,
          top: 0,
          willChange: "transform"
        }}
        animate={{ 
          y: currentY,
        }}
        transition={isAnimating ? {
          y: {
            type: "tween",
            ease: [0.12, 0.88, 0.22, 1], // Custom ultra-smooth decelerating curve (starts extremely fast, slows down gradually)
            duration: 5.0 + delay * 0.15, // Staggered stops: Column 0 stops at 5.0s, Column 5 stops at 5.75s
          }
        } : {
          type: "spring",
          stiffness: 180,
          damping: 15
        }}
      >
        {REEL_STRIP.map((sym, idx) => (
          <div 
            key={idx} 
            className="w-full flex items-center justify-center relative p-1"
            style={{ height: `${stepPercent}%` }}
          >
            <div className="w-11 h-11 xs:w-12 xs:h-12 sm:w-16 sm:h-16 md:w-18 md:h-18 lg:w-20 lg:h-20 flex items-center justify-center select-none">
              <RenderSymbol symbol={sym} lightBg={true} />
            </div>
            {/* Subtle light/dark sheen gradient on individual symbols */}
            <div className="absolute inset-0 bg-gradient-to-b from-white/5 via-transparent to-black/10 pointer-events-none" />
          </div>
        ))}
      </motion.div>
    </div>
  );
});

interface PremiumRoller3DProps {
  dice: JhandiSymbol[];
  isRolling: boolean;
}

export function PremiumRoller3D({ dice, isRolling }: PremiumRoller3DProps) {
  const [showShine, setShowShine] = useState(false);

  useEffect(() => {
    if (isRolling) {
      setShowShine(false);
    } else {
      const timer = setTimeout(() => {
        setShowShine(true);
      }, 700);
      return () => clearTimeout(timer);
    }
  }, [isRolling]);

  return (
    <motion.div
      animate={{
        y: [0, -2, 0],
      }}
      transition={{
        duration: 3.5,
        repeat: Infinity,
        ease: "easeInOut"
      }}
      className="relative w-[90%] max-w-[380px] sm:max-w-[400px] mx-auto flex flex-col items-center justify-center px-1 shrink-0 animate-fadeIn"
      style={{ height: '22vh', minHeight: '140px', maxHeight: '220px' }}
    >
      {/* 3D Drop Shadow underneath the physical roller to ground it on the felt */}
      <div className="absolute bottom-2 w-[85%] h-5 bg-black/90 rounded-full blur-[10px] transform scale-x-105 opacity-90 pointer-events-none z-0" />
      <div className="absolute bottom-1 w-[80%] h-3 bg-black/80 rounded-full blur-[5px] pointer-events-none z-0" />

      {/* Main Machine container */}
      <div className="relative w-full h-full aspect-[1.69/1] select-none pointer-events-none z-10 flex items-center justify-center overflow-hidden bg-gradient-to-b from-zinc-800 via-neutral-900 to-zinc-950 border-[2px] border-cyan-500/80 rounded-3xl shadow-[0_15px_50px_rgba(0,0,0,0.95),_inset_0_4px_24px_rgba(255,255,255,0.06)]">
        {/* Left and Right high-gloss chrome metal accents - redesigned to be extremely slim (w-1 instead of w-3) */}
        <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-r from-slate-400 via-slate-500 to-slate-700 border-r border-cyan-500/35" />
        <div className="absolute inset-y-0 right-0 w-1 bg-gradient-to-l from-slate-400 via-slate-500 to-slate-700 border-l border-cyan-500/35" />
        
        {/* Top/Bottom slim luxury neon-cyan glow bars - made slimmer (h-[3px] instead of h-2) and modern cyan/silver color */}
        <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-b from-cyan-400 via-cyan-500 to-slate-300 shadow-[0_1px_4px_rgba(6,182,212,0.4)]" />
        <div className="absolute bottom-0 inset-x-0 h-[3px] bg-gradient-to-t from-cyan-400 via-cyan-500 to-slate-300 shadow-[0_-1px_4px_rgba(6,182,212,0.4)]" />

        {/* 6 Columns overlay - aligned perfectly with the machine's cylindrical reels */}
        <div 
          className="absolute"
          style={{
            left: '6.4%',
            width: '87.2%',
            top: '15%',
            height: '70%',
            pointerEvents: 'auto'
          }}
        >
          <div className="grid grid-cols-6 h-full w-full">
            {dice.map((d, idx) => (
              <RollerColumn
                key={idx}
                symbol={d}
                isRolling={isRolling}
                delay={idx * 0.12}
              />
            ))}
          </div>
        </div>

        {/* Shine highlight sweeps across the screen */}
        {showShine && (
          <motion.div
            initial={{ x: '-150%' }}
            animate={{ x: '150%' }}
            transition={{ duration: 1.4, ease: "easeInOut" }}
            className="absolute inset-y-0 w-1/4 bg-gradient-to-r from-transparent via-white/15 to-transparent skew-x-12 pointer-events-none z-20"
          />
        )}
      </div>
    </motion.div>
  );
}

export function CasinoChip({ 
  value, 
  active, 
  onClick,
  isVertical = false
}: { 
  value: number; 
  active: boolean; 
  onClick: () => void; 
  key?: any;
  isVertical?: boolean;
}) {
  const getChipConfig = (val: number) => {
    switch (val) {
      case 100:
        return {
          primary: '#18181b', // Deep Matte Zinc/Black
          stripeColor: '#f4f4f5', // Crisp White/Gray spots
          label: '100',
          textColor: '#ffffff'
        };
      case 500:
        return {
          primary: '#047857', // Emerald Green
          stripeColor: '#10b981', // Bright Green spots
          label: '500',
          textColor: '#ffffff'
        };
      case 1000:
      case 1000000:
        return {
          primary: '#be123c', // Vibrant Ruby Red
          stripeColor: '#f43f5e', // Pinkish-Red spots
          label: '1K',
          textColor: '#ffffff'
        };
      case 5000:
        return {
          primary: '#1d4ed8', // Royal Blue
          stripeColor: '#60a5fa', // Soft Blue spots
          label: '5K',
          textColor: '#ffffff'
        };
      case 10000:
        return {
          primary: '#6b21a8', // Royal Purple
          stripeColor: '#c084fc', // Lavender spots
          label: '10K',
          textColor: '#ffffff'
        };
      default:
        return {
          primary: '#4b5563', // Neutral gray
          stripeColor: '#9ca3af',
          label: `${val}`,
          textColor: '#ffffff'
        };
    }
  };

  const config = getChipConfig(value);

  return (
    <div 
      onClick={onClick}
      className="flex flex-col items-center justify-center cursor-pointer select-none group relative px-2.5 py-0.5"
    >
      {/* Sleek Golden Side boundaries expanding on both sides when active */}
      <div className="absolute inset-y-0 inset-x-0.5 flex items-center justify-between pointer-events-none z-0">
        {/* Left Side boundary line */}
        <motion.div
          initial={false}
          animate={{
            x: active ? -8 : 0,
            opacity: active ? 1 : 0.2,
            scaleY: active ? 1 : 0.5,
            height: active ? '30px' : '15px',
          }}
          transition={{ type: 'spring', stiffness: 280, damping: 20 }}
          className="w-[2px] rounded-full bg-gradient-to-b from-amber-600 via-yellow-400 to-amber-600 shadow-[0_0_6px_#D4AF37]"
        />
        {/* Right Side boundary line */}
        <motion.div
          initial={false}
          animate={{
            x: active ? 8 : 0,
            opacity: active ? 1 : 0.2,
            scaleY: active ? 1 : 0.5,
            height: active ? '30px' : '15px',
          }}
          transition={{ type: 'spring', stiffness: 280, damping: 20 }}
          className="w-[2px] rounded-full bg-gradient-to-b from-amber-600 via-yellow-400 to-amber-600 shadow-[0_0_6px_#D4AF37]"
        />
      </div>

      <div 
        className="relative w-[38px] h-[38px] xs:w-[42px] xs:h-[42px] flex items-center justify-center transition-all duration-300 z-10"
      >
        <svg 
          className={`w-full h-full select-none transform transition-all duration-300 z-10 ${
            active ? 'scale-[1.15] drop-shadow-[0_4px_8px_rgba(0,0,0,0.85)]' : 'drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)] group-hover:scale-[1.08]'
          }`}
          viewBox="0 0 100 100" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Real inner clay chip shadow/depth */}
          <circle cx="50" cy="50" r="48" fill="rgba(0,0,0,0.4)" />

          {/* LAYER 1: Base Clay Disk */}
          <circle cx="50" cy="50" r="46" fill={config.primary} />

          {/* LAYER 2: Authentic Edge Spots (Stripes) */}
          {/* We draw a thick dashed ring, then mask it with an inner circle of primary color */}
          <circle 
            cx="50" 
            cy="50" 
            r="41" 
            fill="none" 
            stroke={config.stripeColor} 
            strokeWidth="10" 
            strokeDasharray="14.5 11.7" 
            strokeLinecap="butt"
          />

          {/* LAYER 3: Outer Clay Ring Overlay (covering inner part of stripes to leave clean rectangular inserts) */}
          <circle cx="50" cy="50" r="38" fill={config.primary} />

          {/* LAYER 4: Traditional Casino Inner Grooves */}
          <circle cx="50" cy="50" r="35" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="0.8" />
          <circle cx="50" cy="50" r="32" fill="none" stroke="rgba(0,0,0,0.25)" strokeWidth="0.8" />

          {/* LAYER 5: Center Inlay Disc (Crisp matte white or clean dark inlay for maximum contrast) */}
          <circle cx="50" cy="50" r="27" fill="rgba(0,0,0,0.25)" />
          <circle cx="50" cy="50" r="26" fill={config.primary} />

          {/* Subtly lighter center ring gradient for 3D depth */}
          <radialGradient id={`clayShub-${value}`} cx="45%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.4" />
          </radialGradient>
          <circle cx="50" cy="50" r="26" fill={`url(#clayShub-${value})`} />

          {/* LAYER 6: Inner Groove Accent */}
          <circle cx="50" cy="50" r="25" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5" />

          {/* LAYER 7: Denomination Text (Perfect Modern Geometric Sans) */}
          <text
            x="50"
            y="56"
            textAnchor="middle"
            fill={config.textColor}
            fontSize="18"
            fontWeight="900"
            fontFamily="'Inter', sans-serif"
            letterSpacing="-0.03em"
            filter="drop-shadow(0px 1.5px 2px rgba(0,0,0,0.6))"
          >
            {config.label}
          </text>
          
          {/* Active outline (clean modern ring instead of bright glow) */}
          {active && (
            <circle cx="50" cy="50" r="48" fill="none" stroke="#fbbf24" strokeWidth="2.5" strokeDasharray="3 3" />
          )}
        </svg>
      </div>
    </div>
  );
}

export default function JhandiMundaGame({ game, user, onUpdateUser, onClose, onAddTransaction }: JhandiMundaProps) {
  const SYMBOLS_LIST: JhandiSymbol[] = ['SIRIYA', 'JHANDI', 'LALPAN', 'ETA', 'KALAPAN', 'MUNDA'];
  
  // Stable particle positions to avoid Math.random() re-evaluation on every state render
  const stableParticles = useMemo(() => {
    return Array.from({ length: 14 }).map((_, i) => ({
      id: i,
      width: Math.random() * 2.5 + 1.5,
      height: Math.random() * 2.5 + 1.5,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      opacity: Math.random() * 0.35 + 0.1,
      yAnim: [0, -Math.random() * 100 - 50, 0],
      xAnim: [0, (Math.random() - 0.5) * 40, 0],
      opacityAnim: [0.1, Math.random() * 0.7 + 0.3, 0.1],
      duration: Math.random() * 16 + 12,
      delay: Math.random() * 6,
    }));
  }, []);

  // Placed Bets state
  const [bets, setBets] = useState<Record<JhandiSymbol, number>>({
    SIRIYA: 0,
    JHANDI: 0,
    LALPAN: 0,
    ETA: 0,
    KALAPAN: 0,
    MUNDA: 0
  });

  // Gameplay state
  const [isRolling, setIsRolling] = useState<boolean>(false);
  const [showResults, setShowResults] = useState<boolean>(false);
  const [dice, setDice] = useState<JhandiSymbol[]>(['SIRIYA', 'JHANDI', 'LALPAN', 'ETA', 'KALAPAN', 'MUNDA']);
  const [winningCounts, setWinningCounts] = useState<Record<JhandiSymbol, number>>({
    SIRIYA: 0, JHANDI: 0, LALPAN: 0, ETA: 0, KALAPAN: 0, MUNDA: 0
  });

  // Game History and Last results
  const [lastResults, setLastResults] = useState<JhandiSymbol[]>(['LALPAN', 'SIRIYA', 'LALPAN', 'KALAPAN', 'ETA', 'MUNDA']);
  const [history, setHistory] = useState([
    { id: 'h1', time: '10:30 AM', outcome: 'You Won', amount: 200, isWin: true },
    { id: 'h2', time: '10:28 AM', outcome: 'You Lost', amount: 100, isWin: false },
    { id: 'h3', time: '10:25 AM', outcome: 'You Won', amount: 400, isWin: true },
    { id: 'h4', time: '10:22 AM', outcome: 'You Won', amount: 300, isWin: true },
    { id: 'h5', time: '10:18 AM', outcome: 'You Lost', amount: 150, isWin: false }
  ]);

  // Last payout text indicator
  const [lastRollMessage, setLastRollMessage] = useState<string>('Result: Ready to play!');
  const [lastWinAmount, setLastWinAmount] = useState<number>(0);

  // Active view tab state (bottom navigation)
  const [activeTab, setActiveTab] = useState<'play' | 'rules' | 'history' | 'profile'>('play');

  // Bet multi step and wallet balance adjustment state
  const [activeBetUnit, setActiveBetUnit] = useState<number>(100);
  const [lastBets, setLastBets] = useState<Record<JhandiSymbol, number> | null>(null);

  // Sync / Load user-specific configurations from localStorage
  useEffect(() => {
    // 1. Load active chip
    const savedChip = localStorage.getItem(`jhandi_munda_chip_${user.username}`);
    if (savedChip) {
      const parsed = parseInt(savedChip, 10);
      if ([100, 500, 1000, 5000, 10000].includes(parsed)) {
        setActiveBetUnit(parsed);
      }
    } else {
      setActiveBetUnit(100);
    }

    // 2. Load last bets pattern
    const savedLast = localStorage.getItem(`jhandi_munda_last_bets_${user.username}`);
    if (savedLast) {
      try {
        const parsed = JSON.parse(savedLast);
        if (parsed && typeof parsed === 'object') {
          setLastBets(parsed);
        }
      } catch (e) {
        console.error(e);
      }
    } else {
      setLastBets(null);
    }
  }, [user.username]);

  // Save active chip to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem(`jhandi_munda_chip_${user.username}`, activeBetUnit.toString());
  }, [activeBetUnit, user.username]);

  const [isChipMenuOpen, setIsChipMenuOpen] = useState<boolean>(false);
  const [selectedMultiplier, setSelectedMultiplier] = useState<number>(1);
  const [showBalanceAdjuster, setShowBalanceAdjuster] = useState<boolean>(false);
  const [customBalanceInput, setCustomBalanceInput] = useState<string>(user.walletBalance.toString());

  // Sync custom balance input with actual wallet balance
  useEffect(() => {
    setCustomBalanceInput(user.walletBalance.toString());
  }, [user.walletBalance]);



  // Total wagered bets calculation
  const totalBetAmount = (Object.values(bets) as number[]).reduce((a, b) => a + b, 0);

  // Add bet to symbol (Increase)
  const handleIncreaseBet = (sym: JhandiSymbol, amountOverride?: number) => {
    if (isRolling || showResults) return;
    playClick();

    const increment = amountOverride || activeBetUnit;

    const totalWagersPlaced = totalBetAmount;
    if (totalWagersPlaced + increment > 500000) {
      alert("Maximum total bet allowed is 500,000 INR.");
      return;
    }

    // Check balance
    if (user.walletBalance < increment) {
      alert("Insufficient balance to place this bet!");
      return;
    }

    // Deduct balance and update bet
    const updatedUser = { ...user, walletBalance: user.walletBalance - increment };
    onUpdateUser(updatedUser);

    setBets((prev) => ({
      ...prev,
      [sym]: prev[sym] + increment
    }));
  };

  // Remove bet from symbol (Decrease)
  const handleDecreaseBet = (sym: JhandiSymbol, amountOverride?: number) => {
    if (isRolling || showResults) return;
    if (bets[sym] <= 0) return;
    playClick();

    const decrement = Math.min(amountOverride || activeBetUnit, bets[sym]);

    // Refund balance and update bet
    const updatedUser = { ...user, walletBalance: user.walletBalance + decrement };
    onUpdateUser(updatedUser);

    setBets((prev) => ({
      ...prev,
      [sym]: prev[sym] - decrement
    }));
  };

  // Clear all bets
  const handleClearBets = () => {
    if (isRolling || showResults) return;
    playClick();
    if (totalBetAmount === 0) return;

    // Refund bets back to user balance
    const updatedUser = { ...user, walletBalance: user.walletBalance + totalBetAmount };
    onUpdateUser(updatedUser);

    setBets({
      SIRIYA: 0,
      JHANDI: 0,
      LALPAN: 0,
      ETA: 0,
      KALAPAN: 0,
      MUNDA: 0
    });
  };

  // Repeat last bet pattern (Rebet)
  const handleRebet = () => {
    if (isRolling || showResults) return;
    if (!lastBets) return;

    const lastTotalBet = (Object.values(lastBets) as number[]).reduce((a, b) => a + b, 0);
    if (lastTotalBet === 0) return;

    if (lastTotalBet > 500000) {
      alert("Maximum total bet allowed is 500,000 INR.");
      return;
    }

    playClick();

    // Calculate refund from current active bets
    const currentTotalBet = (Object.values(bets) as number[]).reduce((a, b) => a + b, 0);
    const prospectiveBalance = user.walletBalance + currentTotalBet;

    if (prospectiveBalance < lastTotalBet) {
      alert("Insufficient balance to repeat the last bet!");
      return;
    }

    // Refund current bets and deduct last bets
    const updatedUser = { ...user, walletBalance: prospectiveBalance - lastTotalBet };
    onUpdateUser(updatedUser);

    setBets({ ...lastBets });
  };

  // Double current bets
  const handleDoubleBets = () => {
    if (isRolling || showResults) return;
    const currentTotalBet = (Object.values(bets) as number[]).reduce((a, b) => a + b, 0);
    if (currentTotalBet === 0) return;

    if (currentTotalBet * 2 > 500000) {
      alert("Maximum total bet allowed is 500,000 INR.");
      return;
    }

    if (user.walletBalance < currentTotalBet) {
      alert("Insufficient balance to double your current bets!");
      return;
    }

    playClick();

    // Deduct additional bet amount from wallet
    const updatedUser = { ...user, walletBalance: user.walletBalance - currentTotalBet };
    onUpdateUser(updatedUser);

    const doubledBets = { ...bets };
    Object.keys(doubledBets).forEach((sym) => {
      doubledBets[sym as JhandiSymbol] = doubledBets[sym as JhandiSymbol] * 2;
    });
    setBets(doubledBets);
  };

  // Roll Dice logic with admin outcomes integration
  const handleRollDice = () => {
    if (isRolling || showResults) return;
    const totalBet = (Object.values(bets) as number[]).reduce((a, b) => a + b, 0);

    // Disable start rolling without placing a bet
    if (totalBet === 0) return;

    playClick();
    setIsRolling(true);
    setLastRollMessage('Rolling 6 dice...');

    // Save last bet pattern for Rebet
    setLastBets({ ...bets });
    localStorage.setItem(`jhandi_munda_last_bets_${user.username}`, JSON.stringify(bets));

    // Fetch Admin outcome control setting (force_win, force_loss, standard)
    const localGameMode = localStorage.getItem('game_outcome_control_jhandi-munda') || 'standard';

    let finalRolls: JhandiSymbol[] = [];

    if (localGameMode === 'force_win') {
      // Find the symbol with the highest bet to make it win
      const sortedBets = (Object.entries(bets) as [JhandiSymbol, number][]).sort((a, b) => b[1] - a[1]);
      const winningSym = sortedBets[0][0] as JhandiSymbol;
      // Force 2 to 4 matches
      const forceCount = Math.floor(Math.random() * 3) + 2; 

      finalRolls = Array.from({ length: 6 }).map((_, idx) => {
        if (idx < forceCount) return winningSym;
        return SYMBOLS_LIST[Math.floor(Math.random() * 6)];
      });
    } else if (localGameMode === 'force_loss') {
      // Replace any rolled symbols on which the player bet with non-bet symbols
      const bettedOn = Object.keys(bets).filter(sym => bets[sym as JhandiSymbol] > 0) as JhandiSymbol[];
      const safeSymbols = SYMBOLS_LIST.filter(sym => !bettedOn.includes(sym));

      if (safeSymbols.length > 0) {
        finalRolls = Array.from({ length: 6 }).map(() => {
          // land on safely un-betted symbols
          return safeSymbols[Math.floor(Math.random() * safeSymbols.length)];
        });
      } else {
        finalRolls = Array.from({ length: 6 }).map(() => SYMBOLS_LIST[Math.floor(Math.random() * 6)]);
      }
    } else {
      // Purely fair distribution
      finalRolls = Array.from({ length: 6 }).map(() => SYMBOLS_LIST[Math.floor(Math.random() * 6)]);
    }

    // Instantly set target rolls so 3D components animate smoothly to them over 1.2s
    setDice(finalRolls);

    setTimeout(() => {
      // Count occurrences of each rolled symbol
      const counts: Record<JhandiSymbol, number> = {
        SIRIYA: 0, JHANDI: 0, LALPAN: 0, ETA: 0, KALAPAN: 0, MUNDA: 0
      };
      finalRolls.forEach(sym => {
        counts[sym] = (counts[sym] || 0) + 1;
      });
      setWinningCounts(counts);

      // New Jhandi Munda payout calculations:
      // - 1 Match: You Lose (Wager is lost)
      // - 2 Matches: Get your money + 2x (returns 3x your bet amount)
      // - 3 Matches: Get your bet amount + 3x (returns 4x your bet amount)
      // - 4 Matches: Get your bet amount + 4x (returns 5x your bet amount)
      // - 5 Matches: Get your bet amount + 5x (returns 6x your bet amount)
      // - 6 Matches: Get your bet amount + 6x (returns 7x your bet amount)
      let winSum = 0;
      Object.entries(bets).forEach(([sym, betAmount]) => {
        const matchCount = counts[sym as JhandiSymbol] || 0;
        const currentBet = betAmount as number;
        if (matchCount >= 2 && currentBet > 0) {
          // returns bet amount + matchCount * bet amount = (matchCount + 1) * bet amount
          winSum += currentBet * (matchCount + 1);
        }
      });

      const isWin = winSum > 0;

      // Update User Balance & transactions
      if (winSum > 0) {
        playWin();
        const updatedUser = { ...user, walletBalance: user.walletBalance + winSum };
        onUpdateUser(updatedUser);

        onAddTransaction({
          id: `tx-jm-${Date.now()}`,
          amount: winSum,
          type: 'win',
          description: `Won playing Jhandi Munda with matches!`,
          timestamp: new Date().toISOString(),
          status: 'SUCCESS'
        });

        setLastRollMessage(`Result: You Won ₹ ${winSum}`);
        setLastWinAmount(winSum);
      } else {
        if (totalBet > 0) {
          onAddTransaction({
            id: `tx-jm-${Date.now()}`,
            amount: -totalBet,
            type: 'bet',
            description: `Placed bets on Jhandi Munda`,
            timestamp: new Date().toISOString(),
            status: 'SUCCESS'
          });
          setLastRollMessage(`Result: You Lost`);
        } else {
          setLastRollMessage(`Result: Demo Roll Finished`);
        }
        setLastWinAmount(0);
      }

      // Prepend to Game History
      const now = new Date();
      const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      setHistory((prev) => [
        {
          id: `hist-${Date.now()}`,
          time: timeStr,
          outcome: totalBet === 0 ? 'Free Roll' : (isWin ? 'You Won' : 'You Lost'),
          amount: isWin ? winSum : totalBet,
          isWin: isWin
        },
        ...prev.slice(0, 4)
      ]);

      // Set last results history with rolled symbols
      setLastResults(finalRolls);

      // Reset bets and stop rolling states
      setBets({ SIRIYA: 0, JHANDI: 0, LALPAN: 0, ETA: 0, KALAPAN: 0, MUNDA: 0 });
      setIsRolling(false);
      setShowResults(true);

      // Automatically hide the results and allow new bets after 3 seconds
      setTimeout(() => {
        setShowResults(false);
        setWinningCounts({ SIRIYA: 0, JHANDI: 0, LALPAN: 0, ETA: 0, KALAPAN: 0, MUNDA: 0 });
        setLastRollMessage('Result: Ready to play!');
        setLastWinAmount(0);
      }, 3000);
    }, 6000);
  };

  return (
    <div className="w-full max-w-md mx-auto bg-[#0a4d2e] text-white select-none h-screen max-h-screen overflow-hidden flex flex-col justify-between font-sans shadow-2xl relative pb-0">
      {/* High-Fidelity Velvet/Suede organic fabric texture overlay (Micro-fibers) */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.38] pointer-events-none mix-blend-overlay z-0" xmlns="http://www.w3.org/2000/svg">
        <filter id="velvet-grain-filter">
          <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="4" result="noise" />
          <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.7 0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#velvet-grain-filter)" />
      </svg>
      
      {/* Organic Crushed Velvet pile/sheen folds texture (simulating the luxurious pattern of the uploaded red velvet image) */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.35] pointer-events-none mix-blend-overlay z-0" xmlns="http://www.w3.org/2000/svg">
        <filter id="velvet-folds-filter">
          <feTurbulence type="fractalNoise" baseFrequency="0.015" numOctaves="3" result="folds" />
          <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.9 0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#velvet-folds-filter)" />
      </svg>
      
      {/* Velvet pile/sheen simulation shading overlays */}
      <div className="absolute inset-0 pointer-events-none mix-blend-soft-light opacity-70 bg-gradient-to-tr from-black/60 via-transparent to-white/25 z-0" />
      <div className="absolute inset-0 pointer-events-none mix-blend-color-burn opacity-50 bg-[radial-gradient(circle_at_30%_20%,transparent_30%,rgba(0,0,0,0.85)_95%)] z-0" />
      <div className="absolute inset-0 pointer-events-none mix-blend-screen opacity-30 bg-[radial-gradient(circle_at_80%_70%,rgba(255,255,255,0.35)_0%,transparent_60%)] z-0" />

      {/* Floating Gold Particles (Drifting subtly) */}
      {stableParticles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-gradient-to-tr from-amber-300 via-yellow-400 to-amber-600 pointer-events-none z-0"
          style={{
            width: p.width,
            height: p.height,
            left: p.left,
            top: p.top,
            opacity: p.opacity,
          }}
          animate={{
            y: p.yAnim,
            x: p.xAnim,
            opacity: p.opacityAnim,
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            ease: "easeInOut",
            delay: p.delay,
          }}
        />
      ))}

      {/* Identical mirrored diagonal green felt layout lines and sidebar dot-texture */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" xmlns="http://www.w3.org/2000/svg">
        <defs>
          {/* Classic casino dot-dot felt pattern */}
          <pattern id="feltDotPattern" width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="6" cy="6" r="1.1" fill="#ffffff" opacity="0.22" />
          </pattern>
          
          {/* Responsive clipping paths for the left and right side regions outside the lines */}
          <clipPath id="leftSideClip" clipPathUnits="objectBoundingBox">
            <polygon points="0,0  0.15,0  0.15,0.25  -0.05,0.82  -0.05,1  0,1" />
          </clipPath>
          <clipPath id="rightSideClip" clipPathUnits="objectBoundingBox">
            <polygon points="1,0  0.85,0  0.85,0.25  1.05,0.82  1.05,1  1,1" />
          </clipPath>
        </defs>

        {/* Side regions filled with the dot-dot felt texture */}
        <rect width="100%" height="100%" fill="url(#feltDotPattern)" clipPath="url(#leftSideClip)" />
        <rect width="100%" height="100%" fill="url(#feltDotPattern)" clipPath="url(#rightSideClip)" />

        <line 
          x1="15%" 
          y1="25%" 
          x2="-5%" 
          y2="82%" 
          stroke="#052e1b" 
          strokeWidth="0.25"
          strokeLinecap="round"
        />
        <line 
          x1="85%" 
          y1="25%" 
          x2="105%" 
          y2="82%" 
          stroke="#052e1b" 
          strokeWidth="0.25"
          strokeLinecap="round"
        />
      </svg>

      <style>{`
        .cube-viewport {
          perspective: 400px;
          width: 44px;
          height: 44px;
        }
        @media (min-width: 375px) {
          .cube-viewport {
            width: 52px;
            height: 52px;
          }
        }
        .cube-3d {
          position: relative;
          width: 100%;
          height: 100%;
          transform-style: preserve-3d;
        }
        .cube-face {
          position: absolute;
          width: 100%;
          height: 100%;
          background: #FAF7F0;
          border: 2.5px solid #d4d4d8;
          border-radius: 0px;
          box-shadow: inset 0 2px 4px rgba(255,255,255,0.85), 0 3px 6px rgba(0,0,0,0.6);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 3px;
          backface-visibility: hidden;
        }
        /* translateZ calculations based on responsive widths */
        .face-front  { transform: rotateY(0deg) translateZ(22px); }
        .face-back   { transform: rotateY(180deg) translateZ(22px); }
        .face-left   { transform: rotateY(-90deg) translateZ(22px); }
        .face-right  { transform: rotateY(90deg) translateZ(22px); }
        .face-top    { transform: rotateX(90deg) translateZ(22px); }
        .face-bottom { transform: rotateX(-90deg) translateZ(22px); }
 
        @media (min-width: 375px) {
          .face-front  { transform: rotateY(0deg) translateZ(26px); }
          .face-back   { transform: rotateY(180deg) translateZ(26px); }
          .face-left   { transform: rotateY(-90deg) translateZ(26px); }
          .face-right  { transform: rotateY(90deg) translateZ(26px); }
          .face-top    { transform: rotateX(90deg) translateZ(26px); }
          .face-bottom { transform: rotateX(-90deg) translateZ(26px); }
        }
      `}</style>
           {/* 1. HUD CONTROLS (No header block, no titles, simple transparent floating row) */}
      <div className="w-full px-4 pt-3 pb-1 flex items-center justify-between relative z-30 font-sans">
        
        {/* Compact Back Button */}
        <button 
          onClick={onClose}
          className="p-1 text-white transition-all active:scale-90 cursor-pointer hover:text-amber-500"
        >
          <ArrowLeft className="w-5 h-5 text-amber-500" />
        </button>

        {/* Minimal Wallet Adjuster */}
        <div className="flex flex-col items-end relative z-20">
          <div 
            onClick={() => {
              playClick();
              setCustomBalanceInput(user.walletBalance.toString());
              setShowBalanceAdjuster(!showBalanceAdjuster);
            }}
            className="py-1 flex items-center gap-2 cursor-pointer active:scale-95 transition-all"
          >
            <div className="flex flex-col items-start leading-none">
              <span className="text-[12px] font-black text-yellow-500">₹{user.walletBalance.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
          </div>

          {/* Premium Balance Adjuster Dropdown */}
          {showBalanceAdjuster && (
            <div className="absolute right-0 top-11 z-50 w-64 bg-[#141414]/95 backdrop-blur-md border border-zinc-800 rounded-xl p-3.5 shadow-[0_12px_36px_rgba(0,0,0,0.95)] animate-fadeIn">
              <p className="text-[10px] font-sans font-extrabold text-amber-500 tracking-wider uppercase mb-2 border-b border-zinc-800 pb-1">Adjust Wallet Balance</p>
              
              <div className="flex items-center gap-2 mb-2">
                <span className="text-zinc-500 font-bold text-xs">₹</span>
                <input
                  type="number"
                  value={customBalanceInput}
                  onChange={(e) => setCustomBalanceInput(e.target.value)}
                  placeholder="Enter balance"
                  className="flex-1 bg-black border border-zinc-800 rounded px-2 py-1 text-xs text-white font-bold text-yellow-400 focus:outline-none focus:border-amber-500"
                />
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    playClick();
                    const newBalance = parseFloat(customBalanceInput);
                    if (!isNaN(newBalance) && newBalance >= 0) {
                      onUpdateUser({ ...user, walletBalance: newBalance });
                      setShowBalanceAdjuster(false);
                    } else {
                      alert("Please enter a valid positive number");
                    }
                  }}
                  className="bg-gradient-to-b from-amber-400 to-yellow-500 text-black font-black text-[10px] px-2.5 py-1.5 rounded uppercase hover:brightness-110 transition-all active:scale-95"
                >
                  Set
                </button>
              </div>

              {/* Presets */}
              <div className="grid grid-cols-2 gap-1.5 text-[9px] font-black">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    playClick();
                    const amount = 10000;
                    onUpdateUser({ ...user, walletBalance: user.walletBalance + amount });
                    setCustomBalanceInput((user.walletBalance + amount).toString());
                  }}
                  className="bg-black/60 hover:bg-zinc-800 border border-zinc-800 text-green-400 py-1 rounded transition-all"
                >
                  + ₹10,000
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    playClick();
                    const amount = 50000;
                    onUpdateUser({ ...user, walletBalance: user.walletBalance + amount });
                    setCustomBalanceInput((user.walletBalance + amount).toString());
                  }}
                  className="bg-black/60 hover:bg-zinc-800 border border-zinc-800 text-green-400 py-1 rounded transition-all"
                >
                  + ₹50,000
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    playClick();
                    const amount = 100000;
                    onUpdateUser({ ...user, walletBalance: user.walletBalance + amount });
                    setCustomBalanceInput((user.walletBalance + amount).toString());
                  }}
                  className="bg-black/60 hover:bg-zinc-800 border border-zinc-800 text-green-400 py-1 rounded transition-all"
                >
                  + ₹1,00,000
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    playClick();
                    onUpdateUser({ ...user, walletBalance: 10000 });
                    setCustomBalanceInput("10000");
                  }}
                  className="bg-black/60 hover:bg-zinc-900 border border-zinc-800 text-rose-400 py-1 rounded transition-all"
                >
                  Reset (10K)
                </button>
              </div>

              <div className="mt-2.5 flex justify-end">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowBalanceAdjuster(false);
                  }}
                  className="text-[9px] text-zinc-400 hover:text-white uppercase font-bold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
 
      {/* Main Content Areas based on tabs */}
      <div className="flex-1 px-3 flex flex-col justify-start overflow-y-auto min-h-0 relative z-10">
 
        {activeTab === 'rules' && (
          <div className="bg-black/85 backdrop-blur-md border border-[#D4AF37] rounded-xl p-4 text-sm leading-relaxed mt-2 animate-fadeIn relative shadow-2xl">
            <button 
              onClick={() => setActiveTab('play')}
              className="absolute top-3.5 right-3.5 text-zinc-400 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-sans text-amber-500 text-base font-extrabold mb-2.5 border-b border-zinc-800 pb-1.5 uppercase tracking-wider">Game Instructions</h3>
            <p className="mb-2 text-zinc-300 text-xs">
              Jhandi Munda is a traditional Indian & Nepali street game of chance. It is played with six 6-sided dice containing unique ancient symbols:
            </p>
            <ul className="list-disc list-inside space-y-1.5 text-zinc-300 mb-3 text-[11px]">
              <li><strong className="text-yellow-400">Siriya:</strong> Represented by concentric stacked rings.</li>
              <li><strong className="text-yellow-400">Jhandi:</strong> The red/black dual flag rotated.</li>
              <li><strong className="text-yellow-400">Lalpan:</strong> The red heart leaf with veins.</li>
              <li><strong className="text-yellow-400">Eta:</strong> The red diamond target with corner clubs.</li>
              <li><strong className="text-yellow-400">Kalapan:</strong> The black spade with base eyes.</li>
              <li><strong className="text-yellow-400">Munda:</strong> The face symbol wearing a cap.</li>
            </ul>
            <h4 className="font-sans font-extrabold text-amber-500 text-xs mb-1 uppercase tracking-wider">Payout Rules:</h4>
            <ul className="list-decimal list-inside space-y-1 text-zinc-300 text-[11px]">
              <li>1 matching die: <span className="text-red-400">No Win (You Lose your bet)</span></li>
              <li>2 matching dice: <span className="text-green-400">Gets Bet + 2x Win (3x total payout)</span></li>
              <li>3 matching dice: <span className="text-green-400">Gets Bet + 3x Win (4x total payout)</span></li>
              <li>4 matching dice: <span className="text-green-400">Gets Bet + 4x Win (5x total payout)</span></li>
              <li>5 matching dice: <span className="text-green-400">Gets Bet + 5x Win (6x total payout)</span></li>
              <li>6 matching dice: <span className="text-green-400">Gets Bet + 6x Win (7x total payout)</span></li>
            </ul>
          </div>
        )}
 
        {activeTab === 'history' && (
          <div className="bg-black/85 backdrop-blur-md border border-[#D4AF37] rounded-xl p-4 mt-2 animate-fadeIn relative shadow-2xl">
            <button 
              onClick={() => setActiveTab('play')}
              className="absolute top-3.5 right-3.5 text-zinc-400 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-sans text-amber-500 text-base font-extrabold mb-3 border-b border-zinc-800 pb-1.5 uppercase tracking-wider">Detailed Statistics</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-[10px] text-zinc-400 border-b border-zinc-800 pb-1.5 mb-1.5 font-bold uppercase tracking-wider">
                <span>TIME</span>
                <span>OUTCOME</span>
                <span>AMOUNT</span>
              </div>
              {history.map((h) => (
                <div key={h.id} className="flex justify-between items-center text-xs py-1 border-b border-zinc-900/40">
                  <span className="text-zinc-400 font-mono">{h.time}</span>
                  <span className={h.isWin ? 'text-green-500 font-bold' : 'text-rose-500 font-bold'}>{h.outcome}</span>
                  <span className={h.isWin ? 'text-green-500 font-bold' : 'text-rose-500 font-bold'}>
                    {h.isWin ? `+₹${h.amount.toLocaleString()}` : `-₹${h.amount.toLocaleString()}`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
 
        {activeTab === 'profile' && (
          <div className="bg-black/85 backdrop-blur-md border border-[#D4AF37] rounded-xl p-4 mt-2 animate-fadeIn relative shadow-2xl">
            <button 
              onClick={() => setActiveTab('play')}
              className="absolute top-3.5 right-3.5 text-zinc-400 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-sans text-amber-500 text-base font-extrabold mb-3 border-b border-zinc-800 pb-1.5 uppercase tracking-wider">Profile Summary</h3>
            <div className="flex items-center gap-3.5 py-2.5">
              <div className="w-12 h-12 rounded-full bg-[#1A1A1A] border-2 border-zinc-800 flex items-center justify-center text-amber-500 shadow-inner">
                <User className="w-6 h-6" />
              </div>
              <div>
                <p className="font-sans font-extrabold text-sm text-yellow-500 uppercase tracking-wide">{user.username}</p>
                <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Level 4 Elite Player</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-2 text-xs">
              <div className="bg-black/60 p-2.5 rounded-xl border border-zinc-800">
                <p className="text-zinc-500 font-bold">Total Bets Placed</p>
                <p className="text-yellow-500 font-black mt-0.5">₹4,820.00</p>
              </div>
              <div className="bg-black/60 p-2.5 rounded-xl border border-zinc-800">
                <p className="text-zinc-500 font-bold">Wins Count</p>
                <p className="text-green-500 font-extrabold mt-0.5 font-sans">82 Games</p>
              </div>
            </div>
          </div>
        )}
 
        {activeTab === 'play' && (
          <>
            {/* 4. PREMIUM OVAL CASINO TABLE INTEGRATED ON FULL-SCREEN FELT */}
            <div 
              className="relative w-full mt-2 shrink-0 flex flex-col items-center justify-center"
            >

              {/* 3D Roller Centerpiece integrated on the table felt */}
              <div className="w-full relative z-10 mb-4">
                <PremiumRoller3D dice={dice} isRolling={isRolling} />
              </div>

              {/* Spacer occupying 9% of the screen height (reduced by 40% from 15%) */}
              <div style={{ height: '9vh' }} className="w-full shrink-0" />

              {/* High-fidelity, premium styled BET label */}
              <div className="relative z-10 mb-3.5 flex items-center justify-center gap-3">
                <div className="h-[1px] w-12 bg-gradient-to-r from-transparent via-amber-500/35 to-amber-500/80"></div>
                <span className="font-sans font-black text-sm uppercase tracking-[0.35em] text-[#D4AF37] drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">BET</span>
                <div className="h-[1px] w-12 bg-gradient-to-l from-transparent via-amber-500/35 to-amber-500/80"></div>
              </div>

              {/* 3D Result Overlay (Fixed, taken completely out of document layout flow so board never shifts!) */}
              <AnimatePresence>
                {showResults && (
                  <div 
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm cursor-pointer select-none"
                    onClick={() => {
                      playClick();
                      setShowResults(false);
                      setWinningCounts({ SIRIYA: 0, JHANDI: 0, LALPAN: 0, ETA: 0, KALAPAN: 0, MUNDA: 0 });
                      setLastRollMessage('Result: Ready to play!');
                      setLastWinAmount(0);
                    }}
                  >
                    {/* Outer popping 3D container with a magnificent spring zoom-in effect */}
                    <motion.div
                      initial={{ scale: 0.3, y: 100, rotate: -5, opacity: 0 }}
                      animate={{ 
                        scale: 1, 
                        y: 0, 
                        rotate: 0, 
                        opacity: 1 
                      }}
                      exit={{ scale: 0.4, y: 50, opacity: 0, transition: { duration: 0.2 } }}
                      transition={{ 
                        type: "spring",
                        damping: 12,
                        stiffness: 150,
                        mass: 0.8
                      }}
                      className={`relative w-full max-w-[320px] rounded-3xl p-6 text-center flex flex-col items-center justify-center border-2 shadow-[0_24px_60px_rgba(0,0,0,0.85)] ${
                        lastWinAmount > 0
                          ? 'bg-gradient-to-b from-[#1c1404] via-[#2a1e06] to-[#0a0701] border-[#f59e0b] shadow-amber-500/20'
                          : 'bg-gradient-to-b from-[#111115] via-[#1a1a24] to-[#08080a] border-zinc-700 shadow-black'
                      }`}
                    >
                      {/* Glowing radial highlight behind the result */}
                      <div className={`absolute inset-0 rounded-[22px] pointer-events-none opacity-30 mix-blend-screen bg-[radial-gradient(circle_at_center,var(--tw-gradient-stops))] ${
                        lastWinAmount > 0
                          ? 'from-amber-400 via-transparent to-transparent'
                          : 'from-zinc-500 via-transparent to-transparent'
                      }`} />

                      {lastWinAmount > 0 ? (
                        <>
                          {/* Winner's Crown or Trophy Icon */}
                          <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-400/30 flex items-center justify-center mb-4.5 animate-bounce shadow-[0_0_15px_rgba(245,158,11,0.2)]">
                            <Trophy className="w-8 h-8 text-amber-400" />
                          </div>

                          {/* Title text */}
                          <span className="text-[11px] font-black tracking-[0.3em] uppercase text-amber-400 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] leading-none">
                            CONGRATULATIONS
                          </span>

                          {/* The Large Amount Popping Out */}
                          <h2 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-b from-amber-200 via-yellow-400 to-amber-600 font-sans tracking-wide drop-shadow-[0_4px_8px_rgba(0,0,0,0.7)] mt-3 mb-1">
                            YOU WON!
                          </h2>

                          <div className="text-2xl font-mono font-black text-yellow-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.6)] flex items-center justify-center gap-1">
                            ₹{lastWinAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </div>

                          {/* Sparkles / details */}
                          <p className="text-[10px] text-zinc-400 font-bold tracking-wider mt-4 opacity-80 uppercase">
                            Tap anywhere to continue
                          </p>
                        </>
                      ) : (
                        <>
                          {/* Lost / Sad Smiley or face icon */}
                          <div className="w-16 h-16 rounded-full bg-zinc-800/50 border border-zinc-700/50 flex items-center justify-center mb-4.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.4)]">
                            <XCircle className="w-8 h-8 text-zinc-400" />
                          </div>

                          {/* Title text */}
                          <span className="text-[11px] font-extrabold tracking-[0.25em] uppercase text-zinc-400 leading-none">
                            ROUND FINISHED
                          </span>

                          {/* Popping text */}
                          <h2 className="text-xl font-extrabold text-zinc-200 font-sans tracking-wide mt-3 mb-1">
                            Better Luck Next Time!
                          </h2>

                          <p className="text-[10px] text-zinc-500 font-bold mt-1.5 leading-relaxed max-w-[200px]">
                            Your bets did not hit 2 or more matching symbols this round.
                          </p>

                          <p className="text-[10px] text-zinc-500 font-bold tracking-wider mt-5 opacity-80 uppercase">
                            Tap anywhere to try again
                          </p>
                        </>
                      )}
                    </motion.div>
                  </div>
                )}
              </AnimatePresence>

              {/* Centered 3x2 Grid (enlarged by 20% for excellent visibility and alignment!) */}
              <div className="w-full relative z-10 px-2 xs:px-3">
                <div className={`w-full flex justify-center transition-all duration-300 ${
                  (isRolling || showResults) ? 'opacity-80 pointer-events-none' : 'opacity-100'
                }`}>
                  <div className="relative grid grid-cols-3 gap-1.5 w-full max-w-[264px] xs:max-w-[288px] md:max-w-[312px]">
                    {['SIRIYA', 'JHANDI', 'LALPAN', 'ETA', 'MUNDA', 'KALAPAN'].map((symKey) => {
                      const sym = symKey as JhandiSymbol;
                      const betOnThis = bets[sym];
                      const hasRolledCount = winningCounts[sym] || 0;
                      const isWinningGlow = hasRolledCount >= 2 && showResults;

                      return (
                        <div 
                          key={sym}
                          onClick={() => handleIncreaseBet(sym, activeBetUnit)}
                          className={`relative aspect-square w-full flex flex-col items-center justify-center rounded-lg border transition-all duration-300 cursor-pointer overflow-hidden group select-none hover:-translate-y-0.5 ${
                            isWinningGlow 
                              ? 'border-[1.5px] border-amber-500 bg-[#FAF7F0] shadow-[0_0_10px_rgba(255,226,89,0.35)]' 
                              : 'border border-zinc-400/40 bg-[#FAF7F0] shadow-[0_4px_8px_rgba(0,0,0,0.4)] hover:scale-[1.03] active:scale-[0.97]'
                          }`}
                        >
                          {/* Paper Texture Overlay for Ceramic feel */}
                          <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#111_1.5px,transparent_1.5px)] [background-size:12px_12px]" />

                          {/* Glass Shimmer Highlight */}
                          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/35 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out pointer-events-none" />

                          {/* Minus button in top-left corner */}
                          {betOnThis > 0 && (
                            <button
                              type="button"
                              onClick={(e) => {
                                  e.stopPropagation();
                                  handleDecreaseBet(sym, activeBetUnit);
                              }}
                              disabled={isRolling || showResults}
                              className="absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center text-[9px] font-black z-20 cursor-pointer active:scale-90 transition-all shadow shadow-black/40 border border-white/20 leading-none"
                              title="Reduce Bet"
                            >
                              -
                            </button>
                          )}

                          {/* Winning roll multiplier badge */}
                          {hasRolledCount > 0 && showResults && (
                            <div className={`absolute top-0.5 right-0.5 text-[7px] font-black rounded-full px-1 py-0.5 flex items-center justify-center border z-20 shadow-sm leading-none ${
                              hasRolledCount >= 2 
                                ? 'bg-gradient-to-r from-yellow-400 to-amber-500 text-black border-black/30 font-black' 
                                : 'bg-zinc-800 text-zinc-300 border-zinc-700/50 font-bold'
                            }`}>
                              {hasRolledCount}x
                            </div>
                          )}

                          {/* Icon Container occupying ~72% height to keep it smaller and perfectly centered */}
                          <div className="w-[72%] h-[72%] flex items-center justify-center filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.22)] transition-transform duration-300 group-hover:scale-[1.04]">
                            <RenderSymbol symbol={sym} lightBg={true} />
                          </div>

                          {/* Active wagered badge (Black glass with Gold outline style) */}
                          {betOnThis > 0 && (
                            <div className="absolute bottom-0.5 px-1 py-0.5 bg-black/90 border border-[#D4AF37]/50 text-[7px] xs:text-[7.5px] font-mono text-yellow-400 font-bold rounded-full shadow flex items-center gap-0.5 z-10 leading-none">
                              ₹{betOnThis.toLocaleString()}
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {/* REBET / REPEAT LAST BET and DOUBLE (2X) BUTTONS */}
                    <div className="absolute right-[-48px] xs:right-[-54px] md:right-[-62px] bottom-[3%] flex flex-col items-center gap-2.5 xs:gap-3 pointer-events-auto">
                      {/* REBET BUTTON */}
                      <div className="flex flex-col items-center">
                        <button
                          type="button"
                          disabled={isRolling || showResults || !lastBets}
                          onClick={handleRebet}
                          className={`w-[34px] h-[34px] xs:w-[38px] xs:h-[38px] rounded-full border flex items-center justify-center shadow-lg transition-all duration-300 active:scale-90 ${
                            !lastBets
                              ? 'bg-zinc-950/60 border-zinc-800 text-zinc-600 cursor-not-allowed opacity-40'
                              : 'bg-gradient-to-b from-amber-400 to-amber-600 border-amber-300 text-black hover:brightness-110 shadow-amber-500/15 cursor-pointer hover:rotate-45'
                          }`}
                          title="Repeat Last Bet"
                        >
                          <RotateCw className="w-3.5 h-3.5 xs:w-4 h-4 stroke-[2.5]" />
                        </button>
                        <span className="text-[7px] xs:text-[7.5px] font-sans font-black text-amber-500/80 uppercase tracking-widest mt-1 text-center select-none leading-none">
                          REBET
                        </span>
                      </div>

                      {/* DOUBLE (2x) BUTTON */}
                      <div className="flex flex-col items-center">
                        <button
                          type="button"
                          disabled={isRolling || showResults || totalBetAmount === 0}
                          onClick={handleDoubleBets}
                          className={`w-[34px] h-[34px] xs:w-[38px] xs:h-[38px] rounded-full border flex items-center justify-center shadow-lg transition-all duration-300 active:scale-90 ${
                            totalBetAmount === 0 || isRolling || showResults
                              ? 'bg-zinc-950/60 border-zinc-800 text-zinc-600 cursor-not-allowed opacity-40'
                              : 'bg-gradient-to-b from-rose-500 to-rose-700 border-rose-400 text-white hover:brightness-115 shadow-rose-500/15 cursor-pointer hover:scale-105'
                          }`}
                          title="Double current bet"
                        >
                          <span className="text-[10px] xs:text-[11px] font-black leading-none text-white tracking-tighter">2X</span>
                        </button>
                        <span className="text-[7px] xs:text-[7.5px] font-sans font-black text-[#f43f5e] uppercase tracking-widest mt-1 text-center select-none leading-none">
                          DOUBLE
                        </span>
                      </div>
                    </div>

                  </div>
                </div>
              </div>

            </div>
 
            {/* 6. CONTROL BUTTONS & COUNTDOWN */}
            <div className="grid grid-cols-12 gap-2 mt-8 xs:mt-10 md:mt-12 items-stretch shrink-0 font-sans">
              
              {/* TOTAL BET PANEL (Click to Clear Bets when active) */}
              <button
                disabled={isRolling || totalBetAmount === 0 || showResults}
                onClick={handleClearBets}
                className={`col-span-3 bg-gradient-to-b from-zinc-900 to-zinc-950 border border-zinc-800 rounded-xl p-1.5 flex flex-col justify-center text-center shadow-lg relative overflow-hidden transition-all duration-300 active:scale-95 group ${
                  totalBetAmount > 0 && !isRolling && !showResults ? 'cursor-pointer hover:border-rose-500/30' : 'cursor-default'
                }`}
                title={totalBetAmount > 0 ? "Click to clear all bets" : ""}
              >
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.03] to-transparent pointer-events-none" />
                <span className="text-[7px] text-[#A3A3A3] font-sans font-bold tracking-widest leading-none uppercase flex items-center justify-center gap-0.5 group-hover:text-rose-400 transition-colors">
                  TOTAL {totalBetAmount > 0 && !isRolling && !showResults && <Trash2 className="w-2 h-2 text-rose-500 inline" />}
                </span>
                <span className="text-[12px] font-black text-yellow-500 mt-1 font-mono tracking-tight group-hover:text-rose-400 transition-colors">
                  ₹{totalBetAmount.toLocaleString()}
                </span>
              </button>
 
              {/* PLACE BETS BUTTON */}
              <div className="col-span-6 flex items-center justify-center">
                {/* Outer premium 3D bezel casing */}
                <div className="p-1.5 rounded-full bg-gradient-to-b from-zinc-800 to-zinc-950 border border-zinc-700/60 shadow-[0_4px_10px_rgba(0,0,0,0.8),inset_0_1.5px_3px_rgba(255,255,255,0.1)] flex items-center justify-center">
                  <button
                    onClick={handleRollDice}
                    disabled={isRolling || totalBetAmount === 0 || showResults}
                    className={`relative rounded-full w-[64px] h-[64px] xs:w-[74px] xs:h-[74px] flex flex-col items-center justify-center font-sans font-black transition-all duration-150 cursor-pointer select-none ${
                      (isRolling || totalBetAmount === 0 || showResults)
                        ? 'bg-zinc-900 border-t border-zinc-800 text-zinc-600 shadow-[inset_0_4px_8px_rgba(0,0,0,0.8)] cursor-not-allowed opacity-50 translate-y-[1px]'
                        : 'bg-gradient-to-b from-emerald-400 via-emerald-500 to-emerald-600 text-white shadow-[0_5px_0_#064e3b,0_8px_16px_rgba(0,0,0,0.55),inset_0_2px_4px_rgba(255,255,255,0.45)] hover:brightness-110 active:translate-y-[4px] active:shadow-[0_1px_0_#064e3b,0_2px_4px_rgba(0,0,0,0.4)]'
                    }`}
                    style={{
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                    }}
                  >
                    {/* Subtle glossy glaze overlay */}
                    <div className="absolute inset-1 rounded-full bg-gradient-to-tr from-white/0 via-white/10 to-white/20 pointer-events-none mix-blend-overlay" />
                    
                    {/* Glowing core when active */}
                    {!(isRolling || totalBetAmount === 0 || showResults) && (
                      <div className="absolute inset-2 rounded-full bg-emerald-400/20 blur-md animate-pulse pointer-events-none" />
                    )}

                    <span className="text-[10px] xs:text-[11px] font-black tracking-wider uppercase leading-none drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">START</span>
                    <span className="text-[10px] xs:text-[11px] font-black tracking-wider uppercase leading-none mt-0.5 drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]">ROLL</span>
                    
                    <span className="text-[6px] xs:text-[6.5px] font-extrabold opacity-80 mt-1 uppercase tracking-wide px-1 text-center truncate max-w-full leading-none drop-shadow-[0_1px_1px_rgba(0,0,0,0.5)]">
                      {isRolling ? 'ROLLING' : (showResults ? 'RESULTS' : (totalBetAmount === 0 ? 'BET FIRST' : 'TAP TO PLAY'))}
                    </span>
                  </button>
                </div>
              </div>
 
              {/* CHIP SELECTOR BUTTON (Collapsible list showing active chip) */}
              <div className="col-span-3 relative">
                <button
                  type="button"
                  onClick={() => {
                    if (!isRolling && !showResults) {
                      playClick();
                      setIsChipMenuOpen(!isChipMenuOpen);
                    }
                  }}
                  disabled={isRolling || showResults}
                  className={`w-full h-full border rounded-xl py-1 px-1 flex flex-col items-center justify-center text-center transition-all duration-300 active:scale-95 cursor-pointer group ${
                    isChipMenuOpen
                      ? 'bg-amber-950/40 border-amber-500/80 text-yellow-400'
                      : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700 text-zinc-300'
                  }`}
                >
                  <div className="scale-[0.8] origin-center -mb-1 select-none pointer-events-none">
                    <CasinoChip
                      value={activeBetUnit}
                      active={true}
                      onClick={() => {}}
                    />
                  </div>
                  <span className="text-[7.5px] font-sans font-black uppercase tracking-wider leading-none mt-1">
                    CHIP
                  </span>
                </button>

                {/* Collapsible Chips list popping up above the button */}
                <AnimatePresence>
                  {isChipMenuOpen && (
                    <>
                      {/* Clicking anywhere else closes it */}
                      <div 
                        className="fixed inset-0 z-40 cursor-default"
                        onClick={() => setIsChipMenuOpen(false)}
                      />
                      <motion.div
                        initial={{ opacity: 0, scale: 0.85, y: 15 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.85, y: 15 }}
                        transition={{ type: "spring", stiffness: 500, damping: 28 }}
                        className="absolute bottom-[115%] right-0 z-50 bg-black/95 border border-zinc-800 rounded-2xl p-2 flex flex-col gap-2 shadow-[0_12px_28px_rgba(0,0,0,0.9),_0_0_1px_rgba(255,255,255,0.2)] backdrop-blur-md min-w-[75px] items-center"
                      >
                        <div className="text-[7px] text-zinc-500 font-bold uppercase tracking-wider select-none mb-0.5">CHIPS</div>
                        {[3, 10, 50, 100, 500, 1000, 5000, 10000, 50000, 500000].map((chip) => (
                          <div
                            key={chip}
                            className={`transition-all duration-200 hover:scale-[1.12] active:scale-95 cursor-pointer p-0.5 rounded-full ${
                              activeBetUnit === chip ? 'bg-amber-500/20 ring-1 ring-amber-500/60' : 'hover:bg-zinc-800/50'
                            }`}
                            onClick={() => {
                              playClick();
                              setActiveBetUnit(chip);
                              setIsChipMenuOpen(false);
                            }}
                          >
                            <CasinoChip
                              value={chip}
                              active={activeBetUnit === chip}
                              onClick={() => {}}
                            />
                          </div>
                        ))}
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
 
            </div>
 

 
            {/* 8. MINI HISTORY LOG - FULL WIDTH BELOW LAST RESULTS */}
            <div className="bg-gradient-to-b from-black/85 to-zinc-950/95 border border-zinc-800/80 rounded-2xl p-3 flex flex-col justify-between shadow-[inset_0_1px_2px_rgba(255,255,255,0.05),0_8px_16px_rgba(0,0,0,0.6)] mt-2.5 mb-4 shrink-0 font-sans">
              <div className="flex items-center justify-between border-b border-zinc-800/80 pb-1.5 px-1 mb-2">
                <span className="text-[9px] font-sans font-extrabold text-amber-500 uppercase tracking-widest flex items-center gap-1.5">
                  <span className="text-zinc-500">⏳</span>
                  RECENT GAME HISTORY
                </span>
                <button 
                  onClick={() => { playClick(); setActiveTab('history'); }}
                  className="text-[9px] text-yellow-500 font-sans font-extrabold hover:underline tracking-wider uppercase"
                >
                  View All History
                </button>
              </div>
 
              <div className="grid grid-cols-3 gap-2">
                {history.slice(0, 3).map((h, idx) => (
                  <div key={idx} className="bg-black/60 rounded-lg p-2 border border-zinc-800/50 flex flex-col items-center justify-center text-center shadow-sm">
                    <span className="text-[8px] text-zinc-500 font-bold">{h.time}</span>
                    <span className={`text-[9px] font-black mt-1 ${h.isWin ? 'text-green-400' : 'text-rose-500'}`}>
                      {h.outcome}
                    </span>
                    <span className={`text-[10px] font-mono font-black mt-0.5 ${h.isWin ? 'text-green-400' : 'text-rose-400'}`}>
                      {h.isWin ? `+₹${h.amount.toLocaleString()}` : `-₹${h.amount.toLocaleString()}`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
 
      </div>
 
    </div>
  );
}
