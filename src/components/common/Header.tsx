import React, { useState } from 'react';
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
  openReviewModal: () => void;
  openProfileModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  setCurrentView,
  openAuthModal,
  openReviewModal,
  openProfileModal,
}) => {
  const { user, role, isLoggedIn, logout, switchRole } = useAuth();
  const { language, setLanguage, languages, currentLanguageOption, t } = useLanguage();
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const roles: { role: UserRole; label: string; icon: string; desc: string }[] = [
    { role: 'farmer', label: t('roleFarmer', 'Farmer (Kisan)'), icon: '👨‍🌾', desc: 'Sell produce & track payouts' },
    { role: 'fpo', label: t('roleFPO', 'FPO (Farmer Org)'), icon: '🏢', desc: 'Aggregate & AI demand forecasts' },
    { role: 'buyer', label: t('roleBuyer', 'Buyer (Wholesaler)'), icon: '🛒', desc: 'Procure & track route weather' },
  ];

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
            <div className="flex items-center gap-6 overflow-x-auto no-scrollbar font-mono text-[11px] whitespace-nowrap">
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
            <span className="bg-emerald-500/10 text-emerald-400 font-medium px-2.5 py-0.5 rounded-md border border-emerald-500/30 text-[11px] flex items-center gap-1.5">
              <Award className="w-3 h-3 text-amber-400" />
              Direct Agri-Trade & e-NAM Aligned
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
            className="flex items-center text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 rounded-lg"
          >
            <Logo size="md" />
          </button>

          {/* Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1.5">
            <button
              onClick={() => setCurrentView('landing')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                currentView === 'landing'
                  ? 'bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {t('home', 'Home')}
            </button>
            <button
              onClick={() => setCurrentView('marketplace')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                currentView === 'marketplace'
                  ? 'bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {t('marketplace', 'Marketplace')}
            </button>
            <button
              onClick={() => setCurrentView('mandi')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                currentView === 'mandi'
                  ? 'bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {t('priceIndex', 'Mandi Prices')}
            </button>
            <button
              onClick={() => setCurrentView('logistics')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                currentView === 'logistics'
                  ? 'bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {t('weatherLogistics', 'Logistics & Weather')}
            </button>
            <button
              onClick={() => setCurrentView('reviews')}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                currentView === 'reviews'
                  ? 'bg-emerald-50 text-emerald-800 font-semibold border border-emerald-200/80'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {t('reviews', 'Reviews')}
            </button>
          </nav>

          {/* Right Controls: Language Selector, Demo Switcher, Auth Buttons */}
          <div className="flex items-center gap-2.5">
            {/* Language Switcher Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setLangDropdownOpen(!langDropdownOpen);
                  setRoleDropdownOpen(false);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg border border-slate-200 transition-colors"
                title="Change Language"
              >
                <Globe className="w-3.5 h-3.5 text-emerald-600" />
                <span>{currentLanguageOption.nativeName}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {langDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-3 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Select Language / भाषा
                  </div>
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        setLanguage(lang.code);
                        setLangDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 text-xs text-left transition-colors ${
                        language === lang.code
                          ? 'bg-emerald-50 text-emerald-800 font-bold'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span>{lang.flag}</span>
                        <span>{lang.nativeName}</span>
                      </span>
                      <span className="text-[11px] text-slate-400">{lang.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Login & Role Switcher */}
            <div className="relative">
              <button
                onClick={() => {
                  setRoleDropdownOpen(!roleDropdownOpen);
                  setLangDropdownOpen(false);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-950 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-300 transition-colors"
                title="Login & Switch Role"
              >
                <LogIn className="w-3.5 h-3.5 text-emerald-700" />
                <span className="hidden sm:inline text-emerald-800 font-medium">Login:</span>
                <strong className="text-emerald-950 capitalize">
                  {role === 'farmer' ? 'Farmer' : role === 'fpo' ? 'FPO' : role === 'buyer' ? 'Buyer' : 'Admin'}
                </strong>
                <ChevronDown className="w-3 h-3 text-emerald-700" />
              </button>

              {roleDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-2xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-3 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Select Login Role
                  </div>
                  {roles.map((r) => (
                    <button
                      key={r.role}
                      onClick={() => {
                        switchRole(r.role);
                        setRoleDropdownOpen(false);
                        setCurrentView('dashboard');
                      }}
                      className={`w-full flex items-start gap-2.5 px-3 py-2.5 text-left text-xs transition-colors ${
                        role === r.role ? 'bg-emerald-50 text-emerald-900 font-semibold' : 'hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <span className="text-lg">{r.icon}</span>
                      <div className="flex flex-col">
                        <span className="font-bold flex items-center gap-1.5">
                          {r.label}
                          {role === r.role && (
                            <span className="bg-emerald-600 text-white text-[9px] px-1.5 py-0.5 rounded-full font-bold">
                              Active
                            </span>
                          )}
                        </span>
                        <span className="text-[11px] text-slate-500 font-normal">{r.desc}</span>
                      </div>
                    </button>
                  ))}
                  <div className="mt-1 pt-1.5 border-t border-slate-100 px-2">
                    <button
                      onClick={() => {
                        setRoleDropdownOpen(false);
                        openAuthModal('login');
                      }}
                      className="w-full flex items-center justify-center gap-1.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                    >
                      <LogIn className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Sign In with Password / Email</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* User Auth Action or Profile Dropdown Button */}
            {isLoggedIn && user ? (
              <div className="relative flex items-center gap-1.5">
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
                    setRoleDropdownOpen(false);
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
              <div className="flex items-center gap-2">
                <button
                  onClick={() => openAuthModal('login')}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                >
                  {t('login', 'Login')}
                </button>
                <button
                  onClick={() => openAuthModal('register')}
                  className="px-3.5 py-1.5 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 shadow-xs shadow-emerald-800/20 rounded-lg transition-all cursor-pointer"
                >
                  {t('register', 'Register')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
