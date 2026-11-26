import React, { useState } from 'react';
import {
  Sparkles,
  TrendingUp,
  ShieldCheck,
  Truck,
  CloudRain,
  Brain,
  Users,
  ArrowRight,
  CheckCircle2,
  Award,
  ChevronRight,
  ChevronDown,
  Star,
  Layers,
  DollarSign,
  Scale,
  MapPin,
  Calendar,
  Globe,
  Database,
  FlaskConical,
  Sprout,
  Warehouse,
  PhoneCall,
  ShoppingCart,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { ProduceListing, UserRole, MarketplaceReview } from '../../types';
import { SUPABASE_PROJECT_ID } from '../../lib/supabase';

interface LandingPageProps {
  produceListings: ProduceListing[];
  reviews: MarketplaceReview[];
  setCurrentView: (view: string) => void;
  openAuthModal: (mode: 'login' | 'register', defaultRole?: UserRole) => void;
  openAdminAuthModal?: () => void;
  openReviewModal: () => void;
  onSelectProcure?: (produce: ProduceListing) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  produceListings,
  reviews,
  setCurrentView,
  openAuthModal,
  openAdminAuthModal,
  openReviewModal,
  onSelectProcure,
}) => {
  const { switchRole, isLoggedIn, user } = useAuth();
  const { language, setLanguage, languages, currentLanguageOption, t } = useLanguage();

  const [activeTab, setActiveTab] = useState<'farmer' | 'fpo' | 'buyer' | 'admin'>('farmer');

  // Interactive Middlemen Calculator state
  const [calcQuantityQtl, setCalcQuantityQtl] = useState<number>(100);
  const [calcCropPriceINR, setCalcCropPriceINR] = useState<number>(2200);

  const traditionalMiddlemanCut = Math.round(calcQuantityQtl * calcCropPriceINR * 0.08); // 8% commission + loading deduction
  const fasalcartRealization = Math.round(calcQuantityQtl * calcCropPriceINR * 0.99); // 1% platform fee, 0% middleman
  const traditionalRealization = Math.round(calcQuantityQtl * calcCropPriceINR * 0.85); // net after brokerage, delay & grading cuts
  const extraFarmerProfit = fasalcartRealization - traditionalRealization;

  return (
    <div className="space-y-16 pb-16">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-radial from-slate-900 via-slate-950 to-slate-950 text-white pt-14 pb-20 px-4 sm:px-6 lg:px-8 border-b border-slate-800">
        {/* Subtle decorative background glow */}
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-left">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-emerald-400 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>{t('heroBadge', 'National Agri-Tech Innovation & Direct Farmer Marketplace')}</span>
              </div>

              {/* Headline */}
              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black font-display tracking-tight leading-[1.15] text-white">
                {t('heroTitle', 'Direct Agricultural Trade, Zero Middlemen.')}
              </h1>

              {/* Subtitle */}
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                {t(
                  'heroSubtitle',
                  'Empowering Farmers, FPOs, and Verified Buyers with algorithmic matching, APMC price benchmarking, cold-chain logistics, and AI delivery route weather intelligence.'
                )}
              </p>

              {/* CTA Action Buttons */}
              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <button
                  onClick={() => {
                    openAuthModal('login', 'farmer');
                  }}
                  className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-950/40 hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span>{t('ctaSellProduce', 'Sell Your Produce')}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => {
                    openAuthModal('login', 'fpo');
                  }}
                  className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-sm rounded-xl border border-amber-400/40 hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-2 cursor-pointer shadow-md"
                >
                  <span>🏢 {t('fpoCollectiveHub', 'FPO Collective Hub')}</span>
                  <ChevronRight className="w-4 h-4 text-amber-400" />
                </button>

                <button
                  onClick={() => {
                    openAuthModal('login', 'buyer');
                  }}
                  className="px-6 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm rounded-xl shadow-lg shadow-amber-950/20 hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <span>{t('ctaBuyProduce', 'Browse & Post Demand')}</span>
                  <ChevronRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => {
                    if (openAdminAuthModal) {
                      openAdminAuthModal();
                    } else {
                      openAuthModal('login', 'admin');
                    }
                  }}
                  className="px-5 py-3 bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold text-sm rounded-xl border border-slate-700 transition-all cursor-pointer"
                >
                  {t('adminControl', 'Admin Control')}
                </button>
              </div>

              {/* Highlight Stats Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-slate-800 text-xs">
                <div>
                  <div className="text-xl sm:text-2xl font-black text-amber-400 font-display">45,000+</div>
                  <div className="text-slate-400">{t('statFarmers', 'Verified Farmers')}</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-black text-emerald-400 font-display">1,200+</div>
                  <div className="text-slate-400">{t('statFPOs', 'FPOs & Cooperatives')}</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-black text-amber-300 font-display">₹48.5 Cr+</div>
                  <div className="text-slate-400">{t('statTradeVolume', 'Trade Volume')}</div>
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-black text-emerald-300 font-display">+22%</div>
                  <div className="text-slate-400">{t('statMiddlemenSaved', 'Farmer Net Gain')}</div>
                </div>
              </div>
            </div>

            {/* Right Card: Live Supply-Demand Matching Simulation Card */}
            <div className="lg:col-span-5">
              <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 shadow-2xl backdrop-blur-xl text-left space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                    <span className="font-bold text-xs text-white">{t('liveSmartMatchEngine', 'Live Smart Match Engine')}</span>
                  </div>
                  <span className="bg-emerald-500/10 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-md border border-emerald-500/30">
                    98.4% {t('matchAccuracy', 'Match Accuracy')}
                  </span>
                </div>

                {/* Match Demonstration item */}
                <div className="bg-slate-800/80 p-3.5 rounded-xl border border-slate-700/80 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-emerald-400">🧅 {t('onion', 'Onion')} ({t('gradeA', 'Grade A')})</span>
                    <span className="bg-amber-500/10 text-amber-400 font-mono text-[11px] px-2 py-0.5 rounded border border-amber-500/20">
                      ₹1,950 / Qtl
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-300">
                    <span>{t('sellerLabel', 'Seller')}: <strong>Ramesh Patil ({t('roleFarmer', 'Farmer')})</strong></span>
                    <span>{t('buyerLabel', 'Buyer')}: <strong>BigBasket Fresh</strong></span>
                  </div>
                  <div className="text-[11px] bg-emerald-950/70 p-2.5 rounded-lg border border-emerald-800/60 text-emerald-300 flex items-center justify-between">
                    <span>{t('mandiRefPrice', 'Mandi Reference')}: ₹1,750/Qtl</span>
                    <strong className="text-amber-300 font-bold">+₹200 {t('extraPayout', 'Extra Payout')}</strong>
                  </div>
                </div>

                {/* Route Weather Alert feature box */}
                <div className="bg-slate-800/80 p-3 rounded-xl border border-slate-700 flex items-start gap-2.5 text-xs text-slate-300">
                  <CloudRain className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <span>{t('deliveryWeatherActive', 'Delivery Corridor Weather Active')}</span>
                      <span className="text-[9px] bg-blue-600 text-white px-1.5 py-0.2 rounded font-medium">Kasara Ghat</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {t('rainAlertDetected', 'Rain alert detected. Automatic tarpaulin seal check verified. Perishable cargo 100% safe.')}
                    </p>
                  </div>
                </div>

                {/* Action in Card */}
                <button
                  onClick={() => setCurrentView('marketplace')}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <span>{t('exploreLiveListings', 'Explore 85+ Live Crop Listings')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE MIDDLEMEN ELIMINATION CALCULATOR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-slate-50 via-white to-emerald-50/40 rounded-2xl border border-slate-200 p-6 sm:p-10 shadow-xs">
          <div className="max-w-3xl mx-auto text-center space-y-3 mb-8">
            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full uppercase tracking-wider">
              {t('featureFairPrice', 'Real Economic Impact')}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-display">
              {t('calculatorTitle', 'Calculate Your Extra Earnings on FasalCart')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              {t('calculatorSubtitle', 'See how eliminating local commission agents (dalals), arbitrary weighment cuts, and delayed settlements increases direct farmer income.')}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Sliders */}
            <div className="lg:col-span-6 space-y-6 text-xs">
              <div>
                <div className="flex justify-between font-bold text-slate-800 mb-2">
                  <span>{t('harvestQuantity', 'Harvest Quantity')}:</span>
                  <span className="text-emerald-700 font-mono text-sm">{calcQuantityQtl} Quintals ({(calcQuantityQtl * 100).toLocaleString()} kg)</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="500"
                  step="10"
                  value={calcQuantityQtl}
                  onChange={(e) => setCalcQuantityQtl(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
                />
              </div>

              <div>
                <div className="flex justify-between font-bold text-slate-800 mb-2">
                  <span>{t('targetPrice', 'Target Produce Price')}:</span>
                  <span className="text-emerald-700 font-mono text-sm">₹{calcCropPriceINR.toLocaleString()} / Quintal</span>
                </div>
                <input
                  type="range"
                  min="1000"
                  max="15000"
                  step="100"
                  value={calcCropPriceINR}
                  onChange={(e) => setCalcCropPriceINR(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 text-[11px]">
                <div className="bg-white p-3.5 rounded-xl border border-slate-200">
                  <span className="text-slate-500">{t('grossProduceValue', 'Gross Produce Value')}:</span>
                  <div className="text-base font-black text-slate-900 font-mono">
                    ₹{(calcQuantityQtl * calcCropPriceINR).toLocaleString()}
                  </div>
                </div>
                <div className="bg-white p-3.5 rounded-xl border border-slate-200">
                  <span className="text-rose-600 font-semibold">{t('middlemenCut', 'Traditional Broker Deductions')}:</span>
                  <div className="text-base font-black text-rose-600 font-mono">
                    - ₹{traditionalMiddlemanCut.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            {/* Realization Comparison Box */}
            <div className="lg:col-span-6">
              <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-xl border border-slate-800 space-y-4 text-xs">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <span className="text-emerald-400 font-semibold">{t('realizationComparison', 'Direct Realization Comparison')}</span>
                  <span className="bg-amber-400 text-slate-950 font-bold px-2.5 py-0.5 rounded-full text-[11px]">
                    {t('escrowSecured', '100% Escrow Backed')}
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-slate-300">
                    <span>{t('traditionalRoute', 'Traditional Mandi Broker Route')}:</span>
                    <span className="font-mono text-slate-400">₹{traditionalRealization.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between text-emerald-200 font-bold text-sm">
                    <span>{t('fasalcartDirectGain', 'FasalCart Direct Trade')}:</span>
                    <span className="font-mono text-emerald-400 text-lg">₹{fasalcartRealization.toLocaleString()}</span>
                  </div>
                </div>

                <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700 text-center space-y-1">
                  <div className="text-xs text-slate-300 font-semibold uppercase tracking-wider">
                    {t('extraProfitInPocket', 'Extra Cash in Farmer\'s Bank Account')}
                  </div>
                  <div className="text-3xl font-black text-amber-400 font-mono">
                    + ₹{extraFarmerProfit.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {t('directPaymentGuarantee', 'Direct payment within 24 hours of farm-gate pickup.')}
                  </div>
                </div>

                <button
                  onClick={() => openAuthModal('register', 'farmer')}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-center transition-colors shadow-xs cursor-pointer"
                >
                  {t('ctaSellProduce', 'Create Farmer Account & Sell Produce')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. HOW IT WORKS (4 Interactive Tabs for Farmer, FPO, Buyer, Admin) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-10">
          <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full uppercase tracking-wider">
            {t('operationalArchitecture', 'Operational Architecture')}
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-display">
            {t('howItWorksTitle', 'How FasalCart Operates For Every Stakeholder')}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            {t('operationalSubtitle', 'A seamless, transparent supply chain connecting farm-gate harvest directly to commercial consumption.')}
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex justify-center gap-2 mb-8 overflow-x-auto pb-2">
          {[
            { id: 'farmer', label: t('farmerFlowTitle', 'Farmers (Kisan)'), icon: '👨‍🌾' },
            { id: 'fpo', label: t('fpoFlowTitle', 'FPOs & Cooperatives'), icon: '🏢' },
            { id: 'buyer', label: t('buyerFlowTitle', 'Buyers & Wholesalers'), icon: '🛒' },
            { id: 'admin', label: t('adminFlowTitle', 'Platform Admin'), icon: '🛡️' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content Cards */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-10 shadow-xs">
          {activeTab === 'farmer' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm">
                  1
                </div>
                <h3 className="font-bold text-sm text-slate-900">
                  {t('farmerStep1', '1. List Harvest in 3 Quick Steps')}
                </h3>
                <p className="text-slate-600 leading-relaxed">
                  {t(
                    'farmerStep1Desc',
                    'Enter crop details, quality grade, quantity, and your baseline price with instant Mandi comparisons.'
                  )}
                </p>
              </div>

              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm">
                  2
                </div>
                <h3 className="font-bold text-sm text-slate-900">
                  {t('farmerStep2', '2. Instant Buyer Match & Lock-in')}
                </h3>
                <p className="text-slate-600 leading-relaxed">
                  {t(
                    'farmerStep2Desc',
                    'Get matched with verified institutional buyers; accept offers with guaranteed digital escrow protection.'
                  )}
                </p>
              </div>

              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm">
                  3
                </div>
                <h3 className="font-bold text-sm text-slate-900">
                  {t('farmerStep3', '3. Farm-gate Pickup & Fast Payout')}
                </h3>
                <p className="text-slate-600 leading-relaxed">
                  {t(
                    'farmerStep3Desc',
                    'Logistics fleet picks up directly from your farm; payout is automatically transferred directly to your bank account.'
                  )}
                </p>
              </div>
            </div>
          )}

          {activeTab === 'fpo' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm">
                    1
                  </div>
                  <h3 className="font-bold text-sm text-slate-900">{t('aggregateMemberYield', 'Aggregate Member Yield')}</h3>
                  <p className="text-slate-600 leading-relaxed">
                    {t('fpoStep1', 'Aggregate produce from thousands of smallholder farmers to unlock institutional bulk bargaining power.')}
                  </p>
                </div>

                <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm">
                    2
                  </div>
                  <h3 className="font-bold text-sm text-slate-900">{t('featureAIDemand', 'AI Demand Forecasting')}</h3>
                  <p className="text-slate-600 leading-relaxed">
                    {t('fpoStep2', 'Manage warehouse inventory, monitor moisture grades, and access AI-driven crop demand forecasts.')}
                  </p>
                </div>

                <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-3">
                  <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm">
                    3
                  </div>
                  <h3 className="font-bold text-sm text-slate-900">{t('collectiveDispatch', 'Collective Dispatch')}</h3>
                  <p className="text-slate-600 leading-relaxed">
                    {t('fpoStep3', 'Coordinate collective logistics dispatch and distribute transparent revenues directly to members.')}
                  </p>
                </div>
              </div>

              <div className="flex justify-center">
                <button
                  onClick={() => {
                    openAuthModal('login', 'fpo');
                  }}
                  className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-amber-300 font-bold rounded-xl text-xs flex items-center gap-2 cursor-pointer shadow-md transition-all hover:scale-[1.02]"
                >
                  <span>{t('launchFPODashboard', 'Launch FPO Collective Sourcing Dashboard')}</span>
                  <ArrowRight className="w-4 h-4 text-amber-400" />
                </button>
              </div>
            </div>
          )}

          {activeTab === 'buyer' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm">
                  1
                </div>
                <h3 className="font-bold text-sm text-slate-900">{t('createSpecificDemand', 'Create Specific Demand')}</h3>
                <p className="text-slate-600 leading-relaxed">
                  {t('buyerStep1', 'Post specific crop requirements or browse certified farm listings across Indian districts.')}
                </p>
              </div>

              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm">
                  2
                </div>
                <h3 className="font-bold text-sm text-slate-900">{t('fullOriginTransparency', 'Full Origin Transparency')}</h3>
                <p className="text-slate-600 leading-relaxed">
                  {t('buyerStep2', 'View full transparency on farm origin, crop quality certificates, and mandi benchmark prices.')}
                </p>
              </div>

              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm">
                  3
                </div>
                <h3 className="font-bold text-sm text-slate-900">{t('routeWeatherTracking', 'Route Weather Tracking')}</h3>
                <p className="text-slate-600 leading-relaxed">
                  {t('buyerStep3', 'Track delivery in real-time with continuous live route weather updates to protect perishable cargo.')}
                </p>
              </div>
            </div>
          )}

          {activeTab === 'admin' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm">
                  1
                </div>
                <h3 className="font-bold text-sm text-slate-900">{t('platformGovernance', 'Platform Governance')}</h3>
                <p className="text-slate-600 leading-relaxed">
                  {t('adminStep1', 'Monitor end-to-end platform trade volume, KYC verifications, escrow security, and transit health.')}
                </p>
              </div>

              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm">
                  2
                </div>
                <h3 className="font-bold text-sm text-slate-900">{t('platformImpactAnalytics', 'Platform & Impact Analytics')}</h3>
                <p className="text-slate-600 leading-relaxed">
                  {t('adminStep2', 'Review AI demand analytics, dispute handling, logistics corridors, and farmer empowerment impact metrics.')}
                </p>
              </div>

              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm">
                  3
                </div>
                <h3 className="font-bold text-sm text-slate-900">{t('logisticsCorridorControl', 'Logistics Corridor Control')}</h3>
                <p className="text-slate-600 leading-relaxed">
                  {t('logisticsCorridorControlDesc', 'Oversee live transit fleet with weather risk warnings across national highways to prevent post-harvest losses.')}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. FEATURED PRODUCE SHOWCASE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 text-left">
          <div>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full uppercase tracking-wider">
              {t('marketplace', 'Live Mandi Inventory')}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-display mt-2">
              {t('featuredProduce', 'Featured Agricultural Produce')}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              {t('featuredProduceSubtitle', 'Direct from verified farms with batch moisture testing & APMC reference comparisons.')}
            </p>
          </div>
          <button
            onClick={() => setCurrentView('marketplace')}
            className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800 self-start sm:self-auto cursor-pointer"
          >
            <span>{t('viewAllCrops', 'View All Marketplace Crops')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Produce Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-xs">
          {produceListings.slice(0, 4).map((crop) => (
            <div
              key={crop.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md hover:border-slate-300 transition-all flex flex-col"
            >
              <div className="relative h-44 overflow-hidden bg-slate-100">
                <img
                  src={crop.imageUrl}
                  alt={crop.cropName}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-2.5 left-2.5 bg-slate-900/90 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                  {crop.qualityGrade.split(' ')[0]} {crop.qualityGrade.split(' ')[1]}
                </div>
                {crop.organicCertified && (
                  <div className="absolute top-2.5 right-2.5 bg-amber-400 text-slate-950 text-[10px] font-bold px-2 py-0.5 rounded-md">
                    {t('organicCertified', 'Organic')}
                  </div>
                )}
              </div>

              <div className="p-4 space-y-2.5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-[11px] text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-emerald-600" />
                    <span>{crop.location.district}, {crop.location.state}</span>
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 mt-1">{crop.cropName}</h3>
                  <div className="text-[11px] text-slate-600 truncate">{crop.variety}</div>
                </div>

                <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">{t('listedPrice', 'Listed Price')}:</span>
                    <strong className="text-emerald-800 font-mono text-sm">₹{(crop.pricePerUnit || 0).toLocaleString()}/Qtl</strong>
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>{t('mandiRefPrice', 'Mandi Reference')}:</span>
                    <span className="font-mono">
                      ₹{(crop.marketReferencePrice || Math.round((crop.pricePerUnit || 2000) * 0.95)).toLocaleString()}/Qtl
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] font-semibold text-slate-600">
                    {t('availableQty', 'Qty')}: <strong>{crop.quantityAvailable} Qtl</strong>
                  </span>
                  <button
                    onClick={() => {
                      if (onSelectProcure) {
                        onSelectProcure(crop);
                      } else {
                        switchRole('buyer');
                        setCurrentView('marketplace');
                      }
                    }}
                    className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-lg transition-all text-[11px] shadow-xs cursor-pointer flex items-center gap-1.5 hover:shadow-md"
                  >
                    <ShoppingCart className="w-3.5 h-3.5 text-emerald-200" />
                    <span>{t('procureCrop', 'Procure Crop')}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. VERIFIED MARKETPLACE REVIEWS & TESTIMONIALS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 text-white rounded-2xl p-8 sm:p-12 space-y-8 border border-slate-800 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-amber-400 bg-amber-400/10 border border-amber-400/20 px-3 py-1 rounded-full uppercase tracking-wider">
                {t('farmerBuyerVoices', 'Farmer & Buyer Voices')}
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white font-display mt-2">
                {t('testimonialsHeadline', 'What Indian Farmers & Buyers Say About FasalCart')}
              </h2>
            </div>
            <button
              onClick={openReviewModal}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-colors self-start sm:self-auto shadow-xs cursor-pointer"
            >
              {t('writeMarketplaceReview', 'Write Marketplace Review')}
            </button>
          </div>

          {/* Reviews Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
            {reviews.slice(0, 3).map((rev) => (
              <div key={rev.id} className="bg-slate-800/90 p-5 rounded-xl border border-slate-700 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-1 text-amber-400">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                    ))}
                  </div>
                  <h3 className="font-bold text-slate-100 text-xs leading-snug">"{rev.title}"</h3>
                  <p className="text-slate-300 text-[11px] leading-relaxed italic">
                    "{rev.comment}"
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-700 flex items-center justify-between text-[11px]">
                  <div>
                    <div className="font-bold text-emerald-400">{rev.userName}</div>
                    <div className="text-slate-400">{rev.userLocation}</div>
                  </div>
                  <span className="bg-emerald-500/20 text-emerald-300 font-medium px-2 py-0.5 rounded text-[10px] uppercase">
                    {rev.userRole}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
