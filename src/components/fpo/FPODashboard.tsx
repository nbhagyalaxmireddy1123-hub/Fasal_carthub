import React, { useState } from 'react';
import {
  Building2,
  Users,
  Warehouse,
  TrendingUp,
  TrendingDown,
  Brain,
  Layers,
  Sparkles,
  Package,
  Truck,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Plus,
  BarChart3,
  Filter,
  Search,
  Download,
  FileText,
  ChevronRight,
  RefreshCw,
  Thermometer,
  Droplets,
  Calendar,
  DollarSign,
  Eye,
  Send,
  Check,
  X,
  MapPin,
  Phone,
  Award,
  Scale,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  ProduceListing,
  Order,
  CropDemand,
  SupplyDemandMatch,
  DemandForecastData,
  QualityGrade,
  CropCategory,
} from '../../types';
import { INITIAL_FORECASTS } from '../../data/mockData';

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

interface FPODashboardProps {
  produceListings: ProduceListing[];
  orders: Order[];
  demands: CropDemand[];
  matches?: SupplyDemandMatch[];
  onCreateProduce?: (produceData: Partial<ProduceListing>) => Promise<void>;
  onUpdateOrderStatus?: (orderId: string, status: any, note?: string) => Promise<void>;
  openReviewModal: (cropName?: string) => void;
  setCurrentView: (view: string) => void;
}

interface MemberFarmer {
  id: string;
  name: string;
  village: string;
  phone: string;
  landAcres: number;
  khasraNo: string;
  crops: string;
  aggregatedQtyQtl: number;
  lastDepositDate: string;
  siloChamber: string;
  payoutStatus: 'Paid' | 'Processing' | 'Pending Sale';
  kycVerified: boolean;
}

interface SiloInventory {
  id: string;
  name: string;
  type: 'Cold Silo' | 'Grain Aerated Silo' | 'Ventilated Shed' | 'Grading Station';
  crop: string;
  variety: string;
  currentOccupancyMT: number;
  totalCapacityMT: number;
  temperatureC: number;
  humidityPercent: number;
  qualityGrade: QualityGrade;
  moisturePercent: number;
  status: 'Optimal' | 'Ready for Dispatch' | 'Inspection Due';
}

export const FPODashboard: React.FC<FPODashboardProps> = ({
  produceListings,
  orders,
  demands,
  matches = [],
  onCreateProduce,
  onUpdateOrderStatus,
  openReviewModal,
  setCurrentView,
}) => {
  const { user } = useAuth();
  const { t } = useLanguage();

  // Active sub-navigation tabs
  const [activeTab, setActiveTab] = useState<
    'overview' | 'members' | 'inventory' | 'create_lot' | 'institutional' | 'forecast' | 'payouts'
  >('overview');

  // Forecast state
  const [forecasts] = useState<DemandForecastData[]>(INITIAL_FORECASTS);
  const [selectedForecastCrop, setSelectedForecastCrop] = useState<string>('Onion');

  // Member Farmers State
  const [memberFarmers, setMemberFarmers] = useState<MemberFarmer[]>([
    {
      id: 'mf_1',
      name: 'Ramesh Patil',
      village: 'Pimpalgaon Baswant',
      phone: '+91 98230 45678',
      landAcres: 8.5,
      khasraNo: 'KH-142/8B',
      crops: 'Onion, Grapes',
      aggregatedQtyQtl: 150,
      lastDepositDate: '2026-08-25',
      siloChamber: 'Silo Chamber 2 (Nashik Red)',
      payoutStatus: 'Paid',
      kycVerified: true,
    },
    {
      id: 'mf_2',
      name: 'Babanrao Kadam',
      village: 'Dindori',
      phone: '+91 98231 12345',
      landAcres: 12.0,
      khasraNo: 'KH-89/1A',
      crops: 'Tomato, Wheat',
      aggregatedQtyQtl: 280,
      lastDepositDate: '2026-08-28',
      siloChamber: 'Cold Chamber 1 (Polyhouse)',
      payoutStatus: 'Processing',
      kycVerified: true,
    },
    {
      id: 'mf_3',
      name: 'Shantabai Shinde',
      village: 'Ozar',
      phone: '+91 98232 99887',
      landAcres: 5.5,
      khasraNo: 'KH-312/4',
      crops: 'Sharbati Wheat',
      aggregatedQtyQtl: 110,
      lastDepositDate: '2026-08-20',
      siloChamber: 'Silo Chamber 1 (C-306 Sharbati)',
      payoutStatus: 'Paid',
      kycVerified: true,
    },
    {
      id: 'mf_4',
      name: 'Dnyaneshwar More',
      village: 'Niphad',
      phone: '+91 98233 44556',
      landAcres: 7.2,
      khasraNo: 'KH-201/3C',
      crops: 'Paddy Basmati, Onion',
      aggregatedQtyQtl: 195,
      lastDepositDate: '2026-08-29',
      siloChamber: 'Silo Chamber 3 (Aerated Grain)',
      payoutStatus: 'Pending Sale',
      kycVerified: true,
    },
    {
      id: 'mf_5',
      name: 'Kailas Jadhav',
      village: 'Satana',
      phone: '+91 98234 77889',
      landAcres: 6.0,
      khasraNo: 'KH-104/2',
      crops: 'Pomegranate, Tomato',
      aggregatedQtyQtl: 140,
      lastDepositDate: '2026-08-30',
      siloChamber: 'Cold Chamber 2',
      payoutStatus: 'Processing',
      kycVerified: true,
    },
  ]);

  // Search & Filter for Members
  const [memberSearch, setMemberSearch] = useState('');
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [newMember, setNewMember] = useState({
    name: '',
    village: '',
    phone: '',
    landAcres: '',
    khasraNo: '',
    crops: '',
    initialDepositQtl: '',
  });

  // Silo & Warehouse Inventory State
  const [silos, setSilos] = useState<SiloInventory[]>([
    {
      id: 'silo_1',
      name: 'Silo Chamber 1',
      type: 'Grain Aerated Silo',
      crop: 'Sharbati Premium Wheat',
      variety: 'C-306 Golden Amber',
      currentOccupancyMT: 420,
      totalCapacityMT: 600,
      temperatureC: 22.4,
      humidityPercent: 54,
      qualityGrade: 'Grade A (Export/Premium)',
      moisturePercent: 9.8,
      status: 'Optimal',
    },
    {
      id: 'silo_2',
      name: 'Silo Chamber 2',
      type: 'Ventilated Shed',
      crop: 'Nashik Late Kharif Onion',
      variety: 'Garwa Red (55mm+)',
      currentOccupancyMT: 580,
      totalCapacityMT: 800,
      temperatureC: 26.1,
      humidityPercent: 62,
      qualityGrade: 'Grade A (Export/Premium)',
      moisturePercent: 11.2,
      status: 'Ready for Dispatch',
    },
    {
      id: 'silo_3',
      name: 'Cold Storage Room A',
      type: 'Cold Silo',
      crop: 'Polyhouse Hybrid Tomato',
      variety: 'Abhinav 1057',
      currentOccupancyMT: 190,
      totalCapacityMT: 300,
      temperatureC: 11.8,
      humidityPercent: 88,
      qualityGrade: 'Grade A (Export/Premium)',
      moisturePercent: 91.0,
      status: 'Optimal',
    },
    {
      id: 'silo_4',
      name: 'Silo Chamber 3',
      type: 'Grain Aerated Silo',
      crop: 'Basmati Paddy / Rice',
      variety: 'Pusa 1121 Extra Long',
      currentOccupancyMT: 310,
      totalCapacityMT: 500,
      temperatureC: 23.0,
      humidityPercent: 56,
      qualityGrade: 'Grade A (Export/Premium)',
      moisturePercent: 12.0,
      status: 'Inspection Due',
    },
  ]);

  // Create Collective Lot Form State
  const [lotForm, setLotForm] = useState({
    cropName: 'Sharbati Premium Wheat',
    cropCategory: 'Grains & Cereals' as CropCategory,
    variety: 'C-306 Organic Certified',
    quantityAvailable: 250,
    minOrderQuantity: 25,
    pricePerUnit: 2850,
    qualityGrade: 'Grade A (Export/Premium)' as QualityGrade,
    moistureContentPercent: 9.5,
    organicCertified: true,
    mandiNearby: 'Lasalgaon APMC',
    description: 'Bulk pooled harvest directly aggregated from 42 verified smallholder member farmers of Sahyadri FPO.',
    imageUrl: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=800&q=80',
  });
  const [isPublishingLot, setIsPublishingLot] = useState(false);
  const [publishSuccess, setPublishSuccess] = useState(false);

  // Institutional Bidding State
  const [allocatedDemands, setAllocatedDemands] = useState<string[]>([]);
  const [allocationNotice, setAllocationNotice] = useState<string | null>(null);

  // Active forecast lookup
  const activeForecast =
    forecasts.find((f) => f.cropName.toLowerCase().includes(selectedForecastCrop.toLowerCase())) ||
    forecasts[0];

  // Calculate Aggregated Metrics
  const totalAggregatedMT = silos.reduce((acc, s) => acc + s.currentOccupancyMT, 0);
  const totalCapacityMT = user?.warehouseCapacityMT || 3200;
  const warehouseOccupancyRate = ((totalAggregatedMT / totalCapacityMT) * 100).toFixed(1);
  const fpoOrders = orders.filter((o) => o.sellerRole === 'fpo' || o.sellerName.includes('Sahyadri'));

  // Handler to add member farmer
  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMember.name || !newMember.village) return;

    const newEntry: MemberFarmer = {
      id: `mf_${Date.now()}`,
      name: newMember.name,
      village: newMember.village,
      phone: newMember.phone || '+91 98000 00000',
      landAcres: parseFloat(newMember.landAcres) || 4.5,
      khasraNo: newMember.khasraNo || 'KH-NEW',
      crops: newMember.crops || 'Wheat, Onion',
      aggregatedQtyQtl: parseFloat(newMember.initialDepositQtl) || 50,
      lastDepositDate: new Date().toISOString().split('T')[0],
      siloChamber: 'Silo Chamber 1',
      payoutStatus: 'Pending Sale',
      kycVerified: true,
    };

    setMemberFarmers([newEntry, ...memberFarmers]);
    setIsAddMemberOpen(false);
    setNewMember({
      name: '',
      village: '',
      phone: '',
      landAcres: '',
      khasraNo: '',
      crops: '',
      initialDepositQtl: '',
    });
  };

  // Handler to publish collective lot
  const handlePublishLot = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPublishingLot(true);

    const producePayload: Partial<ProduceListing> = {
      sellerId: user?.id || 'user_fpo_1',
      sellerName: user?.fpoName || 'Sahyadri Agro Producers Co.',
      sellerRole: 'fpo',
      cropName: lotForm.cropName,
      cropCategory: lotForm.cropCategory,
      variety: lotForm.variety,
      quantityAvailable: Number(lotForm.quantityAvailable),
      minOrderQuantity: Number(lotForm.minOrderQuantity),
      unit: 'Quintal',
      pricePerUnit: Number(lotForm.pricePerUnit),
      marketReferencePrice: Math.round(Number(lotForm.pricePerUnit) * 0.91),
      qualityGrade: lotForm.qualityGrade,
      moistureContentPercent: Number(lotForm.moistureContentPercent),
      organicCertified: Boolean(lotForm.organicCertified),
      harvestDate: new Date().toISOString().split('T')[0],
      availableUntil: new Date(Date.now() + 45 * 86400000).toISOString().split('T')[0],
      location: {
        district: user?.location?.district || 'Nashik',
        state: user?.location?.state || 'Maharashtra',
        pincode: user?.location?.pincode || '422202',
        mandiNearby: lotForm.mandiNearby || 'Lasalgaon APMC',
      },
      imageUrl: lotForm.imageUrl,
      description: lotForm.description,
      status: 'Available',
    };

    if (onCreateProduce) {
      await onCreateProduce(producePayload);
    }

    setIsPublishingLot(false);
    setPublishSuccess(true);
    setTimeout(() => {
      setPublishSuccess(false);
      setActiveTab('overview');
    }, 2000);
  };

  // Handler for allocating batch to institutional demand
  const handleAllocateDemand = (demand: CropDemand) => {
    setAllocatedDemands([...allocatedDemands, demand.id]);
    setAllocationNotice(
      `Successfully allocated ${demand.quantityRequired} Qtl pooled lot to ${demand.buyerCompany} at ₹${demand.targetPricePerUnit}/Qtl with ESCROW contract guarantee.`
    );
    setTimeout(() => setAllocationNotice(null), 5000);
  };

  // Filtered members
  const filteredMembers = memberFarmers.filter(
    (m) =>
      m.name.toLowerCase().includes(memberSearch.toLowerCase()) ||
      m.village.toLowerCase().includes(memberSearch.toLowerCase()) ||
      m.crops.toLowerCase().includes(memberSearch.toLowerCase()) ||
      m.khasraNo.toLowerCase().includes(memberSearch.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-left text-xs">
      {/* Top Banner: FPO Corporate Identity & Quick Actions */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-amber-400" />
            <span className="bg-emerald-500/10 text-emerald-400 font-bold text-xs px-2.5 py-0.5 rounded-full border border-emerald-400/30">
              FPO Collective Sourcing & Logistics Engine
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-white">
            {user?.fpoName || 'Sahyadri Agro Farmers Producer Co. Ltd.'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
            Registration: <strong className="text-white font-mono">{user?.fpoRegistrationNumber || 'U01100MH2018PTC309124'}</strong> •{' '}
            <strong className="text-emerald-400">{user?.memberFarmerCount?.toLocaleString() || '1,450'}</strong> Smallholder Members •{' '}
            Central Warehouse: <strong className="text-amber-300 font-mono">{totalCapacityMT.toLocaleString()} MT</strong> Silo Network
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setActiveTab('create_lot')}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer text-xs"
          >
            <Plus className="w-4 h-4" />
            <span>List Collective Lot</span>
          </button>

          <button
            onClick={() => openReviewModal('FPO Collective Yield')}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold rounded-xl transition-all shadow-md text-xs cursor-pointer"
          >
            Review Trust Index
          </button>
        </div>
      </div>

      {/* Primary Navigation Tabs */}
      <div className="flex items-center gap-1.5 border-b border-slate-200 pb-3 overflow-x-auto no-scrollbar">
        {[
          { id: 'overview', label: t('overview', 'Executive Overview'), icon: Layers },
          { id: 'members', label: `${t('memberFarmers', 'Member Farmers')} (${memberFarmers.length})`, icon: Users },
          { id: 'inventory', label: `${t('inventory', 'Silos & Cold Storage')} (${silos.length})`, icon: Warehouse },
          { id: 'create_lot', label: t('createLot', 'Create Pooled Batch'), icon: Package },
          { id: 'institutional', label: `${t('institutionalDemands', 'Institutional Demands')} (${demands.length})`, icon: Building2 },
          { id: 'forecast', label: t('aiForecast', 'AI Demand Forecast'), icon: Brain },
          { id: 'payouts', label: t('payoutLedger', 'Member Payout Ledger'), icon: DollarSign },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-400' : 'text-slate-500'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Global Notification Banner */}
      {allocationNotice && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 p-4 rounded-xl flex items-center justify-between animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span className="font-semibold">{allocationNotice}</span>
          </div>
          <button onClick={() => setAllocationNotice(null)} className="text-emerald-700 hover:text-emerald-950">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 1. EXECUTIVE OVERVIEW TAB */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Key Metric Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-slate-500">
                <span>Total Aggregated Produce</span>
                <Package className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-black text-slate-900 font-mono">{totalAggregatedMT.toLocaleString()} MT</div>
              <div className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5 inline" />
                <span>+18.4% vs last kharif cycle</span>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-slate-500">
                <span>Silo Capacity Utilized</span>
                <Warehouse className="w-4 h-4 text-amber-500" />
              </div>
              <div className="text-2xl font-black text-slate-900 font-mono">{warehouseOccupancyRate}%</div>
              <div className="text-[11px] text-slate-500">{totalAggregatedMT} MT / {totalCapacityMT} MT Total</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-slate-500">
                <span>Institutional Bulk Deals</span>
                <Building2 className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-black text-emerald-700 font-mono">8 Active</div>
              <div className="text-[11px] text-emerald-800 font-medium">BigBasket, Reliance Fresh, ITC</div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-slate-500">
                <span>Member Realization Lift</span>
                <TrendingUp className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-black text-emerald-700 font-mono">+24.2%</div>
              <div className="text-[11px] text-emerald-700 font-medium">Over APMC broker baseline</div>
            </div>
          </div>

          {/* Quick AI Spotlight Snapshot */}
          <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl p-6 text-white border border-slate-700 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-amber-400" />
                <span className="text-amber-400 font-bold text-xs uppercase tracking-wider">AI Forecast Signal</span>
              </div>
              <h3 className="text-lg font-bold">Upcoming Onion Price Spike Predicted (+12.5% in 30 Days)</h3>
              <p className="text-xs text-slate-300 max-w-xl">
                Festive demand surge combined with late monsoon in competing southern belts will constrict supply. FPOs advised to stagger release from aerated silos.
              </p>
            </div>
            <button
              onClick={() => setActiveTab('forecast')}
              className="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-xl whitespace-nowrap transition-all shadow-xs cursor-pointer"
            >
              Analyze ML Models
            </button>
          </div>

          {/* Two-Column Layout: Silo Summary + Bulk Demands */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Live Silo Monitor (7 cols) */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Warehouse className="w-4 h-4 text-emerald-700" />
                  <h3 className="font-bold text-slate-900 text-sm">Central Silo & Cold Chamber Status</h3>
                </div>
                <button
                  onClick={() => setActiveTab('inventory')}
                  className="text-emerald-700 hover:text-emerald-800 font-bold text-xs flex items-center gap-1 cursor-pointer"
                >
                  <span>View All Silos</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {silos.slice(0, 4).map((silo) => (
                  <div key={silo.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">{silo.name}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          silo.status === 'Optimal'
                            ? 'bg-emerald-100 text-emerald-800'
                            : silo.status === 'Ready for Dispatch'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {silo.status}
                      </span>
                    </div>

                    <div className="text-xs text-slate-700 font-medium truncate">{silo.crop}</div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                        <span>{silo.currentOccupancyMT} MT Stored</span>
                        <span>{Math.round((silo.currentOccupancyMT / silo.totalCapacityMT) * 100)}% Full</span>
                      </div>
                      <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-600 rounded-full"
                          style={{ width: `${(silo.currentOccupancyMT / silo.totalCapacityMT) * 100}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200/60">
                      <span className="flex items-center gap-1">
                        <Thermometer className="w-3 h-3 text-rose-500" />
                        {silo.temperatureC}°C
                      </span>
                      <span className="flex items-center gap-1">
                        <Droplets className="w-3 h-3 text-sky-500" />
                        {silo.humidityPercent}% RH
                      </span>
                      <span className="font-mono text-slate-700 font-semibold">{silo.moisturePercent}% Moist</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Institutional RFQs (5 cols) */}
            <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-amber-500" />
                  <h3 className="font-bold text-slate-900 text-sm">High-Volume Buyer RFQs</h3>
                </div>
                <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-bold">
                  Escrow Guaranteed
                </span>
              </div>

              <div className="space-y-3">
                {demands.slice(0, 3).map((d) => {
                  const isAllocated = allocatedDemands.includes(d.id);
                  return (
                    <div key={d.id} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900">{d.buyerCompany}</span>
                        <span className="font-bold text-emerald-800 font-mono text-xs">₹{d.targetPricePerUnit}/Qtl</span>
                      </div>
                      <div className="text-slate-600 text-xs">
                        Crop: <strong className="text-slate-900">{d.cropName}</strong> • {d.quantityRequired} Qtl Required
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500">
                        <span>{d.deliveryLocation.cityOrDistrict}</span>
                        <span className="font-semibold text-amber-700">{d.urgency}</span>
                      </div>
                      <button
                        onClick={() => handleAllocateDemand(d)}
                        disabled={isAllocated}
                        className={`w-full py-2 font-bold rounded-lg text-center transition-all cursor-pointer ${
                          isAllocated
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs'
                        }`}
                      >
                        {isAllocated ? '✓ Allocated from Silo 1' : 'Allocate Pooled Lot'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. MEMBER FARMERS REGISTRY TAB */}
      {activeTab === 'members' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-700" />
                <span>Smallholder Member Farmers Directory ({memberFarmers.length})</span>
              </h2>
              <p className="text-xs text-slate-500">
                Verified KYC land records, crop acreage, aggregated deposits, and direct bank settlement status.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search farmer, village, crop..."
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  className="pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-600 focus:outline-none w-48 sm:w-64"
                />
              </div>

              <button
                onClick={() => setIsAddMemberOpen(!isAddMemberOpen)}
                className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer text-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Member</span>
              </button>
            </div>
          </div>

          {/* Add Member Form Modal / Panel */}
          {isAddMemberOpen && (
            <form onSubmit={handleAddMember} className="bg-slate-50 p-5 rounded-2xl border border-emerald-200 space-y-4 animate-in fade-in duration-150">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <h3 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Onboard New Smallholder Member Farmer</span>
                </h3>
                <button type="button" onClick={() => setIsAddMemberOpen(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Farmer Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Tukaram Gaikwad"
                    value={newMember.name}
                    onChange={(e) => setNewMember({ ...newMember, name: sanitizeLettersOnly(e.target.value) })}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs"
                  />
                  <span className="text-[10px] text-slate-400">Letters only</span>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Village / District *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Pimpalgaon, Nashik"
                    value={newMember.village}
                    onChange={(e) => setNewMember({ ...newMember, village: sanitizeLettersOnly(e.target.value) })}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs"
                  />
                  <span className="text-[10px] text-slate-400">Letters & spaces only</span>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Phone Number (10 Digits)</label>
                  <div className="relative flex items-center">
                    <span className="absolute left-2.5 text-slate-500 font-semibold text-[11px] select-none">+91</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="9823456789"
                      value={newMember.phone.replace('+91', '').trim()}
                      onChange={(e) => setNewMember({ ...newMember, phone: `+91 ${sanitizeDigitsOnly(e.target.value, 10)}` })}
                      className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono"
                    />
                  </div>
                  <span className="text-[10px] text-slate-400">Digits only</span>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Land Area (Acres, Numbers)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="e.g. 5.5"
                    value={newMember.landAcres}
                    onChange={(e) => setNewMember({ ...newMember, landAcres: sanitizeDecimal(e.target.value) })}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Khasra / 7/12 Land Survey No.</label>
                  <input
                    type="text"
                    placeholder="e.g. KH-412/1A"
                    value={newMember.khasraNo}
                    onChange={(e) => setNewMember({ ...newMember, khasraNo: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Initial Deposit Quantity (Quintals, Numbers)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="e.g. 80"
                    value={newMember.initialDepositQtl}
                    onChange={(e) => setNewMember({ ...newMember, initialDepositQtl: sanitizeDecimal(e.target.value) })}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddMemberOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-slate-700 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl"
                >
                  Verify & Register Member
                </button>
              </div>
            </form>
          )}

          {/* Members Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-[11px] uppercase tracking-wider">
                  <th className="pb-3 font-semibold">Member Name & Contact</th>
                  <th className="pb-3 font-semibold">Location</th>
                  <th className="pb-3 font-semibold">Land (7/12)</th>
                  <th className="pb-3 font-semibold">Primary Crops</th>
                  <th className="pb-3 font-semibold">Aggregated Qty</th>
                  <th className="pb-3 font-semibold">Allocated Silo</th>
                  <th className="pb-3 font-semibold">Payout Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredMembers.map((mf) => (
                  <tr key={mf.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3">
                      <div className="font-bold text-slate-900 flex items-center gap-1.5">
                        <span>{mf.name}</span>
                        {mf.kycVerified && (
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" title="KYC Verified" />
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono">{mf.phone}</div>
                    </td>
                    <td className="py-3 text-slate-600">{mf.village}</td>
                    <td className="py-3 text-slate-600">
                      <div>{mf.landAcres} Acres</div>
                      <div className="text-[10px] text-slate-400 font-mono">{mf.khasraNo}</div>
                    </td>
                    <td className="py-3 font-medium text-slate-800">{mf.crops}</td>
                    <td className="py-3 font-mono font-bold text-emerald-700">{mf.aggregatedQtyQtl} Qtl</td>
                    <td className="py-3 text-slate-600 text-[11px]">{mf.siloChamber}</td>
                    <td className="py-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          mf.payoutStatus === 'Paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : mf.payoutStatus === 'Processing'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {mf.payoutStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. WAREHOUSE & SILO INVENTORY TAB */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Warehouse className="w-5 h-5 text-emerald-700" />
                  <span>Central Silo Network & Cold Storage Chambers</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Real-time IoT sensors monitoring internal temperature, relative humidity, grain moisture, and aeration cycles.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="bg-emerald-50 text-emerald-800 px-3 py-1 rounded-full font-bold text-xs border border-emerald-200">
                  Total Capacity: {totalCapacityMT.toLocaleString()} MT
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {silos.map((silo) => (
                <div key={silo.id} className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-4 shadow-2xs">
                  <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
                    <div>
                      <h3 className="font-bold text-sm text-slate-900">{silo.name}</h3>
                      <span className="text-[11px] text-slate-500 font-medium">{silo.type}</span>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                        silo.status === 'Optimal'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : silo.status === 'Ready for Dispatch'
                          ? 'bg-amber-100 text-amber-800 border border-amber-300'
                          : 'bg-rose-100 text-rose-800 border border-rose-300'
                      }`}
                    >
                      {silo.status}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <div className="font-semibold text-slate-800 text-xs">
                      {silo.crop} <span className="text-slate-500 font-normal">({silo.variety})</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono">
                      <span>Stored: {silo.currentOccupancyMT} MT</span>
                      <span>Total: {silo.totalCapacityMT} MT ({Math.round((silo.currentOccupancyMT / silo.totalCapacityMT) * 100)}%)</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-600 rounded-full transition-all"
                        style={{ width: `${(silo.currentOccupancyMT / silo.totalCapacityMT) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200 text-center">
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                      <div className="text-[10px] text-slate-400">Temperature</div>
                      <div className="font-bold text-slate-900 font-mono text-xs flex items-center justify-center gap-1">
                        <Thermometer className="w-3 h-3 text-rose-500" />
                        {silo.temperatureC}°C
                      </div>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                      <div className="text-[10px] text-slate-400">Humidity (RH)</div>
                      <div className="font-bold text-slate-900 font-mono text-xs flex items-center justify-center gap-1">
                        <Droplets className="w-3 h-3 text-sky-500" />
                        {silo.humidityPercent}%
                      </div>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200">
                      <div className="text-[10px] text-slate-400">Moisture Content</div>
                      <div className="font-bold text-emerald-700 font-mono text-xs">
                        {silo.moisturePercent}%
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-[11px] text-slate-500 font-medium">QC Grade: <strong className="text-slate-800">{silo.qualityGrade}</strong></span>
                    <button
                      onClick={() => {
                        setLotForm((prev) => ({
                          ...prev,
                          cropName: silo.crop,
                          variety: silo.variety,
                          quantityAvailable: silo.currentOccupancyMT * 10,
                        }));
                        setActiveTab('create_lot');
                      }}
                      className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                    >
                      Allocate Batch for Sale
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. CREATE POOLED MARKETPLACE LOT TAB */}
      {activeTab === 'create_lot' && (
        <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Package className="w-5 h-5 text-emerald-700" />
              <span>Publish Collective FPO Lot on FasalCart Marketplace</span>
            </h2>
            <p className="text-xs text-slate-500">
              Pool member farmer produce into institutional-grade bulk lots to unlock premium procurement contracts with national retail chains.
            </p>
          </div>

          {publishSuccess && (
            <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 p-4 rounded-xl flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <div className="font-semibold text-xs">
                Collective Lot successfully published to the marketplace! Redirecting...
              </div>
            </div>
          )}

          <form onSubmit={handlePublishLot} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Crop Name *</label>
                <input
                  type="text"
                  required
                  value={lotForm.cropName}
                  onChange={(e) => setLotForm({ ...lotForm, cropName: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
                <select
                  value={lotForm.cropCategory}
                  onChange={(e) => setLotForm({ ...lotForm, cropCategory: e.target.value as any })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                >
                  <option value="Grains & Cereals">Grains & Cereals</option>
                  <option value="Pulses & Legumes">Pulses & Legumes</option>
                  <option value="Vegetables">Vegetables</option>
                  <option value="Fruits">Fruits</option>
                  <option value="Spices & Condiments">Spices & Condiments</option>
                  <option value="Oilseeds">Oilseeds</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Crop Variety & Specifications *</label>
                <input
                  type="text"
                  required
                  value={lotForm.variety}
                  onChange={(e) => setLotForm({ ...lotForm, variety: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Quality Grade *</label>
                <select
                  value={lotForm.qualityGrade}
                  onChange={(e) => setLotForm({ ...lotForm, qualityGrade: e.target.value as any })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                >
                  <option value="Grade A (Export/Premium)">Grade A (Export/Premium)</option>
                  <option value="Grade B (Supermarket/Standard)">Grade B (Supermarket/Standard)</option>
                  <option value="Grade C (Processing/Wholesale)">Grade C (Processing/Wholesale)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Quantity Available (Quintals) *</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={lotForm.quantityAvailable}
                  onChange={(e) => setLotForm({ ...lotForm, quantityAvailable: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Price per Quintal (₹) *</label>
                <input
                  type="number"
                  required
                  min="100"
                  value={lotForm.pricePerUnit}
                  onChange={(e) => setLotForm({ ...lotForm, pricePerUnit: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono font-bold text-emerald-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Moisture Content (%)</label>
                <input
                  type="number"
                  step="0.1"
                  value={lotForm.moistureContentPercent}
                  onChange={(e) => setLotForm({ ...lotForm, moistureContentPercent: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nearby Mandi Benchmark</label>
                <input
                  type="text"
                  value={lotForm.mandiNearby}
                  onChange={(e) => setLotForm({ ...lotForm, mandiNearby: e.target.value })}
                  className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Lot Description & Batch Traceability</label>
              <textarea
                rows={3}
                value={lotForm.description}
                onChange={(e) => setLotForm({ ...lotForm, description: e.target.value })}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs leading-relaxed"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="organicCheck"
                checked={lotForm.organicCertified}
                onChange={(e) => setLotForm({ ...lotForm, organicCertified: e.target.checked })}
                className="w-4 h-4 text-emerald-600 rounded"
              />
              <label htmlFor="organicCheck" className="text-xs text-slate-700 font-medium">
                Certified NPOP / PGS-India Organic Batch
              </label>
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className="px-5 py-2.5 border border-slate-300 rounded-xl text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isPublishingLot}
                className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
              >
                {isPublishingLot ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Listing Pooled Batch...</span>
                  </>
                ) : (
                  <>
                    <Package className="w-4 h-4" />
                    <span>Publish to FasalCart Marketplace</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 5. INSTITUTIONAL RFQS & CONTRACTS TAB */}
      {activeTab === 'institutional' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-amber-500" />
                <span>Verified Institutional Bulk Demands & RFQs</span>
              </h2>
              <p className="text-xs text-slate-500">
                Direct procurement requests from supermarket chains, food processing giants, and export houses.
              </p>
            </div>

            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Escrow Protected Payouts
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {demands.map((demand) => {
              const isAllocated = allocatedDemands.includes(demand.id);
              return (
                <div key={demand.id} className="p-5 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-3.5">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-sm text-slate-900">{demand.buyerCompany}</h3>
                      <div className="text-[11px] text-slate-500">
                        Contact: {demand.buyerName} • Destination: {demand.deliveryLocation.cityOrDistrict}, {demand.deliveryLocation.state}
                      </div>
                    </div>
                    <span className="text-sm font-black text-emerald-800 font-mono">
                      ₹{demand.targetPricePerUnit.toLocaleString()}/Qtl
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] bg-white p-3 rounded-xl border border-slate-200">
                    <div>
                      <span className="text-slate-400 block">Required Crop</span>
                      <strong className="text-slate-900">{demand.cropName}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Volume Needed</span>
                      <strong className="text-slate-900 font-mono">{demand.quantityRequired} Quintals</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Quality Standard</span>
                      <span className="text-slate-700">{demand.qualityGradeRequired}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Required By</span>
                      <span className="text-slate-700 font-mono">{demand.requiredByDate}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] font-semibold text-amber-700">Urgency: {demand.urgency}</span>
                    <button
                      onClick={() => handleAllocateDemand(demand)}
                      disabled={isAllocated}
                      className={`px-4 py-2 font-bold rounded-xl text-xs transition-all cursor-pointer ${
                        isAllocated
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : 'bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs'
                      }`}
                    >
                      {isAllocated ? '✓ Contract Locked & Allocated' : 'Accept & Allocate Pooled Lot'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 6. AI DEMAND & PRICE FORECASTING TAB */}
      {activeTab === 'forecast' && (
        <div className="space-y-6">
          <div className="bg-slate-900 rounded-2xl p-6 sm:p-8 text-white border border-slate-800 space-y-6 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center">
                  <Brain className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-bold flex items-center gap-2">
                    <span>AI Crop Demand & Price Trend Forecasting</span>
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-400/30 font-mono">
                      Multi-Variate ML Engine
                    </span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    Predictive regression trained on 10-year historical APMC arrival volumes, satellite rainfall patterns, and national procurement trends.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-slate-400 text-xs">Analyze Crop:</span>
                <select
                  value={selectedForecastCrop}
                  onChange={(e) => setSelectedForecastCrop(e.target.value)}
                  className="bg-slate-800 border border-slate-700 text-white rounded-xl px-3 py-1.5 text-xs font-semibold focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Onion">Nashik Onion</option>
                  <option value="Sharbati Premium Wheat">Sharbati Wheat</option>
                  <option value="Fresh Polyhouse Tomatoes">Polyhouse Tomato</option>
                </select>
              </div>
            </div>

            {/* Forecast Metric Highlights */}
            {activeForecast && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-slate-800/80 p-5 rounded-xl border border-slate-700 space-y-2">
                    <span className="text-slate-400 text-xs">Demand Trajectory (Next 90 Days):</span>
                    <div className="text-2xl font-black text-amber-400 font-display">
                      {activeForecast.predictedDemandNextQuarterMT?.toLocaleString()} MT
                    </div>
                    <div className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5 inline" />
                      <span>+{activeForecast.expectedPriceTrendPercent}% Expected Price Uptrend</span>
                    </div>
                  </div>

                  <div className="bg-slate-800/80 p-5 rounded-xl border border-slate-700 space-y-2">
                    <span className="text-slate-400 text-xs">Forecast Confidence Score:</span>
                    <div className="text-2xl font-black text-emerald-400 font-mono">
                      {activeForecast.confidenceScore}%
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Grounded in e-NAM Mandi arrivals and rainfall indices
                    </div>
                  </div>

                  <div className="bg-slate-800/80 p-5 rounded-xl border border-slate-700 space-y-2">
                    <span className="text-slate-400 text-xs">Strategic Sowing & Storage Recommendation:</span>
                    <p className="text-[11px] text-slate-300 leading-relaxed font-medium">
                      {activeForecast.recommendation}
                    </p>
                  </div>
                </div>

                {/* Historical vs Predicted Monthly Demand Chart / Bar Representation */}
                <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      Monthly Demand & Price Projection Curve
                    </h3>
                    <div className="flex items-center gap-4 text-[11px]">
                      <span className="flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded-sm bg-emerald-500 inline-block" />
                        <span>Demand (MT)</span>
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded-sm bg-amber-400 inline-block" />
                        <span>Average Rate (₹/Qtl)</span>
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 pt-4 items-end min-h-[140px]">
                    {activeForecast.historicalTrend?.map((pt, idx) => {
                      const maxDemand = 10000;
                      const barHeightPercent = Math.min(100, Math.round((pt.predictedDemandMT / maxDemand) * 100));
                      const isPredicted = pt.month.includes('Pred');

                      return (
                        <div key={idx} className="flex flex-col items-center gap-1.5 text-center">
                          <div className="text-[10px] font-mono text-amber-300">₹{pt.averagePriceINR}</div>
                          <div className="w-full bg-slate-700/60 rounded-t-md h-24 flex items-end justify-center p-1">
                            <div
                              className={`w-full rounded-t transition-all ${
                                isPredicted ? 'bg-gradient-to-t from-emerald-600 to-emerald-400' : 'bg-emerald-600'
                              }`}
                              style={{ height: `${barHeightPercent}%` }}
                              title={`${pt.month}: ${pt.predictedDemandMT} MT`}
                            />
                          </div>
                          <div className={`text-[10px] font-semibold ${isPredicted ? 'text-amber-400' : 'text-slate-300'}`}>
                            {pt.month}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Key Driver Factors */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-slate-300">Market Driver Factors:</span>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {activeForecast.keyFactors?.map((kf, i) => (
                      <div key={i} className="p-3 bg-slate-800 rounded-xl border border-slate-700 text-xs text-slate-300 flex items-start gap-2">
                        <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                        <span>{kf}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 7. TRANSPARENT MEMBER PAYOUT LEDGER TAB */}
      {activeTab === 'payouts' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-emerald-700" />
                <span>Transparent Member Payout & Escrow Disbursement Ledger</span>
              </h2>
              <p className="text-xs text-slate-500">
                100% digital trace from buyer escrow deposit directly into smallholder member farmer bank accounts with 0% intermediary deductions.
              </p>
            </div>

            <button
              onClick={() => alert('Member payout statement exported to PDF / CSV successfully.')}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer text-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Ledger</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl space-y-1">
              <span className="text-slate-500 text-xs">Total Disbursed This Cycle</span>
              <div className="text-2xl font-black text-emerald-800 font-mono">₹14,28,400</div>
              <div className="text-[11px] text-emerald-700">Direct NEFT/UPI Transfers</div>
            </div>

            <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl space-y-1">
              <span className="text-slate-500 text-xs">Escrow Pending Release</span>
              <div className="text-2xl font-black text-amber-800 font-mono">₹4,12,000</div>
              <div className="text-[11px] text-amber-700">Awaiting transit quality check</div>
            </div>

            <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl space-y-1">
              <span className="text-slate-500 text-xs">FPO Operating Margin Retained</span>
              <div className="text-2xl font-black text-slate-800 font-mono">1.5%</div>
              <div className="text-[11px] text-slate-500">For silo power & cold storage maintenance</div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-[11px] uppercase tracking-wider">
                  <th className="pb-3 font-semibold">Member Farmer</th>
                  <th className="pb-3 font-semibold">Deposit Lot</th>
                  <th className="pb-3 font-semibold">Quantity</th>
                  <th className="pb-3 font-semibold">Realized Rate</th>
                  <th className="pb-3 font-semibold">Net Payout</th>
                  <th className="pb-3 font-semibold">Bank Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {memberFarmers.map((mf, index) => {
                  const rate = 2850;
                  const gross = mf.aggregatedQtyQtl * rate;
                  const fpoReserve = Math.round(gross * 0.015);
                  const net = gross - fpoReserve;

                  return (
                    <tr key={index} className="hover:bg-slate-50/80">
                      <td className="py-3 font-bold text-slate-900">{mf.name}</td>
                      <td className="py-3 text-slate-600">{mf.crops}</td>
                      <td className="py-3 font-mono font-bold text-slate-800">{mf.aggregatedQtyQtl} Qtl</td>
                      <td className="py-3 font-mono text-emerald-800">₹{rate}/Qtl</td>
                      <td className="py-3 font-mono font-bold text-emerald-700">₹{net.toLocaleString()}</td>
                      <td className="py-3">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            mf.payoutStatus === 'Paid'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {mf.payoutStatus === 'Paid' ? '✓ Credited to Bank' : 'Escrow Locked'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
