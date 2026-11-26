import React, { useState, useEffect } from 'react';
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
  RefreshCw,
  Clock,
  Layers,
  FileText,
  User,
  Phone,
  Check,
  Building2,
  Trash2,
  Eye,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { ProduceListing, Order, CropDemand, SupplyDemandMatch, CropCategory, QualityGrade } from '../../types';
import { demandService } from '../../services/demandService';
import { orderService } from '../../services/orderService';
import { produceService } from '../../services/produceService';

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
  onSelectProcure?: (produce: ProduceListing) => void;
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
  onSelectProcure,
}) => {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [activeTab, setActiveTab] = useState<'catalog' | 'orders' | 'demands' | 'analytics'>('catalog');
  const [isDemandModalOpen, setIsDemandModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedGrade, setSelectedGrade] = useState<string>('All');
  const [onlyOrganic, setOnlyOrganic] = useState(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortBy, setSortBy] = useState<'price_asc' | 'price_desc' | 'qty_desc'>('price_asc');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedOrderDetails, setSelectedOrderDetails] = useState<Order | null>(null);
  const [isSubmittingDemand, setIsSubmittingDemand] = useState(false);
  const [demandSuccessMessage, setDemandSuccessMessage] = useState<string | null>(null);

  // Post Demand Form State
  const [newDemand, setNewDemand] = useState({
    cropName: 'Nashik Red Onion',
    cropCategory: 'Vegetables' as CropCategory,
    varietyPreferred: 'Garwa Premium Grade A',
    quantityRequired: 120,
    targetPricePerUnit: 1950,
    qualityGradeRequired: 'Grade A (Export/Premium)' as QualityGrade,
    maxMoisturePercent: 12.0,
    cityOrDistrict: 'Thane',
    state: 'Maharashtra',
    pincode: '421302',
    warehouseName: 'Central Sourcing Fulfillment Hub - BigBasket',
    requiredByDate: new Date(Date.now() + 10 * 86400000).toISOString().split('T')[0],
    urgency: 'Immediate (Within 3 days)',
  });

  // Filter produce listings from database
  const filteredProduce = produceListings
    .filter((p) => {
      const matchCat = selectedCategory === 'All' || p.cropCategory === selectedCategory;
      const matchGrade = selectedGrade === 'All' || p.qualityGrade.includes(selectedGrade);
      const matchOrganic = !onlyOrganic || p.organicCertified;
      const matchSearch =
        !searchTerm ||
        p.cropName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.location?.district?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.location?.state?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.variety?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchCat && matchGrade && matchOrganic && matchSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'price_asc') return a.pricePerUnit - b.pricePerUnit;
      if (sortBy === 'price_desc') return b.pricePerUnit - a.pricePerUnit;
      return b.quantityAvailable - a.quantityAvailable;
    });

  const myOrders = orders.filter((o) => o.buyerId === user?.id || o.buyerId === 'usr-buyer-01' || user?.role === 'buyer');
  const totalProcuredVolumeQtl = myOrders.reduce((sum, o) => sum + (o.quantity || 0), 0);
  const totalEscrowDeposited = myOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const activeShipmentsCount = myOrders.filter((o) => o.status !== 'Delivered' && o.status !== 'Cancelled').length;

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      // Trigger background refreshes
      await Promise.all([
        produceService.getProduceListings(),
        demandService.getDemands(),
        orderService.getOrders(user?.id, 'buyer'),
      ]);
    } catch (err) {
      console.warn('Refresh notice:', err);
    } finally {
      setTimeout(() => setIsRefreshing(false), 500);
    }
  };

  const handlePostDemandSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingDemand(true);

    try {
      const demandData: Partial<CropDemand> = {
        buyerId: user?.id || 'usr-buyer-01',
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
        urgency: newDemand.urgency as any,
      };

      await onCreateDemand(demandData);

      setDemandSuccessMessage(`Demand for ${newDemand.quantityRequired} Qtl ${newDemand.cropName} broadcasted successfully!`);
      setIsDemandModalOpen(false);

      setTimeout(() => {
        setDemandSuccessMessage(null);
        openReviewModal(newDemand.cropName);
      }, 2500);
    } catch (err: any) {
      console.error('Post demand error:', err);
    } finally {
      setIsSubmittingDemand(false);
    }
  };

  const handleDeleteDemand = async (demandId: string) => {
    if (window.confirm('Are you sure you want to cancel and remove this demand broadcast?')) {
      await demandService.deleteDemand(demandId);
      handleRefresh();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-left text-xs">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-amber-400" />
            <span className="bg-emerald-500/10 text-emerald-400 font-bold text-xs px-2.5 py-0.5 rounded-full border border-emerald-400/30">
              {t('verifiedBuyerPortal', 'Verified Institutional Buyer Portal')}
            </span>
            <span className="bg-blue-500/10 text-blue-400 text-[11px] font-semibold px-2 py-0.5 rounded-full border border-blue-400/30 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" />
              Verified Sourcing Network
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-white">
            {user?.companyName || 'BigBasket Fresh Logistics'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            {t('sourcingLead', 'Sourcing Lead')}: {user?.name || 'Vikram Sharma'} • GSTIN: {user?.gstin || '27AABCR9912K1Z9'} • FSSAI: {user?.fssaiLicense || '10018022009871'}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-700 shadow-sm transition-all cursor-pointer flex items-center gap-2"
            title="Refresh records"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-emerald-400' : ''}`} />
            <span className="hidden sm:inline text-xs font-semibold">Refresh</span>
          </button>

          <button
            onClick={() => setIsDemandModalOpen(true)}
            className="px-5 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t('createDemand', 'Post Crop Demand')}</span>
          </button>
        </div>
      </div>

      {/* Success Notification Alert */}
      {demandSuccessMessage && (
        <div className="bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 p-4 rounded-xl flex items-center gap-3 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <p className="font-semibold text-xs">{demandSuccessMessage}</p>
        </div>
      )}

      {/* Metric Overview Cards */}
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
            <span>{t('activeOpenDemands', 'Active Crop Demands')}</span>
            <ShoppingCart className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600 font-mono">{demands.length} Demands</div>
          <div className="text-[11px] text-slate-500">{t('broadcastingFarmers', 'Broadcasting to 45,000+ farmers')}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span>{t('inTransitShipments', 'Active Orders & Transit')}</span>
            <Truck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 font-mono">{activeShipmentsCount} Loads</div>
          <div className="text-[11px] text-emerald-700 font-medium">{t('liveWeatherMonitored', 'Live weather monitored')}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span>Escrow Protected Capital</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-emerald-700 font-mono">₹{totalEscrowDeposited.toLocaleString()}</div>
          <div className="text-[11px] text-emerald-700 font-medium">100% bank escrow guaranteed</div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('catalog')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'catalog'
              ? 'bg-emerald-700 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Procure Produce Catalog ({filteredProduce.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'orders'
              ? 'bg-emerald-700 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Truck className="w-4 h-4" />
          <span>My Orders & Transit ({myOrders.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('demands')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'demands'
              ? 'bg-emerald-700 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>My Broadcast Demands ({demands.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer ${
            activeTab === 'analytics'
              ? 'bg-emerald-700 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Weather & Sourcing Insights</span>
        </button>
      </div>

      {/* ======================================================== */}
      {/* TAB 1: PRODUCE CATALOG (SEARCH, FILTER & INSTANT ORDER)   */}
      {/* ======================================================== */}
      {activeTab === 'catalog' && (
        <div className="space-y-6">
          {/* Search & Filter Controls */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              {/* Search Bar */}
              <div className="md:col-span-4 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search crop, variety, or district in database..."
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 focus:outline-none text-xs bg-slate-50/50"
                />
              </div>

              {/* Category Dropdown */}
              <div className="md:col-span-3">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-semibold focus:ring-2 focus:ring-emerald-600 text-xs bg-slate-50/50"
                >
                  <option value="All">All Categories</option>
                  <option value="Vegetables">Vegetables</option>
                  <option value="Grains & Cereals">Grains & Cereals</option>
                  <option value="Pulses & Oilseeds">Pulses & Oilseeds</option>
                  <option value="Fruits">Fruits</option>
                  <option value="Spices">Spices</option>
                </select>
              </div>

              {/* Quality Grade Filter */}
              <div className="md:col-span-2">
                <select
                  value={selectedGrade}
                  onChange={(e) => setSelectedGrade(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-semibold focus:ring-2 focus:ring-emerald-600 text-xs bg-slate-50/50"
                >
                  <option value="All">All Quality Grades</option>
                  <option value="Grade A">Grade A (Export)</option>
                  <option value="Grade B">Grade B (Commercial)</option>
                  <option value="Grade C">Grade C (Processing)</option>
                </select>
              </div>

              {/* Sort Dropdown */}
              <div className="md:col-span-2">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-semibold focus:ring-2 focus:ring-emerald-600 text-xs bg-slate-50/50"
                >
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                  <option value="qty_desc">Stock Available</option>
                </select>
              </div>

              {/* Organic Certified Toggle */}
              <div className="md:col-span-1 flex items-center justify-end">
                <label className="flex items-center gap-1.5 text-slate-700 font-bold cursor-pointer select-none text-[11px]">
                  <input
                    type="checkbox"
                    checked={onlyOrganic}
                    onChange={(e) => setOnlyOrganic(e.target.checked)}
                    className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                  />
                  <span>Organic</span>
                </label>
              </div>
            </div>
          </div>

          {/* Produce Lots Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProduce.map((prod) => {
              const isAvailable = (prod.quantityAvailable || 0) > 0;
              const mandiSavings = prod.marketReferencePrice && prod.marketReferencePrice > prod.pricePerUnit
                ? prod.marketReferencePrice - prod.pricePerUnit
                : null;

              return (
                <div
                  key={prod.id}
                  className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between hover:shadow-lg transition-all group"
                >
                  <div className="relative h-48 bg-slate-100 overflow-hidden">
                    <img
                      src={prod.imageUrl}
                      alt={prod.cropName}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 left-3 bg-slate-900/90 text-white font-bold text-[10px] px-2.5 py-1 rounded-md backdrop-blur-xs border border-slate-700">
                      {prod.qualityGrade}
                    </div>

                    {prod.organicCertified && (
                      <div className="absolute top-3 right-3 bg-amber-400 text-slate-950 font-bold text-[10px] px-2.5 py-1 rounded-md shadow-xs">
                        Organic Certified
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
                          {prod.location?.district || 'Nashik'}, {prod.location?.state || 'Maharashtra'}
                        </span>
                        <span className="font-semibold text-slate-700">
                          Seller: {prod.sellerName}
                        </span>
                      </div>

                      <h3 className="font-bold text-base text-slate-900 mt-1">{prod.cropName}</h3>
                      <p className="text-slate-600 text-xs line-clamp-1">{prod.variety}</p>
                    </div>

                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 font-medium">Seller Asking Price:</span>
                        <strong className="text-emerald-800 font-mono text-base">
                          ₹{(prod.pricePerUnit || 0).toLocaleString()} / Qtl
                        </strong>
                      </div>

                      {prod.marketReferencePrice && (
                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span>Nearest Mandi Benchmark:</span>
                          <span className="font-mono text-slate-700">
                            ₹{prod.marketReferencePrice.toLocaleString()} / Qtl
                          </span>
                        </div>
                      )}

                      {mandiSavings && mandiSavings > 0 && (
                        <div className="flex items-center justify-between text-[11px] text-emerald-700 font-bold">
                          <span>Direct Procurement Savings:</span>
                          <span>-₹{mandiSavings}/Qtl cheaper</span>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-[11px] text-slate-600 pt-1.5 border-t border-slate-200 font-semibold">
                        <span>Available Stock:</span>
                        <span className={`font-mono ${isAvailable ? 'text-slate-900' : 'text-rose-600'}`}>
                          {prod.quantityAvailable} Qtl {isAvailable ? `(Min: ${prod.minOrderQuantity || 10} Qtl)` : ''}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        if (onSelectProcure) {
                          onSelectProcure(prod);
                        } else {
                          onPlaceOrder(prod.id, prod.minOrderQuantity || 20);
                          openReviewModal(prod.cropName);
                        }
                      }}
                      disabled={!isAvailable}
                      className={`w-full py-2.5 font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 text-xs shadow-xs cursor-pointer ${
                        isAvailable
                          ? 'bg-emerald-700 hover:bg-emerald-800 text-white hover:shadow-md'
                          : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>{isAvailable ? `Procure Lot (${prod.minOrderQuantity || 10} Qtl Min)` : 'Lot Unavailable'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredProduce.length === 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4">
              <Package className="w-12 h-12 text-slate-400 mx-auto" />
              <div>
                <h3 className="text-base font-bold text-slate-900">No produce lots found matching your filter</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                  Try adjusting your search criteria, or post a crop procurement demand so farmers can fulfill your requirement directly.
                </p>
              </div>
              <button
                onClick={() => setIsDemandModalOpen(true)}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs"
              >
                Post Custom Demand Requirement
              </button>
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: MY ORDERS & REAL-TIME LOGISTICS TRACKING           */}
      {/* ======================================================== */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">Active Purchase Orders & Escrow Tracking</h2>
                <p className="text-slate-500 text-xs">
                  Real-time lifecycle monitoring, cold chain telemetry, and automated escrow settlement upon delivery acceptance.
                </p>
              </div>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                {myOrders.length} Recorded Orders
              </span>
            </div>

            <div className="space-y-4">
              {myOrders.map((order) => {
                const isDelivered = order.status === 'Delivered';
                const progressPct = isDelivered ? 100 : order.status === 'In Transit' || order.status === 'Picked Up' ? 70 : 30;

                return (
                  <div
                    key={order.id}
                    className="border border-slate-200 rounded-2xl p-5 hover:border-slate-300 transition-all bg-slate-50/50 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-slate-900 font-mono">{order.orderNumber || order.id}</span>
                          <span
                            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                              isDelivered
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {order.status}
                          </span>
                          <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">
                            {order.paymentStatus || 'Escrow Deposited'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Order Date: {order.orderDate} • Seller: {order.sellerName || 'Verified Kisan Member'}
                        </p>
                      </div>

                      <div className="text-right">
                        <div className="font-bold font-mono text-base text-emerald-800">
                          ₹{(order.totalAmount || 0).toLocaleString()}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {order.quantity} Qtl {order.cropName} @ ₹{order.unitPrice}/Qtl
                        </div>
                      </div>
                    </div>

                    {/* Order Transit Progress */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[11px] text-slate-600 font-semibold">
                        <span>Transit & Delivery Progress</span>
                        <span>{progressPct}% Completed</span>
                      </div>
                      <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>

                    {/* Logistics Vehicle & Driver Info */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-3 rounded-xl border border-slate-200 text-[11px]">
                      <div>
                        <span className="text-slate-400 block">Assigned Transport:</span>
                        <strong className="text-slate-800 font-mono flex items-center gap-1">
                          <Truck className="w-3.5 h-3.5 text-emerald-600" />
                          {order.vehicleNumber || 'MH-15-EG-8821'}
                        </strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Driver Contact:</span>
                        <span className="text-slate-800 font-medium">
                          {order.driverName || 'Santosh Shinde'} ({order.driverPhone || '+91 98224 55110'})
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Delivery Destination:</span>
                        <span className="text-slate-800 font-medium truncate block">
                          {order.buyerLocation || 'Bhiwandi Central Fulfillment Hub'}
                        </span>
                      </div>
                    </div>

                    {/* Weather Snapshot */}
                    {order.routeWeather && (
                      <div className="bg-slate-900 text-white p-3 rounded-xl flex items-center justify-between text-[11px]">
                        <div className="flex items-center gap-2">
                          <CloudRain className="w-4 h-4 text-blue-400" />
                          <span>
                            Highway Corridor Weather: <strong>{order.routeWeather.enRouteWeather?.temperatureC || 28}°C, {order.routeWeather.enRouteWeather?.condition || 'Optimal'}</strong>
                          </span>
                        </div>
                        <span className="text-emerald-400 font-bold bg-emerald-500/20 px-2 py-0.5 rounded-full text-[10px]">
                          Cold Chain Intact
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}

              {myOrders.length === 0 && (
                <div className="text-center py-8 text-slate-500">
                  <Truck className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                  <p className="font-semibold text-xs">No active orders yet.</p>
                  <p className="text-[11px] text-slate-400">Explore the produce catalog to place your first farm-gate procurement order.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 3: MY CROP DEMANDS & SMART MATCHING                   */}
      {/* ======================================================== */}
      {activeTab === 'demands' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Broadcast Crop Demands</h2>
                <p className="text-slate-500 text-xs">
                  Your procurement requirements broadcasted live across 45,000+ verified farmers and FPOs with automated AI lot matching.
                </p>
              </div>

              <button
                onClick={() => setIsDemandModalOpen(true)}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Post New Demand</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {demands.map((demand) => (
                <div
                  key={demand.id}
                  className="border border-slate-200 rounded-2xl p-5 bg-slate-50/70 hover:border-slate-300 transition-all space-y-3"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900">{demand.cropName}</span>
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                          {demand.status || 'Open'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Variety: {demand.varietyPreferred} • Grade: {demand.qualityGradeRequired}
                      </p>
                    </div>

                    <button
                      onClick={() => handleDeleteDemand(demand.id)}
                      className="text-slate-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
                      title="Cancel Demand"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="bg-white p-3 rounded-xl border border-slate-200 grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-400 block">Required Quantity:</span>
                      <strong className="text-slate-800 font-mono text-xs">{demand.quantityRequired} {demand.unit || 'Quintals'}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Target Purchase Price:</span>
                      <strong className="text-emerald-800 font-mono text-xs">₹{demand.targetPricePerUnit.toLocaleString()} / Qtl</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Required By Date:</span>
                      <span className="text-slate-700 font-medium">{demand.requiredByDate}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Delivery Location:</span>
                      <span className="text-slate-700 font-medium truncate block">
                        {demand.deliveryLocation?.cityOrDistrict || 'Bhiwandi Hub'}, {demand.deliveryLocation?.state || 'Maharashtra'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200">
                    <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      Live Matcher Active
                    </span>
                    <span>Broadcasting to FPOs</span>
                  </div>
                </div>
              ))}

              {demands.length === 0 && (
                <div className="col-span-2 text-center py-8 text-slate-500">
                  <FileText className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                  <p className="font-semibold text-xs">No active demands posted yet.</p>
                  <p className="text-[11px] text-slate-400">Click &apos;Post New Demand&apos; above to broadcast requirements to thousands of farmers.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 4: WEATHER & SOURCING LOGISTICS INSIGHTS              */}
      {/* ======================================================== */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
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
                className="text-xs font-bold text-blue-400 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <span>Open Interactive Route Map</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
              <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700 space-y-2">
                <div className="flex items-center justify-between text-slate-400 text-[11px]">
                  <span>1. Farm-Gate Origin</span>
                  <span className="text-emerald-400 font-bold">Loaded</span>
                </div>
                <div className="text-sm font-bold text-white">Nashik District (Lasalgaon Cluster)</div>
                <div className="text-2xl font-black text-amber-400 font-mono">28°C</div>
                <p className="text-[11px] text-slate-300">Clear Skies • Humidity: 55% • Spoilage Risk: Minimal</p>
              </div>

              <div className="bg-slate-800/80 p-4 rounded-xl border border-blue-600/40 space-y-2">
                <div className="flex items-center justify-between text-slate-400 text-[11px]">
                  <span>2. Transit Highway Corridor</span>
                  <span className="text-amber-400 font-bold">In Transit</span>
                </div>
                <div className="text-sm font-bold text-white">NH-160 Kasara Ghat Highway</div>
                <div className="text-2xl font-black text-blue-400 font-mono">26°C</div>
                <p className="text-[11px] text-slate-300">Partly Cloudy • Rain Risk: 15% • Cold Chain Active</p>
              </div>

              <div className="bg-slate-800/80 p-4 rounded-xl border border-slate-700 space-y-2">
                <div className="flex items-center justify-between text-slate-400 text-[11px]">
                  <span>3. Buyer Fulfillment Hub</span>
                  <span className="text-slate-400 font-bold">Unloading Ready</span>
                </div>
                <div className="text-sm font-bold text-white">Bhiwandi Central Mega Hub</div>
                <div className="text-2xl font-black text-emerald-400 font-mono">30°C</div>
                <p className="text-[11px] text-slate-300">Dry & Sunny • Docks Pre-cleared for Inspection</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* POST CROP DEMAND MODAL                                   */}
      {/* ======================================================== */}
      {isDemandModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
            <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
              <div>
                <h3 className="font-bold text-base font-display">Post Crop Procurement Demand</h3>
                <p className="text-xs text-slate-300">
                  Broadcast requirement to 45,000+ verified farmers & FPOs across India
                </p>
              </div>
              <button
                onClick={() => setIsDemandModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePostDemandSubmit} className="p-6 space-y-4 overflow-y-auto text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Crop Name (Letters only)</label>
                  <input
                    type="text"
                    value={newDemand.cropName}
                    onChange={(e) => setNewDemand({ ...newDemand, cropName: sanitizeLettersOnly(e.target.value) })}
                    placeholder="e.g. Nashik Red Onion"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 bg-slate-50/50 text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={newDemand.cropCategory}
                    onChange={(e) => setNewDemand({ ...newDemand, cropCategory: e.target.value as any })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 bg-slate-50/50 text-xs font-medium"
                  >
                    <option value="Vegetables">Vegetables</option>
                    <option value="Grains & Cereals">Grains & Cereals</option>
                    <option value="Pulses & Oilseeds">Pulses & Oilseeds</option>
                    <option value="Fruits">Fruits</option>
                    <option value="Spices">Spices</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Variety Preferred</label>
                <input
                  type="text"
                  value={newDemand.varietyPreferred}
                  onChange={(e) => setNewDemand({ ...newDemand, varietyPreferred: e.target.value })}
                  placeholder="e.g. Garwa Grade A / Sharbati"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 bg-slate-50/50 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Quantity (Quintals, Numbers)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={newDemand.quantityRequired}
                    onChange={(e) => setNewDemand({ ...newDemand, quantityRequired: Number(sanitizeDecimal(e.target.value)) || 0 })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 bg-slate-50/50 font-mono text-xs"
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
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 bg-slate-50/50 font-mono text-xs"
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
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 bg-slate-50/50 text-xs font-medium"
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
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 bg-slate-50/50 text-xs"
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
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 bg-slate-50/50 text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsDemandModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingDemand}
                  className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-xs transition-all text-xs cursor-pointer flex items-center gap-2"
                >
                  {isSubmittingDemand ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Broadcasting to DB...</span>
                    </>
                  ) : (
                    <span>Publish Demand & Run Matcher</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
