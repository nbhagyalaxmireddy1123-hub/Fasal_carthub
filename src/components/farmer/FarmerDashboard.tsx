import React, { useState } from 'react';
import {
  Plus,
  TrendingUp,
  Package,
  Clock,
  CheckCircle2,
  AlertCircle,
  Truck,
  Sparkles,
  MapPin,
  Calendar,
  Layers,
  ArrowRight,
  ShieldCheck,
  X,
  Star,
  DollarSign,
  Droplets,
  ChevronRight,
  Info,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { ProduceListing, Order, SupplyDemandMatch, CropDemand } from '../../types';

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

interface FarmerDashboardProps {
  produceListings: ProduceListing[];
  orders: Order[];
  demands: CropDemand[];
  matches: SupplyDemandMatch[];
  onCreateProduce: (produceData: Partial<ProduceListing>) => void;
  onUpdateOrderStatus: (orderId: string, status: any, note?: string) => void;
  openReviewModal: (cropName?: string) => void;
  setCurrentView: (view: string) => void;
}

export const FarmerDashboard: React.FC<FarmerDashboardProps> = ({
  produceListings,
  orders,
  demands,
  matches,
  onCreateProduce,
  onUpdateOrderStatus,
  openReviewModal,
  setCurrentView,
}) => {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [isListingModalOpen, setIsListingModalOpen] = useState(false);
  const [listingStep, setListingStep] = useState(1);

  // Form State for 3-Step Sell Produce Wizard
  const [newCrop, setNewCrop] = useState({
    cropName: 'Onion',
    cropCategory: 'Vegetables' as const,
    variety: 'Garwa / Late Kharif Superior',
    quantityAvailable: 150,
    minOrderQuantity: 10,
    unit: 'Quintal' as const,
    pricePerUnit: 1950,
    qualityGrade: 'Grade A (Export/Premium)' as const,
    moistureContentPercent: 11.5,
    organicCertified: false,
    harvestDate: new Date().toISOString().split('T')[0],
    district: user?.location?.district || 'Nashik',
    state: user?.location?.state || 'Maharashtra',
    pincode: user?.location?.pincode || '422001',
    mandiNearby: 'Lasalgaon APMC',
    description: 'Freshly harvested onions cured under shaded aeration, excellent pungency and storage shelf life.',
    imageUrl: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=800&q=80',
  });

  // Filter listings belonging to this farmer (or all for demo)
  const myProduce = produceListings;
  const myOrders = orders;
  const myMatches = matches.filter((m) => m.cropMatch);

  const totalEarningsINR = myOrders.reduce((sum, o) => sum + (o.netFarmerRealization || o.totalAmount), 0);
  const activeListingsVolume = myProduce.reduce((sum, p) => sum + p.quantityAvailable, 0);

  const handleFinishListing = (e: React.FormEvent) => {
    e.preventDefault();
    onCreateProduce({
      sellerId: user?.id || 'farmer_1',
      sellerName: user?.name || 'Ramesh Patil (Kisan)',
      sellerRole: 'farmer',
      cropName: newCrop.cropName,
      cropCategory: newCrop.cropCategory,
      variety: newCrop.variety,
      quantityAvailable: Number(newCrop.quantityAvailable),
      minOrderQuantity: Number(newCrop.minOrderQuantity),
      unit: newCrop.unit,
      pricePerUnit: Number(newCrop.pricePerUnit),
      marketReferencePrice: Math.round(Number(newCrop.pricePerUnit) * 0.91),
      qualityGrade: newCrop.qualityGrade,
      moistureContentPercent: Number(newCrop.moistureContentPercent),
      organicCertified: newCrop.organicCertified,
      harvestDate: newCrop.harvestDate,
      location: {
        district: newCrop.district,
        state: newCrop.state,
        pincode: newCrop.pincode,
        mandiNearby: newCrop.mandiNearby,
      },
      imageUrl: newCrop.imageUrl,
      description: newCrop.description,
    });

    setIsListingModalOpen(false);
    setListingStep(1);
    // Prompt review after successful produce listing
    setTimeout(() => {
      openReviewModal(newCrop.cropName);
    }, 1500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-left">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xl">👨‍🌾</span>
            <span className="bg-emerald-500/10 text-emerald-400 font-bold text-xs px-2.5 py-0.5 rounded-full border border-emerald-400/30">
              {t('roleFarmer', 'Verified Kisan Portal')}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-white">
            {t('welcomeBack', 'Welcome back')}, {user?.name || 'Ramesh Patil'}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
            {user?.location?.district || 'Nashik'}, {user?.location?.state || 'Maharashtra'} • Land: {user?.landAreaAcres || '5.5'} Acres • {t('escrowSecured', 'Direct Bank Account Linked & Active')}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => {
              setListingStep(1);
              setIsListingModalOpen(true);
            }}
            className="px-6 py-3.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            <span>{t('ctaSellProduce', 'Sell Produce (3 Steps)')}</span>
          </button>
        </div>
      </div>

      {/* Metric Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span>{t('availableQty', 'Active Produce Volume')}</span>
            <Package className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 font-mono">{activeListingsVolume} Qtl</div>
          <div className="text-[11px] text-emerald-700 font-medium">{t('activeListingsCount', 'Across listed crops')}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span>{t('totalRevenue', 'Total Realized Earnings')}</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 font-mono">₹{totalEarningsINR.toLocaleString()}</div>
          <div className="text-[11px] text-emerald-700 font-medium">{t('escrowSecured', '100% Escrow Direct Settlement')}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span>{t('myOrders', 'Pending Farm-Gate Pickups')}</span>
            <Truck className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-slate-900 font-mono">
            {myOrders.filter((o) => o.status !== 'Delivered').length} Loads
          </div>
          <div className="text-[11px] text-slate-500">{t('transitStatus', 'Logistics Assigned')}</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-500">
            <span>{t('smartMatches', 'Smart Buyer Matches')}</span>
            <Sparkles className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-amber-600 font-mono">{myMatches.length} Buyers</div>
          <div className="text-[11px] text-emerald-700 font-medium">{t('matchedDemandsCount', 'Ready for direct deal lock')}</div>
        </div>
      </div>

      {/* Main Content Grid: Left Listings & Matches, Right Active Orders & Logistics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: My Active Listings & Smart Matches */}
        <div className="lg:col-span-7 space-y-6">
          {/* Smart Buyer Matches Section */}
          <div className="bg-gradient-to-br from-amber-500/10 via-emerald-500/5 to-white rounded-2xl border border-amber-300/80 p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                <h2 className="font-bold text-base text-slate-900">
                  {t('smartMatches', 'Algorithmic Buyer Matches for Your Crops')}
                </h2>
              </div>
              <span className="bg-amber-400 text-slate-950 text-[10px] font-bold px-2 py-0.5 rounded-full">
                {t('zeroCommission', 'Zero Commission')}
              </span>
            </div>

            <div className="space-y-3">
              {myMatches.slice(0, 3).map((m) => (
                <div
                  key={m.id}
                  className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                >
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{m.cropDemand.buyerCompany}</span>
                      <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded">
                        {m.matchScorePercentage}% Match
                      </span>
                    </div>
                    <div className="text-slate-600">
                      Looking for <strong>{m.cropDemand.quantityRequired} Qtl</strong> of {m.cropDemand.cropName} ({m.cropDemand.qualityGradeRequired})
                    </div>
                    <div className="text-[11px] text-slate-500 flex items-center gap-3">
                      <span>Target: <strong className="text-emerald-700 font-mono">₹{m.cropDemand.targetPricePerUnit}/Qtl</strong></span>
                      <span>Location: {m.cropDemand.deliveryLocation.cityOrDistrict}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      onUpdateOrderStatus(
                        orders[0]?.id || 'ord_1',
                        'Confirmed',
                        `Farmer accepted direct offer from ${m.cropDemand.buyerCompany}.`
                      );
                      openReviewModal(m.cropDemand.cropName);
                    }}
                    className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl transition-all self-start sm:self-auto whitespace-nowrap text-xs shadow-xs cursor-pointer"
                  >
                    {t('acceptOffer', 'Accept Offer')}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* My Active Produce Listings */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base text-slate-900">
                {t('myProduceListings', 'My Listed Produce Lots')} ({myProduce.length})
              </h2>
              <button
                onClick={() => {
                  setListingStep(1);
                  setIsListingModalOpen(true);
                }}
                className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{t('addLot', 'Add Lot')}</span>
              </button>
            </div>

            <div className="space-y-3 text-xs">
              {myProduce.map((p) => (
                <div
                  key={p.id}
                  className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 transition-colors flex items-center gap-4 bg-slate-50/50"
                >
                  <img
                    src={p.imageUrl}
                    alt={p.cropName}
                    className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-slate-900 truncate">{p.cropName}</h3>
                      <span className="font-bold text-emerald-800 font-mono text-sm">
                        ₹{p.pricePerUnit}/Qtl
                      </span>
                    </div>
                    <div className="text-slate-500 text-[11px] truncate">
                      {p.variety} • {p.qualityGrade.split(' ')[0]}
                    </div>
                    <div className="flex items-center justify-between mt-1 text-[11px] text-slate-600">
                      <span>{t('availableQty', 'Available')}: <strong>{p.quantityAvailable} Qtl</strong></span>
                      <span className="text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded font-medium">
                        {t('mandiRefPrice', 'Mandi Ref')}: ₹{p.marketReferencePrice}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Active Orders, Pickup Schedule & Weather Alert */}
        <div className="lg:col-span-5 space-y-6">
          {/* Active Orders Box */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 text-xs shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base text-slate-900">
                {t('orders', 'Farm-Gate Orders & Payouts')}
              </h2>
              <span className="text-[11px] bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold px-2 py-0.5 rounded-full">
                {t('liveEscrow', 'Live Escrow')}
              </span>
            </div>

            <div className="space-y-4">
              {myOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="p-4 rounded-xl border border-slate-200 space-y-3 bg-slate-50/50"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-mono font-bold text-slate-900">{ord.orderNumber}</span>
                      <div className="text-[11px] text-slate-500">Buyer: {ord.buyerCompany}</div>
                    </div>
                    <span className="bg-amber-100 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      {ord.status}
                    </span>
                  </div>

                  {/* Quantity & Payout summary */}
                  <div className="bg-white p-2.5 rounded-lg border border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="text-slate-500">{t('volume', 'Volume')}:</span> <strong>{ord.quantity} Qtl</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">{t('netFarmerPayout', 'Net Farmer Payout')}:</span>{' '}
                      <strong className="text-emerald-700 font-mono">
                        ₹{(ord.netFarmerRealization || ord.totalAmount).toLocaleString()}
                      </strong>
                    </div>
                  </div>

                  {/* Logistics Driver details */}
                  <div className="text-[11px] text-slate-600 space-y-1">
                    <div className="flex items-center gap-1.5">
                      <Truck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{t('fleetLabel', 'Fleet')}: {ord.logisticsProvider}</span>
                    </div>
                    <div className="text-slate-500 pl-5">
                      Driver: {ord.driverName} ({ord.driverPhone}) • Vehicle: {ord.vehicleNumber}
                    </div>
                  </div>

                  {/* Route Weather Advisory */}
                  {ord.routeWeather && (
                    <div className="bg-slate-900 text-slate-200 p-2.5 rounded-xl border border-slate-800 flex items-start gap-2 text-[11px]">
                      <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <div>
                        <strong>{t('pickupWeather', 'Pickup Weather')}:</strong> {ord.routeWeather.originWeather.condition} ({ord.routeWeather.originWeather.temperatureC}°C). {ord.routeWeather.originWeather.advisory}
                      </div>
                    </div>
                  )}

                  {/* Advance Status Button for Demo */}
                  <div className="flex items-center justify-between pt-1">
                    <button
                      onClick={() => openReviewModal(ord.cropName)}
                      className="text-slate-500 hover:text-emerald-700 text-[11px] font-medium underline cursor-pointer"
                    >
                      {t('reviewTrade', 'Review this Trade')}
                    </button>

                    {ord.status === 'Pending' && (
                      <button
                        onClick={() => onUpdateOrderStatus(ord.id, 'Confirmed', 'Farmer confirmed crop loading availability.')}
                        className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-lg text-[11px] cursor-pointer"
                      >
                        {t('confirmLoading', 'Confirm Loading')}
                      </button>
                    )}
                    {ord.status === 'Confirmed' && (
                      <button
                        onClick={() => onUpdateOrderStatus(ord.id, 'Picked Up', 'Vehicle loaded at farm-gate with batch seal.')}
                        className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-lg text-[11px] cursor-pointer"
                      >
                        {t('markPickedUp', 'Mark Picked Up')}
                      </button>
                    )}
                    {ord.status === 'Picked Up' && (
                      <button
                        onClick={() => onUpdateOrderStatus(ord.id, 'Delivered', 'Delivered to buyer warehouse. Escrow released.')}
                        className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-lg text-[11px] cursor-pointer"
                      >
                        {t('releasePayout', 'Simulate Delivery & Release Payout')}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3-STEP SELL PRODUCE WIZARD MODAL */}
      {isListingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] text-xs">
            {/* Modal Header */}
            <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
              <div>
                <h3 className="font-bold text-base font-display">
                  {t('sellCropWizard', 'List Agricultural Produce for Sale (3 Steps)')}
                </h3>
                <p className="text-slate-300 text-xs">
                  Zero commission • Instant APMC Mandi benchmarking • Direct escrow settlement
                </p>
              </div>
              <button
                onClick={() => setIsListingModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* 3-Step Header Progress */}
            <div className="bg-slate-50 p-3.5 border-b border-slate-200">
              <div className="flex items-center justify-between font-bold text-[11px] mb-1.5">
                <span className={listingStep >= 1 ? 'text-emerald-800 font-bold' : 'text-slate-400'}>
                  1. Crop & Variety
                </span>
                <span className={listingStep >= 2 ? 'text-emerald-800 font-bold' : 'text-slate-400'}>
                  2. Volume, Grade & Price
                </span>
                <span className={listingStep >= 3 ? 'text-emerald-800 font-bold' : 'text-slate-400'}>
                  3. Pickup Hub & Photo
                </span>
              </div>
              <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden flex">
                <div
                  className="bg-emerald-600 h-full transition-all duration-300"
                  style={{ width: `${(listingStep / 3) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleFinishListing} className="p-6 overflow-y-auto flex-1 space-y-4">
              {/* STEP 1: Crop & Variety */}
              {listingStep === 1 && (
                <div className="space-y-3.5">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Select Crop Name</label>
                    <select
                      value={newCrop.cropName}
                      onChange={(e) => setNewCrop({ ...newCrop, cropName: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-emerald-600 bg-slate-50/50"
                    >
                      <option value="Onion">Onion (कांदा)</option>
                      <option value="Sehore Sharbati Wheat">Sehore Sharbati Wheat (गेहूं)</option>
                      <option value="Narayangaon Premium Tomato">Narayangaon Tomato (टमाटर)</option>
                      <option value="Karnal Basmati Paddy 1121">Karnal Basmati Paddy (चावल)</option>
                      <option value="Latur Soybean Seed">Latur Soybean Seed (सोयाबीन)</option>
                      <option value="Guntur Red Chilli">Guntur Red Chilli (मिर्च)</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Crop Category</label>
                      <select
                        value={newCrop.cropCategory}
                        onChange={(e) => setNewCrop({ ...newCrop, cropCategory: e.target.value as any })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-emerald-600 bg-slate-50/50"
                      >
                        <option value="Vegetables">Vegetables</option>
                        <option value="Grains & Cereals">Grains & Cereals</option>
                        <option value="Pulses & Oilseeds">Pulses & Oilseeds</option>
                        <option value="Fruits">Fruits</option>
                        <option value="Spices">Spices</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Crop Variety</label>
                      <input
                        type="text"
                        value={newCrop.variety}
                        onChange={(e) => setNewCrop({ ...newCrop, variety: sanitizeLettersOnly(e.target.value) })}
                        placeholder="e.g. Garwa / Sharbati / Late Kharif"
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 bg-slate-50/50"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Harvest Date</label>
                    <input
                      type="date"
                      value={newCrop.harvestDate}
                      onChange={(e) => setNewCrop({ ...newCrop, harvestDate: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 bg-slate-50/50"
                    />
                  </div>

                  <div className="flex justify-end pt-3">
                    <button
                      type="button"
                      onClick={() => setListingStep(2)}
                      className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl flex items-center gap-1.5 shadow-xs"
                    >
                      <span>Next: Quantity & Pricing</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: Volume, Quality Grade & Pricing */}
              {listingStep === 2 && (
                <div className="space-y-3.5">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Available Volume (Quintals, Numbers)
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={newCrop.quantityAvailable}
                        onChange={(e) => setNewCrop({ ...newCrop, quantityAvailable: Number(sanitizeDecimal(e.target.value)) || 0 })}
                        placeholder="100"
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 bg-slate-50/50 font-mono"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Min Order Qty (Qtl, Numbers)
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={newCrop.minOrderQuantity}
                        onChange={(e) => setNewCrop({ ...newCrop, minOrderQuantity: Number(sanitizeDecimal(e.target.value)) || 0 })}
                        placeholder="10"
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 bg-slate-50/50 font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Quality Grade</label>
                      <select
                        value={newCrop.qualityGrade}
                        onChange={(e) => setNewCrop({ ...newCrop, qualityGrade: e.target.value as any })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 bg-slate-50/50"
                      >
                        <option value="Grade A (Export/Premium)">Grade A (Export/Premium)</option>
                        <option value="Grade B (Commercial High)">Grade B (Commercial High)</option>
                        <option value="Grade C (Processing/Standard)">Grade C (Processing/Standard)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        Moisture Content (%, Numbers)
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        value={newCrop.moistureContentPercent}
                        onChange={(e) => setNewCrop({ ...newCrop, moistureContentPercent: Number(sanitizeDecimal(e.target.value)) || 0 })}
                        placeholder="11.5"
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 bg-slate-50/50 font-mono"
                      />
                    </div>
                  </div>

                  {/* Asking Price vs Mandi Benchmark */}
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Your Asking Price (₹ per Quintal, Numbers)
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        inputMode="numeric"
                        value={newCrop.pricePerUnit}
                        onChange={(e) => setNewCrop({ ...newCrop, pricePerUnit: Number(sanitizeDigitsOnly(e.target.value)) || 0 })}
                        placeholder="1950"
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold text-emerald-900 text-sm focus:ring-2 focus:ring-emerald-600 bg-slate-50/50 font-mono"
                      />
                    </div>
                    <div className="mt-1.5 p-2 bg-emerald-50 rounded-lg border border-emerald-200 text-[11px] text-emerald-900 flex items-center justify-between">
                      <span>Nearest APMC Mandi Benchmark: <strong>₹1,820 / Qtl</strong></span>
                      <span className="font-bold text-emerald-700">+₹130 Premium on FasalCart</span>
                    </div>
                  </div>

                  <label className="flex items-center gap-2 text-slate-700 font-medium">
                    <input
                      type="checkbox"
                      checked={newCrop.organicCertified}
                      onChange={(e) => setNewCrop({ ...newCrop, organicCertified: e.target.checked })}
                      className="w-4 h-4 accent-emerald-600 rounded"
                    />
                    <span>NPOP / Jaivik Bharat Certified Organic Produce</span>
                  </label>

                  <div className="flex items-center justify-between pt-3">
                    <button
                      type="button"
                      onClick={() => setListingStep(1)}
                      className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-medium"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={() => setListingStep(3)}
                      className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl flex items-center gap-1.5 shadow-xs"
                    >
                      <span>Next: Location & Photos</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: Location & Photos */}
              {listingStep === 3 && (
                <div className="space-y-3.5">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">State (Letters only)</label>
                      <input
                        type="text"
                        value={newCrop.state}
                        onChange={(e) => setNewCrop({ ...newCrop, state: sanitizeLettersOnly(e.target.value) })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 bg-slate-50/50"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">District (Letters only)</label>
                      <input
                        type="text"
                        value={newCrop.district}
                        onChange={(e) => setNewCrop({ ...newCrop, district: sanitizeLettersOnly(e.target.value) })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 bg-slate-50/50"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Nearest Mandi Hub</label>
                      <input
                        type="text"
                        value={newCrop.mandiNearby}
                        onChange={(e) => setNewCrop({ ...newCrop, mandiNearby: sanitizeLettersOnly(e.target.value) })}
                        placeholder="e.g. Lasalgaon APMC"
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 bg-slate-50/50"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">Pincode (6 Digits)</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={newCrop.pincode}
                        onChange={(e) => setNewCrop({ ...newCrop, pincode: sanitizeDigitsOnly(e.target.value, 6) })}
                        placeholder="422001"
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 bg-slate-50/50 font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Harvest Photo URL</label>
                    <input
                      type="text"
                      value={newCrop.imageUrl}
                      onChange={(e) => setNewCrop({ ...newCrop, imageUrl: e.target.value })}
                      placeholder="https://..."
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-600 bg-slate-50/50"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-3">
                    <button
                      type="button"
                      onClick={() => setListingStep(2)}
                      className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-medium"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-md transition-all"
                    >
                      Publish Produce Lot to Marketplace
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
