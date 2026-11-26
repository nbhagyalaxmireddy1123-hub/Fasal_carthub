import React, { useState, useEffect } from 'react';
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
  Download,
  FileText,
  Check,
  Building2,
  Receipt,
  Edit3,
  RefreshCw,
  Search,
  SlidersHorizontal,
  User as UserIcon,
  CreditCard,
  Save,
  Phone,
  Mail,
  Award,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { ProduceListing, Order, SupplyDemandMatch, CropDemand } from '../../types';
import { produceService } from '../../services/produceService';
import { orderService } from '../../services/orderService';
import { profileService } from '../../services/profileService';

interface AcceptedOfferModalData {
  orderNumber: string;
  cropName: string;
  cropVariety: string;
  qualityGrade: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  buyerCompany: string;
  buyerLocation: string;
  matchScore: number;
  escrowStatus: string;
  deliveryDate: string;
  logisticsCarrier: string;
  timestamp: string;
}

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
  produceListings: initialProduce,
  orders: initialOrders,
  demands,
  matches,
  onCreateProduce,
  onUpdateOrderStatus,
  openReviewModal,
  setCurrentView,
}) => {
  const { user, updateUser } = useAuth();
  const { t } = useLanguage();

  // Active dashboard sub-view / tab
  const [activeTab, setActiveTab] = useState<'overview' | 'inventory' | 'orders' | 'profile'>('overview');

  // Live data states
  const [produceList, setProduceList] = useState<ProduceListing[]>(initialProduce);
  const [orderList, setOrderList] = useState<Order[]>(initialOrders);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [notificationMsg, setNotificationMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Modals state
  const [isListingModalOpen, setIsListingModalOpen] = useState(false);
  const [listingStep, setListingStep] = useState(1);
  const [acceptedOfferModal, setAcceptedOfferModal] = useState<AcceptedOfferModalData | null>(null);

  // Quantity Update Modal state
  const [editingProduce, setEditingProduce] = useState<ProduceListing | null>(null);
  const [newQuantityInput, setNewQuantityInput] = useState<string>('');
  const [isUpdatingQuantity, setIsUpdatingQuantity] = useState(false);

  // Search & Filter for inventory
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Profile Form state
  const [profileForm, setProfileForm] = useState({
    name: user?.name || 'Ramesh Patil',
    phone: user?.phone || '+91 98230 45678',
    email: user?.email || 'ramesh.farmer@fasalcart.in',
    villageOrCity: user?.location?.villageOrCity || 'Pimpalgaon Baswant',
    district: user?.location?.district || 'Nashik',
    state: user?.location?.state || 'Maharashtra',
    pincode: user?.location?.pincode || '422209',
    landAreaAcres: user?.landAreaAcres?.toString() || '8.5',
    khasraNumber: user?.khasraNumber || 'KH-142/8B',
    primaryCrops: user?.primaryCrops?.join(', ') || 'Nashik Red Onion, Sharbati Wheat, Tomato',
    bankAccountNumber: user?.bankAccount?.accountNumber || '50100492817291',
    ifscCode: user?.bankAccount?.ifscCode || 'HDFC0001042',
    bankName: user?.bankAccount?.bankName || 'HDFC Bank Ltd (Pimpalgaon Branch)',
    upiId: user?.bankAccount?.upiId || 'ramesh.patil@okhdfcbank',
  });
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Load live data from MongoDB on mount / user change
  const refreshDashboardData = async () => {
    setIsRefreshing(true);
    try {
      const [fetchedProduce, fetchedOrders, fetchedProfile] = await Promise.all([
        produceService.getFarmerProduce(user?.id || 'usr-farmer-01'),
        orderService.getOrders(user?.id || 'usr-farmer-01', 'farmer'),
        profileService.getProfile(user?.id || 'usr-farmer-01'),
      ]);

      if (fetchedProduce && fetchedProduce.length > 0) {
        setProduceList(fetchedProduce);
      }
      if (fetchedOrders && fetchedOrders.length > 0) {
        setOrderList(fetchedOrders);
      }
      if (fetchedProfile) {
        setProfileForm((prev) => ({
          ...prev,
          name: fetchedProfile.name || prev.name,
          phone: fetchedProfile.phone || prev.phone,
          email: fetchedProfile.email || prev.email,
          villageOrCity: fetchedProfile.location?.villageOrCity || prev.villageOrCity,
          district: fetchedProfile.location?.district || prev.district,
          state: fetchedProfile.location?.state || prev.state,
          pincode: fetchedProfile.location?.pincode || prev.pincode,
          landAreaAcres: fetchedProfile.landAreaAcres?.toString() || prev.landAreaAcres,
          khasraNumber: fetchedProfile.khasraNumber || prev.khasraNumber,
          primaryCrops: fetchedProfile.primaryCrops?.join(', ') || prev.primaryCrops,
          bankAccountNumber: fetchedProfile.bankAccount?.accountNumber || prev.bankAccountNumber,
          ifscCode: fetchedProfile.bankAccount?.ifscCode || prev.ifscCode,
          bankName: fetchedProfile.bankAccount?.bankName || prev.bankName,
          upiId: fetchedProfile.bankAccount?.upiId || prev.upiId,
        }));
      }
    } catch (err) {
      console.warn('Dashboard data sync notice:', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    refreshDashboardData();
  }, [user?.id]);

  // Keep state in sync with parent props if they change
  useEffect(() => {
    if (initialProduce && initialProduce.length > 0) {
      setProduceList(initialProduce);
    }
  }, [initialProduce]);

  useEffect(() => {
    if (initialOrders && initialOrders.length > 0) {
      setOrderList(initialOrders);
    }
  }, [initialOrders]);

  const showToast = (type: 'success' | 'error', text: string) => {
    setNotificationMsg({ type, text });
    setTimeout(() => setNotificationMsg(null), 4000);
  };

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

  const myProduce = produceList;
  const myOrders = orderList;
  const myMatches = matches.filter((m) => m.cropMatch);

  const totalEarningsINR = myOrders.reduce((sum, o) => sum + (o.netFarmerRealization || o.totalAmount), 0);
  const activeListingsVolume = myProduce.reduce((sum, p) => sum + p.quantityAvailable, 0);

  // Handle Add Produce Submission -> MongoDB
  const handleFinishListing = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Partial<ProduceListing> = {
      sellerId: user?.id || 'usr-farmer-01',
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
    };

    onCreateProduce(payload);

    try {
      const res = await produceService.createProduce({
        ...payload,
        sellerId: user?.id || 'usr-farmer-01',
        cropName: newCrop.cropName,
      });

      if (res.success && res.data) {
        setProduceList((prev) => [res.data!, ...prev.filter((p) => p.id !== res.data!.id)]);
        showToast('success', `Produce lot (${newCrop.cropName}) listed on Marketplace successfully!`);
      }
    } catch (err) {
      console.warn('Listing error:', err);
    }

    setIsListingModalOpen(false);
    setListingStep(1);
    setTimeout(() => {
      openReviewModal(newCrop.cropName);
    }, 1500);
  };

  // Handle Update Quantity
  const handleOpenQuantityModal = (produce: ProduceListing) => {
    setEditingProduce(produce);
    setNewQuantityInput(produce.quantityAvailable.toString());
  };

  const handleSaveQuantity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduce) return;

    const parsedQty = parseFloat(newQuantityInput);
    if (isNaN(parsedQty) || parsedQty < 0) {
      showToast('error', 'Please enter a valid non-negative quantity number.');
      return;
    }

    setIsUpdatingQuantity(true);
    try {
      const result = await produceService.updateProduceQuantity(editingProduce.id, parsedQty);
      if (result.success) {
        setProduceList((prev) =>
          prev.map((p) => (p.id === editingProduce.id ? { ...p, quantityAvailable: parsedQty } : p))
        );
        showToast('success', `Inventory stock for ${editingProduce.cropName} updated to ${parsedQty} Quintals!`);
        setEditingProduce(null);
      } else {
        showToast('error', result.error || 'Failed to update quantity.');
      }
    } catch (err: any) {
      showToast('error', err.message || 'Error updating inventory.');
    } finally {
      setIsUpdatingQuantity(false);
    }
  };

  // Quick increment / decrement stock
  const handleQuickAdjustQuantity = async (produce: ProduceListing, delta: number) => {
    const newQty = Math.max(0, produce.quantityAvailable + delta);
    setProduceList((prev) =>
      prev.map((p) => (p.id === produce.id ? { ...p, quantityAvailable: newQty } : p))
    );
    try {
      await produceService.updateProduceQuantity(produce.id, newQty);
      showToast('success', `Adjusted ${produce.cropName} stock to ${newQty} Qtl`);
    } catch {
      // ignore
    }
  };

  // Handle Save Profile
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    const updatedPayload = {
      name: profileForm.name,
      phone: profileForm.phone,
      email: profileForm.email,
      location: {
        villageOrCity: profileForm.villageOrCity,
        district: profileForm.district,
        state: profileForm.state,
        pincode: profileForm.pincode,
      },
      landAreaAcres: parseFloat(profileForm.landAreaAcres) || 8.5,
      khasraNumber: profileForm.khasraNumber,
      primaryCrops: profileForm.primaryCrops.split(',').map((s) => s.trim()),
      bankAccount: {
        accountNumber: profileForm.bankAccountNumber,
        ifscCode: profileForm.ifscCode,
        bankName: profileForm.bankName,
        upiId: profileForm.upiId,
      },
    };

    try {
      const res = await profileService.updateProfile(user?.id || 'usr-farmer-01', updatedPayload as any);
      if (updateUser) {
        updateUser(updatedPayload as any);
      }
      showToast('success', 'Farmer Profile & KYC Records saved successfully!');
    } catch (err: any) {
      showToast('error', err.message || 'Error updating profile.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Filtered inventory
  const filteredProduce = myProduce.filter((p) => {
    const matchesSearch = p.cropName.toLowerCase().includes(searchQuery.toLowerCase()) || p.variety.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = categoryFilter === 'All' || p.cropCategory === categoryFilter;
    return matchesSearch && matchesCat;
  });

  const handleDownloadContract = (data: AcceptedOfferModalData) => {
    const content = `========================================================
FASALCART DIGITAL ESCROW & AGRICULTURAL TRADE CONTRACT
========================================================
Contract Reference : ${data.orderNumber}
Contract Date      : ${data.timestamp}
Platform Status    : Confirmed & Escrow Deposited
Security Status    : 100% Direct Bank Escrow Guaranteed
--------------------------------------------------------
FARMER / SELLER DETAILS:
Seller Name        : ${user?.name || 'Ramesh Patil (Kisan)'}
Location           : ${user?.location?.district || 'Nashik'}, ${user?.location?.state || 'Maharashtra'}
Land Holding       : ${user?.landAreaAcres || '8.5'} Acres
Bank / UPI ID      : ${user?.bankAccount?.upiId || 'ramesh.patil@okhdfcbank'}

BUYER / INSTITUTION DETAILS:
Buyer Company      : ${data.buyerCompany}
Delivery Terminal  : ${data.buyerLocation}
Match Score        : ${data.matchScore}% Direct Compatibility

PRODUCE TRADE SPECIFICATIONS:
Commodity          : ${data.cropName}
Variety            : ${data.cropVariety}
Quality Grade      : ${data.qualityGrade}
Trade Volume       : ${data.quantity} Quintals
Agreed Unit Price  : ₹${(data.unitPrice || 0).toLocaleString()} / Quintal
--------------------------------------------------------
FINANCIAL SETTLEMENT SUMMARY:
Gross Contract Value : ₹${(data.totalAmount || 0).toLocaleString()}
Middlemen Commission : ₹0.00 (0% Zero Broker Cut)
Mandi Cess / Dalali  : ₹0.00 (Zero Deduction)
Net Farmer Payout    : ₹${(data.totalAmount || 0).toLocaleString()}
Escrow Account State : Deposited & Locked by Buyer

LOGISTICS & FARM-GATE DISPATCH:
Assigned Fleet       : ${data.logisticsCarrier}
Pickup Schedule      : ${data.deliveryDate}
Weather Advisory     : All-weather sealed container transit
Weighbridge Protocol : Digital IoT certified farmgate slip
========================================================
Authorized by FasalCart National Agri-Market Protocol
Empowering Farmers • Direct Trade • Zero Commission
========================================================`;

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `FasalCart-Contract-${data.orderNumber}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 text-left">
      {/* Toast Notification Banner */}
      {notificationMsg && (
        <div
          className={`p-4 rounded-2xl flex items-center justify-between gap-3 text-xs font-semibold shadow-lg transition-all animate-in slide-in-from-top duration-200 ${
            notificationMsg.type === 'success'
              ? 'bg-emerald-900 text-white border border-emerald-400'
              : 'bg-rose-900 text-white border border-rose-400'
          }`}
        >
          <div className="flex items-center gap-2">
            {notificationMsg.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            )}
            <span>{notificationMsg.text}</span>
          </div>
          <button onClick={() => setNotificationMsg(null)} className="text-slate-300 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-2xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 opacity-5">
          <Package className="w-72 h-72 text-emerald-400" />
        </div>

        <div className="space-y-2 z-10">
          <div className="flex items-center gap-2">
            <span className="text-xl">🌾</span>
            <span className="bg-emerald-500/20 text-emerald-300 font-bold text-[11px] px-3 py-0.5 rounded-full border border-emerald-400/30 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Live Network • Verified Kisan Hub</span>
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-white">
            {t('welcomeBack', 'Welcome back')}, {user?.name || profileForm.name}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl flex flex-wrap items-center gap-2">
            <span>📍 {user?.location?.district || profileForm.district}, {user?.location?.state || profileForm.state}</span>
            <span>•</span>
            <span>🚜 {user?.landAreaAcres || profileForm.landAreaAcres} Acres</span>
            <span>•</span>
            <span className="text-emerald-400 font-semibold">💳 Escrow Bank Connected</span>
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-3 z-10">
          <button
            onClick={refreshDashboardData}
            disabled={isRefreshing}
            className="px-3.5 py-3 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl border border-white/20 transition-all flex items-center gap-2 cursor-pointer"
            title="Refresh latest data"
          >
            <RefreshCw className={`w-4 h-4 text-emerald-400 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh Data</span>
          </button>

          <button
            onClick={() => {
              setListingStep(1);
              setIsListingModalOpen(true);
            }}
            className="px-5 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm rounded-xl shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            <span>{t('ctaSellProduce', 'Add Produce (3 Steps)')}</span>
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2 text-xs font-bold">
        {[
          { id: 'overview', label: 'Dashboard Overview', icon: Layers },
          { id: 'inventory', label: `My Inventory (${myProduce.length} Lots)`, icon: Package },
          { id: 'orders', label: `Farm-Gate Orders (${myOrders.length})`, icon: Truck },
          { id: 'profile', label: 'Farmer Profile & KYC', icon: UserIcon },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all cursor-pointer ${
                isActive
                  ? 'bg-emerald-700 text-white shadow-md shadow-emerald-900/20'
                  : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Metric Stats Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div
              onClick={() => setActiveTab('inventory')}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1 hover:border-emerald-500 cursor-pointer transition-colors"
            >
              <div className="flex items-center justify-between text-slate-500">
                <span>{t('availableQty', 'Active Produce Volume')}</span>
                <Package className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-black text-slate-900 font-mono">{activeListingsVolume} Qtl</div>
              <div className="text-[11px] text-emerald-700 font-medium">Click to manage inventory →</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-slate-500">
                <span>{t('totalRevenue', 'Total Realized Earnings')}</span>
                <DollarSign className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-black text-slate-900 font-mono">₹{totalEarningsINR.toLocaleString()}</div>
              <div className="text-[11px] text-emerald-700 font-medium">{t('escrowSecured', '100% Escrow Direct Settlement')}</div>
            </div>

            <div
              onClick={() => setActiveTab('orders')}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1 hover:border-emerald-500 cursor-pointer transition-colors"
            >
              <div className="flex items-center justify-between text-slate-500">
                <span>{t('myOrders', 'Pending Farm-Gate Pickups')}</span>
                <Truck className="w-4 h-4 text-amber-500" />
              </div>
              <div className="text-2xl font-black text-slate-900 font-mono">
                {myOrders.filter((o) => o.status !== 'Delivered').length} Loads
              </div>
              <div className="text-[11px] text-slate-500">View orders & logistics →</div>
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

          {/* Main Grid: Smart Matches & Recent Produce */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: Smart Buyer Matches */}
            <div className="lg:col-span-7 space-y-6">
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
                          const matchQty = m.cropDemand.quantityRequired;
                          const matchPrice = m.cropDemand.targetPricePerUnit;
                          const totalVal = matchQty * matchPrice;
                          const orderNum = `FC-2026-AP-${Math.floor(1000 + Math.random() * 9000)}`;

                          onUpdateOrderStatus(
                            orderList[0]?.id || 'ord_1',
                            'Confirmed',
                            `Farmer accepted direct offer from ${m.cropDemand.buyerCompany}. Escrow contract locked.`
                          );

                          setAcceptedOfferModal({
                            orderNumber: orderNum,
                            cropName: m.cropDemand.cropName,
                            cropVariety: m.cropDemand.varietyPreferred || 'Grade A Quality',
                            qualityGrade: m.cropDemand.qualityGradeRequired,
                            quantity: matchQty,
                            unitPrice: matchPrice,
                            totalAmount: totalVal,
                            buyerCompany: m.cropDemand.buyerCompany,
                            buyerLocation: `${m.cropDemand.deliveryLocation.cityOrDistrict}, ${m.cropDemand.deliveryLocation.state}`,
                            matchScore: m.matchScorePercentage,
                            escrowStatus: '100% Escrow Deposited & Secured',
                            deliveryDate: m.cropDemand.expectedDeliveryDate || 'Within 48-72 Hours',
                            logisticsCarrier: 'FasalCart Farm-Gate Logistics Fleet',
                            timestamp: new Date().toLocaleString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            }),
                          });
                        }}
                        className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl transition-all self-start sm:self-auto whitespace-nowrap text-xs shadow-xs cursor-pointer"
                      >
                        {t('acceptOffer', 'Accept Offer')}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Inventory Summary */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs text-xs">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-base text-slate-900">
                    {t('myProduceListings', 'My Listed Lots')} ({myProduce.length})
                  </h2>
                  <button
                    onClick={() => setActiveTab('inventory')}
                    className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
                  >
                    <span>Manage Full Inventory ({myProduce.length})</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-3">
                  {myProduce.slice(0, 3).map((p) => (
                    <div
                      key={p.id}
                      className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 transition-colors flex items-center justify-between gap-4 bg-slate-50/50"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={p.imageUrl}
                          alt={p.cropName}
                          className="w-14 h-14 rounded-xl object-cover border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <h3 className="font-bold text-slate-900 truncate">{p.cropName}</h3>
                          <div className="text-slate-500 text-[11px] truncate">
                            {p.variety} • {p.qualityGrade.split(' ')[0]}
                          </div>
                          <div className="text-[11px] text-slate-600 mt-0.5">
                            Stock: <strong className="text-emerald-800 font-mono">{p.quantityAvailable} Qtl</strong> @ ₹{p.pricePerUnit}/Qtl
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => handleOpenQuantityModal(p)}
                        className="px-3 py-1.5 bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-300 rounded-lg font-bold text-xs flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Update Qty</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Active Orders & Dispatch */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 text-xs shadow-xs">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-base text-slate-900">
                    {t('orders', 'Active Farm-Gate Orders')}
                  </h2>
                  <button
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-bold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                  >
                    View All →
                  </button>
                </div>

                <div className="space-y-3">
                  {myOrders.slice(0, 3).map((ord) => (
                    <div
                      key={ord.id}
                      className="p-4 rounded-xl border border-slate-200 space-y-2.5 bg-slate-50/50"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-mono font-bold text-slate-900">{ord.orderNumber}</span>
                          <div className="text-[11px] text-slate-500">{ord.cropName} • {ord.quantity} Qtl</div>
                        </div>
                        <span className="bg-emerald-100 text-emerald-900 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          {ord.status}
                        </span>
                      </div>

                      <div className="bg-white p-2 rounded-lg border border-slate-200 flex items-center justify-between text-[11px]">
                        <span>Buyer: <strong>{ord.buyerCompany}</strong></span>
                        <span className="text-emerald-700 font-bold font-mono">
                          ₹{(ord.netFarmerRealization || ord.totalAmount || 0).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INVENTORY MANAGEMENT */}
      {activeTab === 'inventory' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          {/* Inventory Controls Header */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Produce Inventory Lots</h2>
                <p className="text-xs text-slate-500">
                  Manage active agricultural lots, update remaining quantities, and benchmark against APMC Mandi rates.
                </p>
              </div>

              <button
                onClick={() => {
                  setListingStep(1);
                  setIsListingModalOpen(true);
                }}
                className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md self-start sm:self-auto cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Produce Lot</span>
              </button>
            </div>

            {/* Search & Category Filter */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="sm:col-span-2 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search produce lots by crop name, variety..."
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-600 focus:outline-none"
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
          </div>

          {/* Inventory Lots Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProduce.map((p) => (
              <div
                key={p.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="relative">
                  <img
                    src={p.imageUrl}
                    alt={p.cropName}
                    className="w-full h-44 object-cover"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="bg-slate-950/80 backdrop-blur-xs text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-white/20">
                      {p.cropCategory}
                    </span>
                    {p.organicCertified && (
                      <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                        Jaivik Bharat
                      </span>
                    )}
                  </div>
                  <div className="absolute top-3 right-3">
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                        p.quantityAvailable > 0
                          ? 'bg-emerald-500 text-white border-emerald-400'
                          : 'bg-rose-500 text-white border-rose-400'
                      }`}
                    >
                      {p.quantityAvailable > 0 ? 'AVAILABLE' : 'SOLD OUT'}
                    </span>
                  </div>
                </div>

                <div className="p-5 space-y-4 flex-1 flex flex-col justify-between text-xs">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-base text-slate-900">{p.cropName}</h3>
                      <span className="text-emerald-800 font-mono font-black text-base">
                        ₹{p.pricePerUnit}/Qtl
                      </span>
                    </div>

                    <div className="text-slate-600 flex items-center gap-2">
                      <span className="bg-slate-100 px-2 py-0.5 rounded font-medium">{p.variety}</span>
                      <span>•</span>
                      <span className="text-slate-500">{p.qualityGrade}</span>
                    </div>

                    {/* Stock & Mandi Benchmark metrics */}
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 font-medium">Available Quantity:</span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleQuickAdjustQuantity(p, -10)}
                            className="w-5 h-5 rounded bg-slate-200 hover:bg-slate-300 font-bold flex items-center justify-center text-slate-800 cursor-pointer"
                            title="Decrement 10 Qtl"
                          >
                            -
                          </button>
                          <span className="font-mono font-black text-slate-900 text-sm">{p.quantityAvailable} Qtl</span>
                          <button
                            onClick={() => handleQuickAdjustQuantity(p, 10)}
                            className="w-5 h-5 rounded bg-slate-200 hover:bg-slate-300 font-bold flex items-center justify-center text-slate-800 cursor-pointer"
                            title="Increment 10 Qtl"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200">
                        <span>Nearest Mandi Rate:</span>
                        <span className="font-mono text-slate-700">₹{p.marketReferencePrice}/Qtl</span>
                      </div>
                    </div>

                    <div className="text-slate-500 text-[11px] flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{p.location?.mandiNearby || 'Pimpalgaon APMC'}, {p.location?.district || 'Nashik'}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-2 flex items-center gap-2">
                    <button
                      onClick={() => handleOpenQuantityModal(p)}
                      className="flex-1 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Update Quantity</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: ORDERS MANAGEMENT */}
      {activeTab === 'orders' && (
        <div className="space-y-6 animate-in fade-in duration-150 text-xs">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Farm-Gate Purchase Orders & Escrow</h2>
              <p className="text-slate-500">
                All buyer purchase orders are backed by 100% verified escrow deposits before pickup.
              </p>
            </div>
            <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold px-3 py-1 rounded-full">
              {myOrders.length} Confirmed Contracts
            </span>
          </div>

          <div className="space-y-4">
            {myOrders.map((ord) => (
              <div
                key={ord.id}
                className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-base text-slate-900">{ord.orderNumber}</span>
                      <span className="bg-emerald-100 text-emerald-900 font-bold text-[10px] px-2 py-0.5 rounded-full">
                        {ord.status}
                      </span>
                      <span className="bg-sky-50 text-sky-800 border border-sky-200 font-semibold text-[10px] px-2 py-0.5 rounded-full">
                        Escrow Deposited
                      </span>
                    </div>
                    <div className="text-slate-500 text-[11px] mt-0.5">
                      Buyer: <strong className="text-slate-800">{ord.buyerCompany}</strong> ({ord.buyerLocation})
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-slate-500 text-[11px]">Net Realization:</span>
                    <div className="text-xl font-black text-emerald-800 font-mono">
                      ₹{(ord.netFarmerRealization || ord.totalAmount || 0).toLocaleString()}
                    </div>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  <div>
                    <span className="text-slate-500 text-[11px]">Crop & Variety:</span>
                    <div className="font-bold text-slate-900">{ord.cropName} ({ord.cropVariety})</div>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[11px]">Volume & Agreed Rate:</span>
                    <div className="font-bold text-slate-900 font-mono">{ord.quantity} Qtl @ ₹{ord.unitPrice}/Qtl</div>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[11px]">Logistics Fleet Assigned:</span>
                    <div className="font-bold text-slate-900">{ord.vehicleNumber || 'MH-15-EG-8821'} ({ord.driverName})</div>
                  </div>
                </div>

                {/* Progress status progression */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span className="text-[11px] text-slate-600">Zero commission trade • Direct bank settlement</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {ord.status === 'Confirmed' && (
                      <button
                        onClick={() => onUpdateOrderStatus(ord.id, 'Picked Up', 'Vehicle loaded at farm-gate with batch seal.')}
                        className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs cursor-pointer shadow-xs"
                      >
                        {t('markPickedUp', 'Mark Picked Up & In Transit')}
                      </button>
                    )}
                    {ord.status === 'Picked Up' && (
                      <button
                        onClick={() => onUpdateOrderStatus(ord.id, 'Delivered', 'Delivered to buyer warehouse. Escrow released.')}
                        className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs cursor-pointer shadow-xs"
                      >
                        {t('releasePayout', 'Simulate Delivery & Escrow Release')}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: FARMER PROFILE & KYC */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6 text-xs animate-in fade-in duration-150">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Farmer Profile & KYC Records</h2>
              <p className="text-slate-500">
                Manage your verified Agristack land holdings, linked APMC Mandi, and direct payout bank accounts.
              </p>
            </div>
            <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold px-3 py-1 rounded-full flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>KYC Verified Profile</span>
            </span>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: sanitizeLettersOnly(e.target.value) })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-emerald-600"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Phone Number (10 Digits) *</label>
                <input
                  type="text"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono font-medium focus:ring-2 focus:ring-emerald-600"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Land Holding Area (Acres, Numbers)</label>
                <input
                  type="text"
                  inputMode="decimal"
                  value={profileForm.landAreaAcres}
                  onChange={(e) => setProfileForm({ ...profileForm, landAreaAcres: sanitizeDecimal(e.target.value) })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono font-medium focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Khasra / 7/12 Survey Number</label>
                <input
                  type="text"
                  value={profileForm.khasraNumber}
                  onChange={(e) => setProfileForm({ ...profileForm, khasraNumber: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono font-medium focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Primary Cultivated Crops</label>
                <input
                  type="text"
                  value={profileForm.primaryCrops}
                  onChange={(e) => setProfileForm({ ...profileForm, primaryCrops: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">Village / City</label>
                <input
                  type="text"
                  value={profileForm.villageOrCity}
                  onChange={(e) => setProfileForm({ ...profileForm, villageOrCity: sanitizeLettersOnly(e.target.value) })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1">District & State</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={profileForm.district}
                    onChange={(e) => setProfileForm({ ...profileForm, district: sanitizeLettersOnly(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-medium"
                    placeholder="District"
                  />
                  <input
                    type="text"
                    value={profileForm.state}
                    onChange={(e) => setProfileForm({ ...profileForm, state: sanitizeLettersOnly(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl font-medium"
                    placeholder="State"
                  />
                </div>
              </div>
            </div>

            {/* Banking and UPI Payout Section */}
            <div className="pt-4 border-t border-slate-200 space-y-4">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-emerald-600" />
                <span>Direct Escrow Bank Payout Account</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Bank Account Number</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={profileForm.bankAccountNumber}
                    onChange={(e) => setProfileForm({ ...profileForm, bankAccountNumber: sanitizeDigitsOnly(e.target.value, 18) })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">IFSC Code</label>
                  <input
                    type="text"
                    value={profileForm.ifscCode}
                    onChange={(e) => setProfileForm({ ...profileForm, ifscCode: e.target.value.toUpperCase() })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono font-bold uppercase"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">Bank Name & Branch</label>
                  <input
                    type="text"
                    value={profileForm.bankName}
                    onChange={(e) => setProfileForm({ ...profileForm, bankName: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">UPI ID (VPA)</label>
                  <input
                    type="text"
                    value={profileForm.upiId}
                    onChange={(e) => setProfileForm({ ...profileForm, upiId: e.target.value.toLowerCase() })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono font-medium"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4">
              <button
                type="submit"
                disabled={isSavingProfile}
                className="px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-lg shadow-emerald-900/20 flex items-center gap-2 cursor-pointer transition-all"
              >
                <Save className="w-4 h-4" />
                <span>{isSavingProfile ? 'Saving Profile...' : 'Save Profile Changes'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* UPDATE QUANTITY MODAL */}
      {editingProduce && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden text-xs">
            <div className="bg-slate-950 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Package className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-sm font-display">Update Inventory Quantity</h3>
              </div>
              <button onClick={() => setEditingProduce(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveQuantity} className="p-6 space-y-4">
              <div>
                <div className="font-bold text-slate-900 text-sm">{editingProduce.cropName}</div>
                <div className="text-slate-500 text-[11px]">{editingProduce.variety} • {editingProduce.qualityGrade}</div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Available Quantity ({editingProduce.unit}s) *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    inputMode="decimal"
                    value={newQuantityInput}
                    onChange={(e) => setNewQuantityInput(sanitizeDecimal(e.target.value))}
                    placeholder="Enter available quintals"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono font-bold text-emerald-900 text-base focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                    required
                  />
                  <span className="absolute right-3 top-3 text-slate-400 font-bold">{editingProduce.unit}</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  Updates produce inventory and Marketplace availability in real-time.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProduce(null)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUpdatingQuantity}
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-md cursor-pointer flex items-center gap-1.5"
                >
                  {isUpdatingQuantity ? 'Updating Inventory...' : 'Confirm Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
                  Zero commission • Instant APMC Mandi benchmarking • Direct platform settlement
                </p>
              </div>
              <button
                onClick={() => setIsListingModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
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
                      className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl flex items-center gap-1.5 shadow-xs cursor-pointer"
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
                      className="w-4 h-4 accent-emerald-600 rounded cursor-pointer"
                    />
                    <span>NPOP / Jaivik Bharat Certified Organic Produce</span>
                  </label>

                  <div className="flex items-center justify-between pt-3">
                    <button
                      type="button"
                      onClick={() => setListingStep(1)}
                      className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-medium cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={() => setListingStep(3)}
                      className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl flex items-center gap-1.5 shadow-xs cursor-pointer"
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
                      className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl font-medium cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-md transition-all cursor-pointer"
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

      {/* OFFER ACCEPTED & ESCROW CONTRACT CONFIRMATION MODAL */}
      {acceptedOfferModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-emerald-200 overflow-hidden flex flex-col max-h-[92vh] text-xs animate-in zoom-in-95 duration-150">
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-emerald-900 via-emerald-950 to-slate-900 text-white p-6 relative overflow-hidden">
              <div className="absolute right-0 top-0 translate-x-4 -translate-y-4 opacity-10">
                <ShieldCheck className="w-48 h-48 text-emerald-400" />
              </div>

              <div className="relative z-10 flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-400 flex items-center justify-center text-emerald-300 font-bold text-sm">
                      ✓
                    </span>
                    <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[11px] font-bold px-3 py-0.5 rounded-full uppercase tracking-wider">
                      Trade Offer Accepted & Locked
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-white">
                    Direct Escrow Contract Confirmed!
                  </h2>
                  <p className="text-emerald-200/80 text-xs">
                    Order Ref: <strong className="font-mono text-white">{acceptedOfferModal.orderNumber}</strong> • Accepted on {acceptedOfferModal.timestamp}
                  </p>
                </div>

                <button
                  onClick={() => setAcceptedOfferModal(null)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
                  title="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-5 bg-slate-50/50">
              {/* Payout & Escrow High-Impact Card */}
              <div className="bg-gradient-to-br from-emerald-50 to-emerald-100/60 p-5 rounded-2xl border border-emerald-300 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-900">
                    Net Farmer Payout Guarantee (0% Commission)
                  </span>
                  <div className="text-2xl sm:text-3xl font-black text-emerald-900 font-mono mt-0.5">
                    ₹{(acceptedOfferModal.totalAmount || 0).toLocaleString()}
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-[11px] text-emerald-800 font-semibold">
                    <ShieldCheck className="w-4 h-4 text-emerald-700" />
                    <span>100% Escrow Deposited & Secured in Bank Vault</span>
                  </div>
                </div>

                <div className="bg-white px-4 py-2.5 rounded-xl border border-emerald-200 text-center shrink-0">
                  <div className="text-[10px] text-slate-500 font-bold uppercase">Rate Agreed</div>
                  <div className="text-base font-black text-slate-900 font-mono">
                    ₹{acceptedOfferModal.unitPrice}/Qtl
                  </div>
                  <div className="text-[10px] text-emerald-700 font-semibold">
                    {acceptedOfferModal.quantity} Quintals
                  </div>
                </div>
              </div>

              {/* Trade Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Buyer Card */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 font-bold text-[10px] uppercase tracking-wider flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-emerald-600" />
                      Buyer Information
                    </span>
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                      ★ {acceptedOfferModal.matchScore}% Matched
                    </span>
                  </div>
                  <div className="font-bold text-sm text-slate-900">
                    {acceptedOfferModal.buyerCompany}
                  </div>
                  <div className="text-slate-600 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>Destination: {acceptedOfferModal.buyerLocation}</span>
                  </div>
                </div>

                {/* Produce & Lot Card */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-2">
                  <span className="text-slate-500 font-bold text-[10px] uppercase tracking-wider flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5 text-emerald-600" />
                    Produce Lot Details
                  </span>
                  <div className="font-bold text-sm text-slate-900">
                    {acceptedOfferModal.cropName} ({acceptedOfferModal.cropVariety})
                  </div>
                  <div className="text-slate-600 flex items-center justify-between">
                    <span>Grade: <strong>{acceptedOfferModal.qualityGrade}</strong></span>
                    <span className="font-mono font-bold text-emerald-700">{acceptedOfferModal.quantity} Qtl</span>
                  </div>
                </div>
              </div>

              {/* Logistics & Dispatch Timeline Protocol */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
                <div className="font-bold text-slate-900 text-xs flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-emerald-700" />
                    Farm-Gate Pickup & Settlement Timeline
                  </span>
                  <span className="text-emerald-700 font-mono text-[11px]">Next: Fleet Dispatch</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-1">
                  <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 space-y-1">
                    <div className="flex items-center gap-1 text-emerald-800 font-bold text-[11px]">
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                      1. Offer Accepted
                    </div>
                    <p className="text-[10px] text-emerald-700">Contract locked instantly with zero broker cuts.</p>
                  </div>

                  <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 space-y-1">
                    <div className="flex items-center gap-1 text-emerald-800 font-bold text-[11px]">
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                      2. Escrow Locked
                    </div>
                    <p className="text-[10px] text-emerald-700">Buyer deposit verified & held in secure escrow.</p>
                  </div>

                  <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 space-y-1">
                    <div className="flex items-center gap-1 text-amber-900 font-bold text-[11px]">
                      <Clock className="w-3.5 h-3.5 text-amber-700" />
                      3. Farm Pickup
                    </div>
                    <p className="text-[10px] text-amber-700">Vehicle scheduled within 48h with digital weighment.</p>
                  </div>

                  <div className="p-2.5 rounded-lg bg-slate-100 border border-slate-200 space-y-1">
                    <div className="flex items-center gap-1 text-slate-700 font-bold text-[11px]">
                      <DollarSign className="w-3.5 h-3.5 text-slate-500" />
                      4. Bank Credit
                    </div>
                    <p className="text-[10px] text-slate-600">Direct instant transfer to linked bank account.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="bg-white px-6 py-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => handleDownloadContract(acceptedOfferModal)}
                className="w-full sm:w-auto px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer border border-slate-300"
              >
                <Download className="w-4 h-4 text-slate-700" />
                <span>Download Trade Contract (Receipt)</span>
              </button>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setAcceptedOfferModal(null)}
                  className="flex-1 sm:flex-none px-4 py-2.5 text-slate-600 hover:bg-slate-100 rounded-xl font-semibold transition-colors cursor-pointer"
                >
                  Return to Dashboard
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAcceptedOfferModal(null);
                    setActiveTab('orders');
                  }}
                  className="flex-1 sm:flex-none px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>View Orders & Track Dispatch</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
