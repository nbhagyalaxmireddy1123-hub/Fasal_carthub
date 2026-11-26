import React, { useState } from 'react';
import {
  Search,
  Filter,
  ShoppingCart,
  MapPin,
  Calendar,
  Sparkles,
  ShieldCheck,
  TrendingUp,
  Tag,
  ArrowUpDown,
  CheckCircle2,
  RefreshCw,
  Plus,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { ProduceListing } from '../../types';

interface MarketplaceViewProps {
  produceListings: ProduceListing[];
  onPlaceOrder: (produceId: string, quantity: number) => void;
  openReviewModal: (cropName?: string) => void;
  openAuthModal: (mode: 'login' | 'register') => void;
  onSelectProcure?: (produce: ProduceListing) => void;
}

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  produceListings,
  onPlaceOrder,
  openReviewModal,
  openAuthModal,
  onSelectProcure,
}) => {
  const { user, isLoggedIn, switchRole } = useAuth();
  const { t } = useLanguage();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedGrade, setSelectedGrade] = useState('All');
  const [selectedState, setSelectedState] = useState('All');
  const [onlyOrganic, setOnlyOrganic] = useState(false);
  const [sortBy, setSortBy] = useState<'price_asc' | 'price_desc' | 'qty_desc'>('price_asc');

  const filtered = produceListings
    .filter((p) => {
      const matchCat = selectedCategory === 'All' || p.cropCategory === selectedCategory;
      const matchGrade = selectedGrade === 'All' || p.qualityGrade.includes(selectedGrade);
      const matchState = selectedState === 'All' || p.location?.state?.toLowerCase() === selectedState.toLowerCase();
      const matchOrganic = !onlyOrganic || p.organicCertified;
      const matchSearch =
        !searchTerm ||
        p.cropName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.variety?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.location?.district?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.location?.state?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchCat && matchGrade && matchState && matchOrganic && matchSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'price_asc') return a.pricePerUnit - b.pricePerUnit;
      if (sortBy === 'price_desc') return b.pricePerUnit - a.pricePerUnit;
      return b.quantityAvailable - a.quantityAvailable;
    });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-left text-xs">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl border border-slate-800 space-y-2">
        <div className="inline-flex items-center gap-2 bg-emerald-500/10 text-emerald-400 font-bold px-3 py-1 rounded-full text-xs border border-emerald-400/30">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>{t('verifiedSeller', 'Verified National Farm Produce Directory')}</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black font-display text-white">
          {t('marketplace', 'Direct Agricultural Produce Marketplace')}
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
          {t('heroSubtitle', 'Purchase certified produce directly from Indian farmers & FPOs with zero middleman commissions, guaranteed quality grading, and climate-monitored cold chain logistics.')}
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-3 items-center">
          {/* Search */}
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t('searchPlaceholder', 'Search by crop (Onion, Wheat, Tomato), variety, or district...')}
              className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none text-xs bg-slate-50/50"
            />
          </div>

          {/* Category Dropdown */}
          <div className="md:col-span-2">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-emerald-600 text-xs bg-slate-50/50"
            >
              <option value="All">{t('all', 'All Categories')}</option>
              <option value="Vegetables">{t('vegetables', 'Vegetables')}</option>
              <option value="Grains & Cereals">{t('cereals', 'Grains & Cereals')}</option>
              <option value="Pulses & Oilseeds">{t('pulses', 'Pulses & Oilseeds')}</option>
              <option value="Fruits">{t('fruits', 'Fruits')}</option>
              <option value="Spices">{t('spices', 'Spices')}</option>
            </select>
          </div>

          {/* Quality Grade Filter */}
          <div className="md:col-span-2">
            <select
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-emerald-600 text-xs bg-slate-50/50"
            >
              <option value="All">All Grades</option>
              <option value="Grade A">Grade A (Export)</option>
              <option value="Grade B">Grade B (Commercial)</option>
              <option value="Grade C">Grade C (Processing)</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="md:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-emerald-600 text-xs bg-slate-50/50"
            >
              <option value="price_asc">{t('priceLowHigh', 'Price: Low to High')}</option>
              <option value="price_desc">{t('priceHighLow', 'Price: High to Low')}</option>
              <option value="qty_desc">{t('quantityHighLow', 'Volume Available')}</option>
            </select>
          </div>

          {/* Organic Filter Toggle */}
          <div className="md:col-span-2 flex items-center justify-end gap-2">
            <label className="flex items-center gap-2 text-slate-700 font-semibold cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyOrganic}
                onChange={(e) => setOnlyOrganic(e.target.checked)}
                className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
              />
              <span>{t('organicCertified', 'Organic Only')}</span>
            </label>
          </div>
        </div>
      </div>

      {/* Produce Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-slate-600 font-medium">
          <span>{filtered.length} {t('activeListings', 'verified produce lots available')}</span>
          <span className="text-emerald-700 font-bold flex items-center gap-1">
            <ShieldCheck className="w-4 h-4" />
            {t('escrowSecured', '100% Escrow Protected')}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((prod) => {
            const isAvailable = (prod.quantityAvailable || 0) > 0;
            return (
              <div
                key={prod.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between hover:shadow-md hover:border-slate-300 transition-all group"
              >
                <div className="relative h-48 bg-slate-100 overflow-hidden">
                  <img
                    src={prod.imageUrl}
                    alt={prod.cropName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-3 left-3 bg-slate-900/90 text-white font-bold text-[10px] px-2.5 py-1 rounded-md backdrop-blur-xs">
                    {prod.qualityGrade}
                  </div>
                  {prod.organicCertified && (
                    <div className="absolute top-3 right-3 bg-amber-400 text-slate-950 font-bold text-[10px] px-2 py-0.5 rounded-md shadow-xs">
                      {t('organicCertified', 'Organic')}
                    </div>
                  )}

                  {!isAvailable && (
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center">
                      <span className="bg-rose-600 text-white font-black px-4 py-1.5 rounded-lg text-xs uppercase tracking-wider">
                        Sold Out
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-5 space-y-3.5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-emerald-600" />
                        {prod.location.district}, {prod.location.state}
                      </span>
                      <span>{t('harvestDateLabel', 'Harvest')}: {prod.harvestDate}</span>
                    </div>

                    <h3 className="font-bold text-base text-slate-900 mt-1">{prod.cropName}</h3>
                    <p className="text-slate-600 text-xs line-clamp-1">{prod.variety}</p>
                  </div>

                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">{t('pricePerQuintal', 'Seller Price')}:</span>
                      <strong className="text-emerald-800 font-mono text-base">
                        ₹{(prod.pricePerUnit || 0).toLocaleString()} / Qtl
                      </strong>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>{t('mandiRefPrice', 'Nearest APMC Mandi Ref')}:</span>
                      <span className="font-mono">
                        ₹{(prod.marketReferencePrice || Math.round((prod.pricePerUnit || 2000) * 0.95)).toLocaleString()} / Qtl
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200">
                      <span>{t('availableQty', 'Available Stock')}:</span>
                      <strong className={`font-mono ${isAvailable ? 'text-slate-800' : 'text-rose-600'}`}>
                        {prod.quantityAvailable} Qtl
                      </strong>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        if (onSelectProcure) {
                          onSelectProcure(prod);
                        } else if (!isLoggedIn) {
                          openAuthModal('register');
                        } else {
                          switchRole('buyer');
                          onPlaceOrder(prod.id, prod.minOrderQuantity || 20);
                          openReviewModal(prod.cropName);
                        }
                      }}
                      disabled={!isAvailable}
                      className={`flex-1 py-2.5 font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 text-xs shadow-xs cursor-pointer ${
                        isAvailable
                          ? 'bg-emerald-700 hover:bg-emerald-800 text-white hover:shadow-md'
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>{isAvailable ? `${t('buyNow', 'Procure Lot')} (${prod.minOrderQuantity || 20} Qtl)` : 'Sold Out'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
