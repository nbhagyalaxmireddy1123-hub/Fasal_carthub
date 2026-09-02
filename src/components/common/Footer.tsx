import React from 'react';
import { Logo } from './Logo';
import { PhoneCall, ShieldCheck, Award, Lock, Sparkles, KeyRound } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';

interface FooterProps {
  setCurrentView: (view: string) => void;
  openReviewModal: () => void;
  openAdminAuthModal: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  setCurrentView,
  openReviewModal,
  openAdminAuthModal,
}) => {
  const { t } = useLanguage();
  const { isAdminSlotClaimed, role } = useAuth();

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800/80 pt-14 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <Logo size="lg" className="brightness-125" />
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              {t('footerAbout', 'FasalCart is a digital agricultural marketplace bridging Indian Farmers, FPOs, and Verified Buyers with algorithmic matching, APMC price benchmarking, and live delivery route weather risk intelligence.')}
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <span className="inline-flex items-center gap-1.5 text-xs bg-emerald-950/80 text-emerald-400 border border-emerald-800/60 px-2.5 py-1 rounded-md">
                <Award className="w-3.5 h-3.5" />
                {t('nationalAgriTech', 'National Agri-Tech Initiative')}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs bg-slate-900 text-slate-300 border border-slate-800 px-2.5 py-1 rounded-md">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                {t('enamBenchmarkAligned', 'e-NAM Benchmark Aligned')}
              </span>
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-100 mb-4">
              {t('platformModules', 'Platform Modules')}
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <button onClick={() => setCurrentView('marketplace')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                  {t('marketplace', 'Agricultural Marketplace')}
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentView('mandi')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                  {t('mandiPrices', 'APMC Mandi Price Board')}
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentView('logistics')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                  {t('logisticsWeather', 'Route Weather & Cold Chain')}
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentView('reviews')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                  {t('reviews', 'Farmer & Buyer Reviews')}
                </button>
              </li>
            </ul>
          </div>

          {/* User Portals */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-100 mb-4">
              {t('directRoleAccess', 'Direct Role Access')}
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <button onClick={() => setCurrentView('dashboard')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                  {t('farmerPortal', 'Farmer (Kisan) Portal')}
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentView('dashboard')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                  {t('fpoPortal', 'FPO Aggregation Portal')}
                </button>
              </li>
              <li>
                <button onClick={() => setCurrentView('dashboard')} className="hover:text-emerald-400 transition-colors cursor-pointer">
                  {t('buyerPortal', 'Buyer & Procurement Portal')}
                </button>
              </li>
            </ul>
          </div>

          {/* Farmer Helpline & Community */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-100 mb-4">
              {t('kisanHelpline', 'Kisan Support Helpline')}
            </h4>
            <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                <PhoneCall className="w-4 h-4" />
                <span>1800-180-1551 ({t('tollFree', 'Toll Free')})</span>
              </div>
              <p className="text-[11px] text-slate-400">
                {t('kisanCallCenterDesc', 'National Kisan Call Center (24x7 Multi-lingual Agricultural Advisory).')}
              </p>
              <button
                onClick={openReviewModal}
                className="w-full mt-2 text-xs font-bold py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors text-center shadow-xs cursor-pointer"
              >
                {t('reviewMarketplace', 'Review FasalCart')}
              </button>
            </div>
          </div>
        </div>

        {/* Dedicated Admin Portal Banner (Footer-Only Exclusive Access) */}
        <div className="mb-8 p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900/90 to-emerald-950/40 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-left">
            <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-emerald-400 shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h5 className="text-xs font-bold text-white tracking-tight">
                  Master Administrator Console
                </h5>
                {!isAdminSlotClaimed ? (
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> 1 Slot Open (Sign Up)
                  </span>
                ) : (
                  <span className="text-[10px] bg-slate-800 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                    <Lock className="w-3 h-3" /> Slot Locked
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400">
                {!isAdminSlotClaimed
                  ? 'The single administrator slot is available. Create your admin account now.'
                  : 'Sole administrator slot is claimed. Sign in to access audit & governance tools.'}
              </p>
            </div>
          </div>

          <button
            onClick={openAdminAuthModal}
            className="shrink-0 flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>
              {!isAdminSlotClaimed ? 'Admin Sign Up / Login (1 Slot)' : 'Admin Sign In'}
            </span>
          </button>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span>© 2026 FasalCart Technologies. {t('allRightsReserved', 'All rights reserved.')}</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={openAdminAuthModal}
              className="text-slate-400 hover:text-emerald-400 flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Administrator Sign In / Slot Registration"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Admin Access</span>
              {!isAdminSlotClaimed && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
              )}
            </button>
            <span className="text-slate-600">|</span>
            <span className="flex items-center gap-1 text-slate-400">
              {t('empoweringAgri', 'Empowering Indian Agriculture & Farmers')}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
