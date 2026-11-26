import React, { useState, useEffect, useRef } from 'react';
import {
  Globe,
  User as UserIcon,
  LogOut,
  ChevronDown,
  Sparkles,
  TrendingUp,
  TrendingDown,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Layers,
  Award,
  Bell,
  Calendar,
  Database,
  LogIn,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { UserRole } from '../../types';
import { Logo } from './Logo';

interface HeaderProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  openAuthModal: (mode: 'login' | 'register', defaultRole?: UserRole) => void;
  openAdminAuthModal?: () => void;
  openReviewModal: () => void;
  openProfileModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  setCurrentView,
  openAuthModal,
  openAdminAuthModal,
  openReviewModal,
  openProfileModal,
}) => {
  const { user, role, isLoggedIn, logout } = useAuth();
  const { language, setLanguage, languages, currentLanguageOption, t } = useLanguage();
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const langDropdownRef = useRef<HTMLDivElement>(null);
  const userDropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click or pressing Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (langDropdownRef.current && !langDropdownRef.current.contains(event.target as Node)) {
        setLangDropdownOpen(false);
      }
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLangDropdownOpen(false);
        setUserDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Close dropdowns when changing page view
  useEffect(() => {
    setLangDropdownOpen(false);
    setUserDropdownOpen(false);
  }, [currentView]);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      {/* Top Banner: APMC Mandi Ticker & Platform Badge */}
      <div className="bg-slate-950 text-slate-300 text-xs py-1.5 px-4 overflow-hidden border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Live Marquee */}
          <div className="flex items-center gap-3 overflow-hidden text-xs">
            <span className="flex items-center gap-1.5 bg-emerald-500/20 text-emerald-400 font-bold px-2.5 py-0.5 rounded-full border border-emerald-500/30 whitespace-nowrap">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              {t('liveMandiTicker', 'LIVE APMC')}
            </span>
            <div className="flex items-center gap-6 overflow-x-auto no-scrollbar font-mono text-xs whitespace-nowrap">
              <span className="flex items-center gap-1 text-slate-200">
                🧅 Onion: <strong className="text-white">₹1,820/qtl</strong>
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400 inline" />
              </span>
              <span className="flex items-center gap-1 text-slate-200">
                🌾 Wheat: <strong className="text-white">₹2,620/qtl</strong>
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400 inline" />
              </span>
              <span className="flex items-center gap-1 text-slate-200">
                🍅 Tomato: <strong className="text-white">₹1,450/qtl</strong>
                <TrendingDown className="w-3.5 h-3.5 text-amber-400 inline" />
              </span>
              <span className="flex items-center gap-1 text-slate-200">
                🍚 Basmati Rice: <strong className="text-white">₹4,120/qtl</strong>
                <span className="text-slate-400">●</span>
              </span>
              <span className="flex items-center gap-1 text-slate-200">
                🌶️ Red Chilli: <strong className="text-white">₹17,400/qtl</strong>
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400 inline" />
              </span>
            </div>
          </div>

          {/* Direct Agri-Trade Platform Badge */}
          <div className="hidden md:flex items-center gap-2 whitespace-nowrap">
            <span className="bg-emerald-500/10 text-emerald-400 font-medium px-2.5 py-0.5 rounded-md border border-emerald-500/30 text-xs flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              {t('directAgriTradeBadge', 'Direct Agri-Trade & e-NAM Aligned')}
            </span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18">
          {/* Logo */}
          <button
            onClick={() => setCurrentView('landing')}
            className="flex items-center text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-lg cursor-pointer"
          >
            <Logo size="md" />
          </button>

          {/* Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1.5">
            <button
              onClick={() => setCurrentView('landing')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                currentView === 'landing'
                  ? 'bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {t('home', 'Home')}
            </button>
            <button
              onClick={() => setCurrentView('marketplace')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                currentView === 'marketplace'
                  ? 'bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {t('marketplace', 'Marketplace')}
            </button>
            <button
              onClick={() => setCurrentView('mandi')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                currentView === 'mandi'
                  ? 'bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {t('priceIndex', 'Mandi Prices')}
            </button>
            <button
              onClick={() => setCurrentView('logistics')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                currentView === 'logistics'
                  ? 'bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {t('weatherLogistics', 'Logistics & Weather')}
            </button>
            <button
              onClick={() => setCurrentView('appointments')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                currentView === 'appointments'
                  ? 'bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {t('appointmentsNav', 'Expert Booking')}
            </button>
            <button
              onClick={() => setCurrentView('reviews')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                currentView === 'reviews'
                  ? 'bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {t('reviews', 'Reviews')}
            </button>

            {/* Prominent Dashboard Nav Link */}
            {isLoggedIn ? (
              <button
                onClick={() => setCurrentView('dashboard')}
                className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                  currentView === 'dashboard'
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200/80'
                }`}
              >
                <Layers className="w-4 h-4" />
                <span className="capitalize">
                  {role === 'admin'
                    ? t('adminConsole', 'Admin Console')
                    : role === 'farmer'
                    ? t('roleFarmer', 'Farmer Dashboard')
                    : role === 'fpo'
                    ? t('roleFPO', 'FPO Dashboard')
                    : t('roleBuyer', 'Buyer Dashboard')}
                </span>
              </button>
            ) : (
              <button
                onClick={() => openAuthModal('login')}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 cursor-pointer ${
                  currentView === 'dashboard'
                    ? 'bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200/80'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Layers className="w-4 h-4 text-emerald-600" />
                <span>{t('dashboard', 'Dashboard')}</span>
              </button>
            )}
          </nav>

          {/* Right Controls: Language Selector, Demo Switcher, Auth Buttons */}
          <div className="flex items-center gap-2.5">
            {/* Language Switcher Dropdown */}
            <div ref={langDropdownRef} className="relative">
              <button
                onClick={() => {
                  setLangDropdownOpen(!langDropdownOpen);
                  setUserDropdownOpen(false);
                }}
                className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg border border-slate-200 transition-colors cursor-pointer shadow-2xs active:bg-slate-300"
                title={t('selectLanguage', 'Change Language / भाषा बदलें')}
                aria-label="Change language"
                aria-expanded={langDropdownOpen}
              >
                <Globe className="w-3.5 h-3.5 text-emerald-600" />
                <span className="font-bold text-slate-800">{currentLanguageOption.nativeName}</span>
                <ChevronDown className={`w-3 h-3 text-slate-500 transition-transform duration-200 ${langDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {langDropdownOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-3 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    {t('selectLanguage', 'Select Language / भाषा')}
                  </div>
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        setLanguage(lang.code);
                        setLangDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 text-xs text-left transition-colors cursor-pointer ${
                        language === lang.code
                          ? 'bg-emerald-50 text-emerald-800 font-bold'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span className="text-base leading-none">{lang.flag}</span>
                        <span className="font-semibold">{lang.nativeName}</span>
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono">{lang.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* User Auth Action or Profile Dropdown Button */}
            {isLoggedIn && user ? (
              <div ref={userDropdownRef} className="relative flex items-center gap-1.5">
                {/* Profile & Account Button */}
                <button
                  onClick={() => openProfileModal()}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg border border-slate-200 flex items-center gap-2 transition-colors cursor-pointer"
                  title="View Profile & KYC Records"
                >
                  <div className="w-5 h-5 rounded-full bg-emerald-700 text-white flex items-center justify-center text-[10px] font-bold">
                    {user.name.charAt(0)}
                  </div>
                  <span className="font-semibold">{user.name.split(' ')[0]}</span>
                </button>

                {/* Profile Menu Toggle */}
                <button
                  onClick={() => {
                    setUserDropdownOpen(!userDropdownOpen);
                    setLangDropdownOpen(false);
                  }}
                  className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                  title="User Menu"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>

                {/* Profile Dropdown */}
                {userDropdownOpen && (
                  <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-2xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-900 truncate">{user.name}</p>
                      <p className="text-[11px] text-slate-500 font-mono truncate">{user.email}</p>
                      <div className="mt-1 flex items-center gap-1.5">
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold capitalize">
                          {role}
                        </span>
                        <span className="text-[10px] text-slate-400">★ {user.rating || 4.9} Trust Score</span>
                      </div>
                    </div>

                    <div className="py-1">
                      <button
                        onClick={() => {
                          setCurrentView('dashboard');
                          setUserDropdownOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-4 py-2 text-xs text-left text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer"
                      >
                        <Layers className="w-4 h-4 text-emerald-600" />
                        <span>{t('dashboard', 'Dashboard')} ({role.toUpperCase()})</span>
                      </button>

                      <button
                        onClick={() => {
                          openProfileModal();
                          setUserDropdownOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-4 py-2 text-xs text-left text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        <span>{t('kycProfileDetails', 'KYC & Profile Details')}</span>
                      </button>
                    </div>

                    <div className="pt-1 border-t border-slate-100">
                      <button
                        onClick={() => {
                          logout();
                          setCurrentView('landing');
                          setUserDropdownOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-4 py-2 text-xs text-left text-rose-600 hover:bg-rose-50 font-semibold cursor-pointer"
                      >
                        <LogOut className="w-4 h-4 text-rose-500" />
                        <span>{t('signOut', 'Sign Out')}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => openAuthModal('login')}
                className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 shadow-xs shadow-emerald-800/20 rounded-lg transition-all cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{t('login', 'Login')}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
