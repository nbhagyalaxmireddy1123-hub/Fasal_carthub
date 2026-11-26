import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Search,
  Filter,
  ArrowUpRight,
  ShieldCheck,
  Building,
  Scale,
  Sparkles,
  Calculator,
  RefreshCw,
  Coins,
  ArrowRight,
  Info,
  Layers,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { INITIAL_MANDI_PRICES } from '../../data/mockData';
import { APMCMandiPrice } from '../../types';

interface MandiPriceViewProps {
  onSelectCommodity?: (commodityName: string) => void;
  setCurrentView?: (view: string) => void;
}

export const MandiPriceView: React.FC<MandiPriceViewProps> = ({ onSelectCommodity, setCurrentView }) => {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedState, setSelectedState] = useState('All');
  const [sortBy, setSortBy] = useState<'gain' | 'modalPrice' | 'commodity' | 'trend'>('gain');
  const [mandiPrices, setMandiPrices] = useState<APMCMandiPrice[]>(INITIAL_MANDI_PRICES);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Calculator State
  const [calcCommodityId, setCalcCommodityId] = useState<string>(INITIAL_MANDI_PRICES[0]?.id || '');
  const [calcQuantityQuintals, setCalcQuantityQuintals] = useState<number>(50);

  const states = useMemo(() => {
    const list = Array.from(new Set(mandiPrices.map((m) => m.state))).sort();
    return ['All', ...list];
  }, [mandiPrices]);

  const filteredPrices = useMemo(() => {
    let result = mandiPrices.filter((m) => {
      const matchState = selectedState === 'All' || m.state === selectedState;
      const term = searchTerm.toLowerCase().trim();
      const commodityName = (m.commodity || (m as any).cropName || '').toLowerCase();
      const varietyName = (m.variety || '').toLowerCase();
      const mandi = (m.mandiName || '').toLowerCase();
      const dist = (m.district || '').toLowerCase();
      const stateName = (m.state || '').toLowerCase();

      const matchSearch =
        !term ||
        commodityName.includes(term) ||
        varietyName.includes(term) ||
        mandi.includes(term) ||
        dist.includes(term) ||
        stateName.includes(term);

      return matchState && matchSearch;
    });

    result.sort((a, b) => {
      const priceA = a.fasalCartAvgPrice || Math.round(a.modalPrice * 1.12);
      const priceB = b.fasalCartAvgPrice || Math.round(b.modalPrice * 1.12);
      const gainA = priceA - a.modalPrice;
      const gainB = priceB - b.modalPrice;

      if (sortBy === 'gain') return gainB - gainA;
      if (sortBy === 'modalPrice') return b.modalPrice - a.modalPrice;
      if (sortBy === 'commodity') return a.commodity.localeCompare(b.commodity);
      if (sortBy === 'trend') return (b.priceChangePercent || 0) - (a.priceChangePercent || 0);
      return 0;
    });

    return result;
  }, [mandiPrices, selectedState, searchTerm, sortBy]);

  // Selected item for the calculator
  const selectedCalcMandi = useMemo(() => {
    return mandiPrices.find((m) => m.id === calcCommodityId) || mandiPrices[0];
  }, [mandiPrices, calcCommodityId]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      // Simulate minor live ticker fluctuation
      setMandiPrices((prev) =>
        prev.map((m) => {
          const delta = Math.floor((Math.random() - 0.45) * 15);
          const newModal = Math.max(m.minPrice, Math.min(m.maxPrice, m.modalPrice + delta));
          const newFasalCart = Math.round(newModal * 1.12);
          return {
            ...m,
            modalPrice: newModal,
            fasalCartAvgPrice: newFasalCart,
            lastUpdated: 'Just now',
          };
        })
      );
      setIsRefreshing(false);
    }, 600);
  };

  // Aggregated Stats
  const avgLiftPercent = useMemo(() => {
    if (!mandiPrices.length) return 14.8;
    const totalGains = mandiPrices.reduce((acc, m) => {
      const fcPrice = m.fasalCartAvgPrice || Math.round(m.modalPrice * 1.12);
      return acc + ((fcPrice - m.modalPrice) / m.modalPrice) * 100;
    }, 0);
    return (totalGains / mandiPrices.length).toFixed(1);
  }, [mandiPrices]);

  const totalVolumeTracked = useMemo(() => {
    return mandiPrices.reduce((acc, m) => acc + (m.arrivalQuantityMT || 850), 0);
  }, [mandiPrices]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-left text-xs">
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 bg-emerald-500/15 text-emerald-400 font-bold px-3 py-1 rounded-full text-xs border border-emerald-400/30">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
              <span>{t('allMandiPrices', 'e-NAM & AGMARKNET Live APMC Rates')}</span>
            </div>

            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="px-3 py-1.5 bg-slate-800/90 hover:bg-slate-700 text-slate-200 rounded-xl font-bold flex items-center gap-1.5 transition-all cursor-pointer border border-slate-700 active:scale-95 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{isRefreshing ? 'Updating...' : 'Sync Live Mandi Ticker'}</span>
            </button>
          </div>

          <h1 className="text-2xl sm:text-4xl font-black font-display text-white tracking-tight">
            {t('priceIndex', 'National Mandi Index')} vs {t('appName', 'FasalCart')} Direct Payout
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
            {t(
              'featureFairPriceDesc',
              'Compare official APMC mandi modal rates across major Indian wholesale yards with direct farmer realizations unlocked via FasalCart zero-middlemen trading.'
            )}
          </p>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
            <TrendingUp className="w-6 h-6 text-emerald-700" />
          </div>
          <div>
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">{t('avgPriceLift', 'Average Price Lift')}</div>
            <div className="text-xl font-black text-emerald-700">+{avgLiftPercent}%</div>
            <div className="text-[10px] text-slate-400">{t('vsApmcCommission', 'vs APMC middleman commission')}</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center shrink-0">
            <Scale className="w-6 h-6 text-blue-700" />
          </div>
          <div>
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">{t('trackedCommodities', 'Tracked Commodities')}</div>
            <div className="text-xl font-black text-slate-900">{mandiPrices.length} {t('activeCrops', 'Active Crops')}</div>
            <div className="text-[10px] text-slate-400">{t('acrossStates', 'Across {count} States').replace('{count}', String(states.length - 1))}</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
            <Building className="w-6 h-6 text-amber-700" />
          </div>
          <div>
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">{t('dailyYardVolume', 'Daily Yard Volume')}</div>
            <div className="text-xl font-black text-slate-900">{(totalVolumeTracked || 0).toLocaleString()} MT</div>
            <div className="text-[10px] text-slate-400">{t('aggregatedEnam', 'Aggregated from e-NAM portals')}</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-800 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6 text-indigo-700" />
          </div>
          <div>
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">{t('escrowSettlement', 'Escrow Settlement')}</div>
            <div className="text-xl font-black text-indigo-700">T+1 Hours</div>
            <div className="text-[10px] text-slate-400">{t('guaranteedCredits', 'Guaranteed direct bank credits')}</div>
          </div>
        </div>
      </div>

      {/* Interactive Mandi Realization Calculator */}
      {selectedCalcMandi && (
        <div className="bg-gradient-to-br from-emerald-900 via-teal-950 to-slate-950 text-white rounded-3xl p-6 shadow-xl border border-emerald-800/50 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Calculator className="w-5 h-5 text-emerald-400" />
              <h2 className="text-base font-bold text-white">{t('farmerNetRealizationCalc', 'Farmer Net Realization Calculator')}</h2>
            </div>
            <span className="text-[11px] text-emerald-300 bg-emerald-500/20 px-3 py-1 rounded-full border border-emerald-400/30">
              ⚡ {t('calcBypassCommission', 'Calculate extra earnings by bypassing 8-12% commission agent cuts')}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center bg-white/5 p-4 rounded-2xl border border-white/10">
            <div>
              <label className="block text-[11px] font-bold text-emerald-200 mb-1">{t('selectCommodityMandi', 'Select Commodity / Mandi')}</label>
              <select
                value={calcCommodityId}
                onChange={(e) => setCalcCommodityId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-900/90 border border-emerald-500/40 rounded-xl text-xs font-semibold text-white focus:outline-none focus:ring-2 focus:ring-emerald-400 cursor-pointer"
              >
                {mandiPrices.map((m) => (
                  <option key={m.id} value={m.id} className="bg-slate-900 text-white">
                    {m.commodity} ({m.mandiName}, {m.state})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-emerald-200 mb-1">{t('quantityToSell', 'Quantity to Sell (Quintals)')}</label>
              <input
                type="number"
                min="1"
                max="5000"
                value={calcQuantityQuintals}
                onChange={(e) => setCalcQuantityQuintals(Math.max(1, Number(e.target.value) || 1))}
                className="w-full px-3 py-2 bg-slate-900/90 border border-emerald-500/40 rounded-xl text-xs font-mono font-bold text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
            </div>

            <div className="text-left space-y-1">
              <div className="text-[11px] text-slate-300">{t('apmcMandiGrossReturn', 'APMC Mandi Gross Return')}</div>
              <div className="font-mono text-base font-bold text-slate-300">
                ₹{((selectedCalcMandi.modalPrice || 0) * calcQuantityQuintals).toLocaleString()}
              </div>
              <div className="text-[10px] text-rose-300">
                -₹{Math.round((selectedCalcMandi.modalPrice || 0) * calcQuantityQuintals * 0.08).toLocaleString()} ({t('estArhatiyaCess', 'est. Arhatiya/Cess')})
              </div>
            </div>

            <div className="bg-emerald-500/20 border border-emerald-400/40 p-3.5 rounded-xl space-y-0.5">
              <div className="text-[10px] uppercase tracking-wider font-bold text-emerald-300">{t('fasalcartNetReturn', 'FasalCart Net Return')}</div>
              <div className="font-mono text-lg font-black text-emerald-300">
                ₹{(((selectedCalcMandi.fasalCartAvgPrice || Math.round((selectedCalcMandi.modalPrice || 2000) * 1.12))) * calcQuantityQuintals).toLocaleString()}
              </div>
              <div className="text-[11px] font-bold text-white flex items-center gap-1">
                <Coins className="w-3.5 h-3.5 text-amber-300" />
                <span>
                  +₹
                  {(
                    ((selectedCalcMandi.fasalCartAvgPrice || Math.round((selectedCalcMandi.modalPrice || 2000) * 1.12)) -
                      (selectedCalcMandi.modalPrice || 0)) *
                    calcQuantityQuintals
                  ).toLocaleString()}{' '}
                  {t('extraDirectIncome', 'Extra Direct Income')}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t('searchPlaceholder', 'Search crop, variety, or APMC mandi (e.g. Lasalgaon, Sehore, Onion, Basmati)...')}
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-slate-50/50 font-medium"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <div className="flex items-center gap-1.5">
            <Filter className="w-4 h-4 text-slate-500" />
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-emerald-600 bg-slate-50/50 text-xs cursor-pointer"
            >
              {states.map((s) => (
                <option key={s} value={s}>
                  {s === 'All' ? t('allIndianStates', 'All Indian States') : s}
                </option>
              ))}
            </select>
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-emerald-600 bg-slate-50/50 text-xs cursor-pointer"
          >
            <option value="gain">{t('sortByFarmerGain', 'Sort by: Highest Farmer Gain')}</option>
            <option value="modalPrice">{t('sortByModalRate', 'Sort by: APMC Modal Rate')}</option>
            <option value="trend">{t('sortByTrend', 'Sort by: 24h Trend %')}</option>
            <option value="commodity">{t('sortByCommodity', 'Sort by: Commodity Name')}</option>
          </select>
        </div>
      </div>

      {/* Mandi Rates Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs overflow-hidden space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm text-slate-900">
            {t('liveBenchmarks', 'Live Benchmarks')} ({filteredPrices.length} {t('recordsMatchingCriteria', 'records matching criteria')})
          </h3>
          <span className="text-[11px] text-slate-500">{t('pricesQuotedINR', 'Prices quoted in INR per Quintal (100 kg)')}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-[11px] bg-slate-50/80">
                <th className="py-3 px-3 font-semibold rounded-l-lg">{t('colCommodityVariety', 'Commodity & Variety')}</th>
                <th className="py-3 px-3 font-semibold">{t('colApmcMandiHub', 'APMC Mandi Hub')}</th>
                <th className="py-3 px-3 font-semibold">{t('colApmcModalRate', 'APMC Modal Rate')}</th>
                <th className="py-3 px-3 font-semibold">{t('colFasalCartNetPayout', 'FasalCart Net Payout')}</th>
                <th className="py-3 px-3 font-semibold">{t('colDirectFarmerGain', 'Direct Farmer Gain')}</th>
                <th className="py-3 px-3 font-semibold">{t('colGovtMspRef', 'Govt. MSP Ref')}</th>
                <th className="py-3 px-3 font-semibold">{t('colDailyArrival', 'Daily Arrival')}</th>
                <th className="py-3 px-3 font-semibold rounded-r-lg">{t('col24hTrend', '24h Trend')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredPrices.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500 font-medium">
                    {t('noMatchingMandiRecords', 'No matching mandi price records found. Try resetting filters.')}
                  </td>
                </tr>
              ) : (
                filteredPrices.map((m) => {
                  const fcPrice = m.fasalCartAvgPrice || Math.round(m.modalPrice * 1.12);
                  const diff = fcPrice - m.modalPrice;
                  const percentGain = ((diff / m.modalPrice) * 100).toFixed(1);
                  const commodityTitle = m.commodity || (m as any).cropName || 'Produce';

                  return (
                    <tr key={m.id} className="hover:bg-slate-50/90 transition-colors">
                      <td className="py-4 px-3 font-bold text-slate-900">
                        <div className="text-slate-900 font-bold">{commodityTitle}</div>
                        {m.variety && <div className="text-[10px] text-slate-500 font-normal">{m.variety}</div>}
                      </td>
                      <td className="py-4 px-3 text-slate-700">
                        <strong className="text-slate-900">{m.mandiName}</strong>
                        <div className="text-[10px] text-slate-500">
                          {m.district}, {m.state}
                        </div>
                      </td>
                      <td className="py-4 px-3 font-mono font-bold text-slate-900 text-sm">
                        ₹{(m.modalPrice || 0).toLocaleString()} / Qtl
                        <div className="text-[10px] text-slate-400 font-normal">
                          {t('range', 'Range')}: ₹{m.minPrice || 0} - ₹{m.maxPrice || 0}
                        </div>
                      </td>
                      <td className="py-4 px-3 font-mono font-bold text-emerald-700 text-base">
                        ₹{(fcPrice || 0).toLocaleString()} / Qtl
                      </td>
                      <td className="py-4 px-3">
                        <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-900 font-bold px-2 py-0.5 rounded-full text-[11px]">
                          <ArrowUpRight className="w-3.5 h-3.5 text-emerald-700" />
                          +₹{diff} (+{percentGain}%)
                        </span>
                      </td>
                      <td className="py-4 px-3 font-mono text-slate-600">
                        {m.mspRate && m.mspRate > 0 ? (
                          <span className="font-semibold text-slate-800">₹{(m.mspRate || 0).toLocaleString()}/Qtl</span>
                        ) : (
                          <span className="text-slate-400">{t('marketDriven', 'Market Driven')}</span>
                        )}
                      </td>
                      <td className="py-4 px-3 font-mono text-slate-600">
                        {m.arrivalQuantityMT ? `${(m.arrivalQuantityMT || 0).toLocaleString()} MT` : '850 MT'}
                      </td>
                      <td className="py-4 px-3">
                        {m.trend === 'up' ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-[11px] bg-emerald-50 px-2 py-0.5 rounded-md">
                            <TrendingUp className="w-3.5 h-3.5" />
                            +{m.priceChangePercent}%
                          </span>
                        ) : m.trend === 'down' ? (
                          <span className="inline-flex items-center gap-1 text-rose-600 font-bold text-[11px] bg-rose-50 px-2 py-0.5 rounded-md">
                            <TrendingDown className="w-3.5 h-3.5" />
                            {m.priceChangePercent}%
                          </span>
                        ) : (
                          <span className="text-slate-500 font-medium text-[11px] bg-slate-100 px-2 py-0.5 rounded-md">
                            {t('stable', 'Stable')} (0.0%)
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
