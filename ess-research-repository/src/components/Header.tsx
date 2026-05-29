/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Shield, ShieldCheck, LogIn, LogOut, Key, User } from 'lucide-react';

export function ElizabethSetonSchoolLogo({ className = "w-12 h-12" }: { className?: string }) {
  const [imageError, setImageError] = useState(false);

  if (!imageError) {
    return (
      <img
        src="/logo.png"
        className={`${className} object-contain`}
        alt="Elizabeth Seton School Logo"
        onError={() => setImageError(true)}
        referrerPolicy="no-referrer"
      />
    );
  }

  return (
    <svg className={className} viewBox="0 0 500 500" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Outer circular layout */}
      <circle cx="250" cy="230" r="160" stroke="#065d03" strokeWidth="12" fill="#ffffff" />
      <circle cx="250" cy="230" r="140" stroke="#facc15" strokeWidth="4" />
      
      {/* Arched text at top */}
      <path id="textPathTop" d="M 115 230 A 135 135 0 0 1 385 230" fill="none" />
      <text className="font-sans font-bold" fill="#065d03" fontSize="28" letterSpacing="4">
        <textPath href="#textPathTop" startOffset="50%" textAnchor="middle">
          ELIZABETH SETON
        </textPath>
      </text>

      {/* Internal Symbol: Double bird with crown/wings in middle */}
      <g transform="translate(150, 155) scale(1.15)">
        {/* Double Bird / Wings Shape */}
        <path d="M 15 45 C 5 15, 75 5, 75 45 C 75 5, 145 15, 135 45 C 135 65, 105 85, 75 85 C 45 85, 15 65, 15 45 Z" stroke="#065d03" strokeWidth="6" fill="#f1fbf0" />
        <path d="M 40 35 C 30 10, 60 5, 75 30 C 90 5, 120 10, 110 35 C 105 50, 90 65, 75 65 C 60 65, 45 50, 40 35 Z" fill="#065d03" />
        {/* Gold inner emblem */}
        <circle cx="75" cy="40" r="9" fill="#facc15" />
      </g>

      {/* MCMLXXV banner inside bottom of circle */}
      <rect x="190" y="315" width="120" height="26" rx="13" fill="#facc15" />
      <text x="250" y="333" fill="#065d03" fontSize="14" fontWeight="950" fontFamily="monospace" textAnchor="middle">
        MCMLXXV
      </text>

      {/* Styled lower Ribbon for A CATHOLIC SECTARIAN SCHOOL */}
      <path d="M 40 370 Q 250 435 460 370 L 440 425 Q 250 490 60 425 Z" fill="#ffffff" stroke="#065d03" strokeWidth="6" />
      <path d="M 45 375 Q 250 440 455 375 L 435 420 Q 250 480 65 420 Z" fill="#065d03" />
      
      {/* Ribbon Arched Text */}
      <path id="textPathBottom" d="M 60 415 Q 250 475 440 415" fill="none" />
      <text fill="#ffffff" fontSize="17" fontWeight="bold" fontFamily="sans-serif" letterSpacing="1">
        <textPath href="#textPathBottom" startOffset="50%" textAnchor="middle">
          A CATHOLIC SECTARIAN SCHOOL
        </textPath>
      </text>
    </svg>
  );
}

interface HeaderProps {
  isAdmin: boolean;
  onToggleAdmin: (admin: boolean) => void;
}

export default function Header({ isAdmin, onToggleAdmin }: HeaderProps) {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim().toLowerCase() === 'seton.research@ess.edu.ph' && password === 'Essresearch.1975') {
      onToggleAdmin(true);
      setShowLoginModal(false);
      setErrorMsg('');
    } else {
      setErrorMsg('Invalid email or password. Please use authorized administrator credentials.');
    }
  };

  const handleLogout = () => {
    onToggleAdmin(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      {/* Top green/gold micro bar */}
      <div className="bg-[#065d03] h-1 w-full" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Logo Title Section - TWO LINES */}
          <div className="flex items-center gap-3 min-w-0">
            <ElizabethSetonSchoolLogo className="w-13 h-13 flex-shrink-0" />
            <div className="min-w-0 flex flex-col justify-center -space-y-0.5">
              <span className="font-sans text-xs sm:text-[11px] font-bold tracking-widest text-slate-500 uppercase leading-none">
                Elizabeth Seton School
              </span>
              <h1 className="text-lg sm:text-xl md:text-2xl font-extrabold tracking-tight text-[#065d03] mt-0 leading-none pt-0.5" style={{ fontFamily: 'Georgia, serif' }}>
                Research Repository
              </h1>
            </div>
          </div>

          {/* Log In Option Instead of Counters/Metrics */}
          <div className="flex items-center gap-3">
            {isAdmin ? (
              <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-150 rounded-xl px-3 py-1.5 animate-fade-in">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-semibold text-emerald-800 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Academic Administrator Portal
                  </span>
                </div>
                <div className="h-4 w-px bg-emerald-200" />
                <button
                  onClick={handleLogout}
                  className="text-xs font-bold text-rose-700 hover:text-rose-900 flex items-center gap-1 px-1.5 py-0.5 rounded-lg hover:bg-rose-50 transition-all cursor-pointer"
                  title="Sign out of Admin Session"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Log Out
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowLoginModal(true)}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-[#065d03] hover:bg-emerald-800 text-white rounded-lg text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                Admin Portal login
              </button>
            )}
          </div>

        </div>
      </div>

      {/* Clean Interactive Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs font-sans">
          <div className="relative bg-white rounded-2xl w-full max-w-sm border border-slate-200 overflow-hidden shadow-2xl flex flex-col p-6 animate-scale-up">
            <div className="flex items-center justify-center mb-4">
              <ElizabethSetonSchoolLogo className="w-18 h-18" />
            </div>
            
            <h3 className="text-center font-bold text-slate-800 text-base">Administrative Log In</h3>
            <p className="text-center text-slate-500 text-[11px] mt-0.5 mb-5 uppercase tracking-wider font-semibold">
              Elizabeth Seton School | Archives Node
            </p>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 block flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-slate-400" /> Email Address
                </label>
                <input
                  type="email"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:bg-white focus:ring-2 focus:ring-brand-100 focus:border-[#065d03] outline-hidden font-sans"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-600 block flex items-center gap-1">
                  <Key className="w-3.5 h-3.5 text-slate-400" /> Access PIN / Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:bg-white focus:ring-2 focus:ring-brand-100 focus:border-[#065d03] outline-hidden font-sans"
                  required
                />
              </div>

              {errorMsg && (
                <div className="p-2.5 bg-rose-50 border border-rose-100 text-rose-800 text-[11px] rounded-lg">
                  {errorMsg}
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowLoginModal(false)}
                  className="px-4 py-2 border border-slate-250 text-slate-600 hover:bg-slate-50 rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#065d03] hover:bg-emerald-800 text-white rounded-lg text-xs font-bold transition-all cursor-pointer shadow-xs"
                >
                  Confirm Log In
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
}
