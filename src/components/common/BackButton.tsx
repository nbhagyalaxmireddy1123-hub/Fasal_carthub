import React from 'react';
import { ArrowLeft, Home } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface BackButtonProps {
  onBack: () => void;
  previousView?: string;
  currentView?: string;
  onGoHome?: () => void;
}

export const BackButton: React.FC<BackButtonProps> = ({
  onBack,
  previousView,
  currentView,
  onGoHome,
}) => {
  const { t } = useLanguage();

  const getViewTitle = (viewKey?: string) => {
    switch (viewKey) {
      case 'landing':
        return t('home', 'Home');
      case 'marketplace':
        return t('marketplace', 'Marketplace');
      case 'mandi':
        return t('priceIndex', 'Mandi Prices');
      case 'logistics':
        return t('weatherLogistics', 'Logistics & Weather');
      case 'reviews':
        return t('reviews', 'Reviews');
      case 'dashboard':
        return t('dashboard', 'Dashboard');
      default:
        return t('home', 'Home');
    }
  };

  const prevTitle = previousView ? getViewTitle(previousView) : getViewTitle('landing');
  const currTitle = currentView ? getViewTitle(currentView) : '';

  return (
    <div className="bg-white/90 backdrop-blur-md border-b border-slate-200/80 sticky top-16 z-20 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3">
        {/* Left-top corner back button */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            id="top-left-back-button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-100/90 hover:bg-emerald-50 text-slate-800 hover:text-emerald-800 border border-slate-200/90 hover:border-emerald-300 text-xs sm:text-sm font-bold transition-all shadow-2xs group cursor-pointer active:scale-95"
            title={`${t('back', 'Back')} (${prevTitle})`}
          >
            <ArrowLeft className="w-4 h-4 text-slate-600 group-hover:text-emerald-700 group-hover:-translate-x-0.5 transition-transform" />
            <span>{t('back', 'Back')}</span>
            <span className="hidden sm:inline-block text-[11px] text-slate-500 font-medium group-hover:text-emerald-700 border-l border-slate-300 pl-2 ml-0.5">
              {t('backTo', 'To')}: {prevTitle}
            </span>
          </button>

          {/* Quick Home shortcut if previous view wasn't already landing */}
          {previousView && previousView !== 'landing' && onGoHome && (
            <button
              type="button"
              id="top-left-home-button"
              onClick={onGoHome}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200 text-xs font-semibold transition-all cursor-pointer shadow-2xs"
              title={t('backToHome', 'Back to Home')}
            >
              <Home className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden md:inline">{t('home', 'Home')}</span>
            </button>
          )}
        </div>

        {/* Current Active Page breadcrumb tag */}
        {currTitle && (
          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
            <span className="hidden sm:inline text-slate-400 font-mono">/</span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200/60 font-semibold text-[11px]">
              {currTitle}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
