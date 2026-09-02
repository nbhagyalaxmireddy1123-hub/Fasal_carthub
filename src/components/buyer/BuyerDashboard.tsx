import React, { useState } from 'react';
import {
  ShoppingCart,
  Plus,
  Search,
  Filter,
  Truck,
  CloudRain,
  ShieldCheck,
  CheckCircle2,
  Package,
  ArrowRight,
  Sparkles,
  MapPin,
  Calendar,
  AlertCircle,
  TrendingUp,
  DollarSign,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { ProduceListing, Order, CropDemand, SupplyDemandMatch } from '../../types';

const sanitizeLettersOnly = (val: string) => val.replace(/[^a-zA-Z\u0900-\u0D7F\s]/g, '');
const sanitizeDigitsOnly = (val: string, maxLen?: number) => {
  const digits = val.replace(/\D/g, '');
  return maxLen ? digits.slice(0, maxLen) : digits;
};
const sanitizeDecimal = (val: string) => {
  const clean = val.replace(/[^0-9.]/g, '');
  const parts = clean.split('.');
  if (parts.length > 2) {
    return `${parts[0]}.${parts.slice(1).join('')}`;
  }
  return clean;
};

interface BuyerDashboardProps {
  produceListings: ProduceListing[];
  orders: Order[];
  demands: CropDemand[];
  matches: SupplyDemandMatch[];
  onCreateDemand: (demandData: Partial<CropDemand>) => void;
  onPlaceOrder: (produceId: string, quantity: number) => void;
  openReviewModal: (cropName?: string) => void;
  setCurrentView: (view: string) => void;
}

export const BuyerDashboard: React.FC<BuyerDashboardProps> = ({
  produceListings,
  orders,
  demands,
  matches,
  onCreateDemand,
  onPlaceOrder,
  openReviewModal,
  setCurrentView,
}) => {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [isDemandModalOpen, setIsDemandModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Post Demand Form State
  const [newDemand, setNewDemand] = useState({
    cropName: 'Nashik Red Onion',
    cropCategory: 'Vegetables' as const,
    varietyPreferred: 'Garwa Premium Grade A',
    quantityRequired: 120,
    targetPricePerUnit: 1950,
    qualityGradeRequired: 'Grade A (Export/Premium)' as const,
    maxMoisturePercent: 12.0,
    cityOrDistrict: 'Thane',
    state: 'Maharashtra',
    pincode: '421302',
    warehouseName: 'Central Fulfillment Hub - BigBasket',
    requiredByDate: new Date(Date.now() + 10 * 86400000).toISOString().split('T')[0],
    urgency: 'Immediate (Within 3 days)' as const,
  });

  const filteredProduce = produceListings.filter((p) => {
    const matchCat = selectedCategory === 'All' || p.cropCategory === selectedCategory;
    const matchSearch =
      !searchTerm ||
      p.cropName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.location?.district?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.variety?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCat && matchSearch;
  });

  const myOrders = orders;
  const totalProcuredVolumeQtl = myOrders.reduce((sum, o) => sum + o.quantity, 0);

  const handlePostDemandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateDemand({
      buyerId: user?.id || 'buyer_1',
      buyerName: user?.name || 'Vikram Sharma',
      buyerCompany: user?.companyName || 'BigBasket Fresh Logistics',
      cropName: newDemand.cropName,
      cropCategory: newDemand.cropCategory,
      varietyPreferred: newDemand.varietyPreferred,
      quantityRequired: Number(newDemand.quantityRequired),
      targetPricePerUnit: Number(newDemand.targetPricePerUnit),
      qualityGradeRequired: newDemand.qualityGradeRequired,
      maxMoisturePercent: Number(newDemand.maxMoisturePercent),
      deliveryLocation: {
        cityOrDistrict: newDemand.cityOrDistrict,
        state: newDemand.state,
        pincode: newDemand.pincode,
        warehouseName: newDemand.warehouseName,
      },
      requiredByDate: newDemand.requiredByDate,
      urgency: newDemand.urgency,
    });

    setIsDemandModalOpen(false);
    setTimeout(() => {
      openReviewModal(newDemand.cropName);
    }, 1500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-left text-xs">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-amber-400" />
            <span className="bg-emerald-500/10 text-emerald-400 font-bold text-xs px-2.5 py-0.5 rounded-full border border-emerald-400/30">
              Verified Institutional Buyer Portal
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-white">
            {user?.companyName || 'BigBasket Fresh Logistics'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            Sourcing Lead: {user?.name || 'Vikram Sharma'} • GSTIN: {user?.gstin || '27AABCR9912K1Z9'} • FSSAI: {user?.fssaiLicense || '10018022009871'}
          </p>
        </div>

        {/* Big Action: Post Demand */}
        <button
          onClick={() => setIsDemandModalOpen(true)}
          className="px-6 py-3.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-2 whitespace-nowrap"
        >
          <Plus className="w-5 h-5" />
          <span>Post Crop Demand</span>
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span>{t('procuredVolume', 'Procured Volume')}</span>
            <Package className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 font-mono">{totalProcuredVolumeQtl} Qtl</div>
          <div className="text-[11px] text-emerald-700 font-medium">{t('directFarmOrigin', 'Direct farm-gate origin')}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span>{t('activeOpenDemands', 'Active Open Demands')}</span>
            <ShoppingCart className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600 font-mono">{demands.length} {t('demands', 'Demands')}</div>
          <div className="text-[11px] text-slate-500">{t('broadcastingFarmers', 'Broadcasting to 45k+ farmers')}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span>{t('inTransitShipments', 'In-Transit Shipments')}</span>
            <Truck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 font-mono">
            {myOrders.filter((o) => o.status !== 'Delivered').length} Loads
          </div>
          <div className="text-[11px] text-emerald-700 font-medium">{t('liveWeatherMonitored', 'Live weather monitored')}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span>{t('costSaved', 'Procurement Cost Saved')}</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-700 font-mono">14.6%</div>
          <div className="text-[11px] text-emerald-700 font-medium">{t('zeroMandiSurcharge', 'Zero mandi trader surcharge')}</div>
        </div>
      </div>

      {/* UPCOMING DELIVERY ROUTE WEATHER & LOGISTICS SPOTLIGHT */}
      <div className="bg-slate-900 rounded-2xl p-6 sm:p-8 text-white border border-slate-800 space-y-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center">
              <CloudRain className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold flex items-center gap-2">
                <span>Active Delivery Corridor Weather Risk Analysis</span>
                <span className="text-[10px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full border border-blue-400/30">
                  Perishable Safe
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Continuous atmospheric monitoring across transit highways to prevent spoilage and ensure cargo integrity.
              </p>
            </div>
          </div>
          <button
            onClick={() => setCurrentView('logistics')}
            className="text-xs font-bold text-blue-400 hover:text-white flex items-center gap-1"
          >
            <span>Open Interactive Route Map</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {myOrders[0]?.routeWeather && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
            {/* Origin Weather */}
            <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700 space-y-2">
              <div className="flex items-center justify-between text-slate-400 text-[11px]">
                <span>1. Farm-Gate Origin</span>
                <span className="text-emerald-400 font-bold">Loaded</span>
              </div>
              <div className="text-sm font-bold text-white">
                {myOrders[0].routeWeather.originWeather.locationName}
              </div>
              <div className="text-2xl font-black text-amber-400 font-mono">
                {myOrders[0].routeWeather.originWeather.temperatureC}°C
              </div>
              <p className="text-[11px] text-slate-300">
                {myOrders[0].routeWeather.originWeather.condition} • Humidity: {myOrders[0].routeWeather.originWeather.humidityPercent}%
              </p>
            </div>

            {/* En-Route Weather */}
            <div className="bg-slate-800/80 p-4 rounded-xl border border-blue-600/40 space-y-2">
              <div className="flex items-center justify-between text-slate-400 text-[11px]">
                <span>2. Transit Highway Corridor</span>
                <span className="text-amber-400 font-bold">In Transit</span>
              </div>
              <div className="text-sm font-bold text-white">
                {myOrders[0].routeWeather.enRouteWeather.locationName}
              </div>
              <div className="text-2xl font-black text-blue-400 font-mono">
                {myOrders[0].routeWeather.enRouteWeather.temperatureC}°C
              </div>
              <p className="text-[11px] text-slate-300">
                {myOrders[0].routeWeather.enRouteWeather.condition} • Rain Risk: {myOrders[0].routeWeather.enRouteWeather.precipitationRiskPercent}%
              </p>
            </div>

            {/* Destination Weather */}
            <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700 space-y-2">
              <div className="flex items-center justify-between text-slate-400 text-[11px]">
                <span>3. Buyer Fulfillment Hub</span>
                <span className="text-slate-400 font-bold">Unloading Ready</span>
              </div>
              <div className="text-sm font-bold text-white">
                {myOrders[0].routeWeather.destinationWeather.locationName}
              </div>
              <div className="text-2xl font-black text-emerald-400 font-mono">
                {myOrders[0].routeWeather.destinationWeather.temperatureC}°C
              </div>
              <p className="text-[11px] text-slate-300">
                {myOrders[0].routeWeather.destinationWeather.condition} • Humidity: {myOrders[0].routeWeather.destinationWeather.humidityPercent}%
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Marketplace Catalog for Procurement */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Procure Farm Lots Directly ({filteredProduce.length} Available)
            </h2>
            <p className="text-slate-500 text-xs">
              Verified quality grades with batch certificates and instant farm-gate pickup dispatch.
            </p>
          </div>

          {/* Search & Category Filter */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search crop or district..."
                className="pl-8 pr-3 py-1.5 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-slate-50/50"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-1.5 border border-slate-300 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-emerald-600 focus:outline-none bg-slate-50/50"
            >
              <option value="All">All Categories</option>
              <option value="Vegetables">Vegetables</option>
              <option value="Grains & Cereals">Grains & Cereals</option>
              <option value="Pulses & Oilseeds">Pulses & Oilseeds</option>
              <option value="Fruits">Fruits</option>
              <option value="Spices">Spices</option>
            </select>
          </div>
        </div>

        {/* Catalog Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProduce.map((prod) => (
            <div
              key={prod.id}
              className="bg-slate-50/70 rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between hover:shadow-md transition-shadow"
            >
              <div className="relative h-44 bg-slate-200">
                <img src={prod.imageUrl} alt={prod.cropName} className="w-full h-full object-cover" />
                <div className="absolute top-2.5 left-2.5 bg-slate-900/90 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 rounded-md border border-slate-700">
                  {prod.qualityGrade.split(' ')[0]} {prod.qualityGrade.split(' ')[1]}
                </div>
              </div>

              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Seller: <strong>{prod.sellerName}</strong></span>
                    <span>{prod.location.district}, {prod.location.state}</span>
                  </div>
                  <h3 className="font-bold text-sm text-slate-900 mt-1">{prod.cropName}</h3>
                  <p className="text-[11px] text-slate-600 truncate">{prod.variety}</p>
                </div>

                <div className="bg-white p-2.5 rounded-xl border border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-slate-500">Asking Price:</span>
                    <div className="font-bold text-emerald-800 font-mono text-sm">
                      ₹{prod.pricePerUnit.toLocaleString()} / Qtl
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-slate-500">Available:</span>
                    <div className="font-bold text-slate-800 font-mono text-sm">
                      {prod.quantityAvailable} Qtl
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    onPlaceOrder(prod.id, prod.minOrderQuantity || 20);
                    openReviewModal(prod.cropName);
                  }}
                  className="w-full py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-1.5 text-xs shadow-xs"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span>Procure ({prod.minOrderQuantity || 20} Qtl) & Lock Escrow</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* POST CROP DEMAND MODAL */}
      {isDemandModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
            <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
              <div>
                <h3 className="font-bold text-base font-display">Post Crop Procurement Demand</h3>
                <p className="text-xs text-slate-300">
                  Broadcast requirement to 45,000+ farmers & FPOs with automated smart matching
                </p>
              </div>
              <button onClick={() => setIsDemandModalOpen(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePostDemandSubmit} className="p-6 space-y-4 overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Crop Name (Letters only)</label>
                  <input
                    type="text"
                    value={newDemand.cropName}
                    onChange={(e) => setNewDemand({ ...newDemand, cropName: sanitizeLettersOnly(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 bg-slate-50/50"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={newDemand.cropCategory}
                    onChange={(e) => setNewDemand({ ...newDemand, cropCategory: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 bg-slate-50/50"
                  >
                    <option value="Vegetables">Vegetables</option>
                    <option value="Grains & Cereals">Grains & Cereals</option>
                    <option value="Pulses & Oilseeds">Pulses & Oilseeds</option>
                    <option value="Fruits">Fruits</option>
                    <option value="Spices">Spices</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Quantity (Quintals, Numbers)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={newDemand.quantityRequired}
                    onChange={(e) => setNewDemand({ ...newDemand, quantityRequired: Number(sanitizeDecimal(e.target.value)) || 0 })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 bg-slate-50/50 font-mono"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Target Price (₹/Qtl, Numbers)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={newDemand.targetPricePerUnit}
                    onChange={(e) => setNewDemand({ ...newDemand, targetPricePerUnit: Number(sanitizeDigitsOnly(e.target.value)) || 0 })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 bg-slate-50/50 font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Quality Grade Required</label>
                  <select
                    value={newDemand.qualityGradeRequired}
                    onChange={(e) => setNewDemand({ ...newDemand, qualityGradeRequired: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 bg-slate-50/50"
                  >
                    <option value="Grade A (Export/Premium)">Grade A (Export/Premium)</option>
                    <option value="Grade B (Commercial High)">Grade B (Commercial High)</option>
                    <option value="Grade C (Processing/Standard)">Grade C (Processing/Standard)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Required By Date</label>
                  <input
                    type="date"
                    value={newDemand.requiredByDate}
                    onChange={(e) => setNewDemand({ ...newDemand, requiredByDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 bg-slate-50/50"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Delivery Warehouse Hub Location
                </label>
                <input
                  type="text"
                  value={newDemand.warehouseName}
                  onChange={(e) => setNewDemand({ ...newDemand, warehouseName: e.target.value })}
                  placeholder="e.g. Central Sourcing Warehouse Hub, Thane, Maharashtra"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 bg-slate-50/50"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsDemandModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-xs transition-all"
                >
                  Publish Demand & Run Matcher
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
