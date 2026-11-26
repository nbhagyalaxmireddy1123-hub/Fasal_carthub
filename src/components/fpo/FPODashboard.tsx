import React, { useState, useEffect } from 'react';
import {
  Building2,
  Users,
  Warehouse,
  TrendingUp,
  Brain,
  Layers,
  Sparkles,
  Package,
  Truck,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Search,
  Download,
  ChevronRight,
  RefreshCw,
  Thermometer,
  Droplets,
  DollarSign,
  X,
  Edit2,
  Trash2,
  Check,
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
  MemberFarmer,
  SiloInventory,
} from '../../types';
import { INITIAL_FORECASTS } from '../../data/mockData';
import { fpoService } from '../../services/fpoService';
import { produceService } from '../../services/produceService';
import { demandService } from '../../services/demandService';
import { orderService } from '../../services/orderService';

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

export const FPODashboard: React.FC<FPODashboardProps> = ({
  produceListings: initialProduceListings,
  orders: initialOrders,
  demands: initialDemands,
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
    'overview' | 'members' | 'inventory' | 'produce_lots' | 'create_lot' | 'institutional' | 'orders' | 'forecast' | 'payouts'
  >('overview');

  // Loading & sync indicators
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [notificationMsg, setNotificationMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Core Data States
  const [memberFarmers, setMemberFarmers] = useState<MemberFarmer[]>([]);
  const [silos, setSilos] = useState<SiloInventory[]>([]);
  const [fpoProduce, setFpoProduce] = useState<ProduceListing[]>(initialProduceListings);
  const [demandList, setDemandList] = useState<CropDemand[]>(initialDemands);
  const [orderList, setOrderList] = useState<Order[]>(initialOrders);
  const [fpoStats, setFpoStats] = useState({
    membersCount: 5,
    totalAggregatedMT: 1500,
    totalCapacityMT: 2200,
    occupancyRate: '68.2',
    totalDisbursedINR: 741000,
    escrowPendingINR: 1752750,
    activeDealsCount: 3,
    realizationLiftPercent: 24.2,
  });

  // Forecast state
  const [forecasts] = useState<DemandForecastData[]>(INITIAL_FORECASTS);
  const [selectedForecastCrop, setSelectedForecastCrop] = useState<string>('Onion');

  // Member Farmers Management States
  const [memberSearch, setMemberSearch] = useState('');
  const [memberPayoutFilter, setMemberPayoutFilter] = useState<string>('All');
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<MemberFarmer | null>(null);
  const [newMember, setNewMember] = useState({
    name: '',
    village: '',
    district: 'Nashik',
    state: 'Maharashtra',
    phone: '',
    landAcres: '',
    khasraNo: '',
    crops: '',
    initialDepositQtl: '',
    siloChamber: 'Silo Chamber 1',
  });

  // Silo & Warehouse Inventory States
  const [isAddSiloOpen, setIsAddSiloOpen] = useState(false);
  const [editingSilo, setEditingSilo] = useState<SiloInventory | null>(null);
  const [newSilo, setNewSilo] = useState({
    name: '',
    type: 'Grain Aerated Silo' as SiloInventory['type'],
    crop: '',
    variety: '',
    currentOccupancyMT: '',
    totalCapacityMT: '',
    temperatureC: '22.0',
    humidityPercent: '55',
    qualityGrade: 'Grade A (Export/Premium)' as QualityGrade,
    moisturePercent: '10.0',
    status: 'Optimal' as SiloInventory['status'],
  });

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
    description: 'Bulk pooled harvest directly aggregated from verified smallholder member farmers of FPO.',
    imageUrl: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=800&q=80',
  });
  const [isPublishingLot, setIsPublishingLot] = useState(false);
  const [publishSuccess, setPublishSuccess] = useState(false);

  // Edit Produce Modal
  const [editingProduce, setEditingProduce] = useState<ProduceListing | null>(null);

  // Logistics & Order Dispatch Modal State
  const [dispatchOrderModal, setDispatchOrderModal] = useState<Order | null>(null);
  const [dispatchForm, setDispatchForm] = useState({
    status: 'In Transit' as any,
    vehicleNumber: 'MH-15-EG-8821',
    driverName: 'Santosh Shinde',
    driverPhone: '+91 98224 55110',
  });

  // Allocated Demands State
  const [allocatedDemands, setAllocatedDemands] = useState<string[]>([]);

  // Load Data from MongoDB backend
  const loadFPOData = async () => {
    setIsRefreshing(true);
    try {
      const fpoId = user?.id || 'fpo_1';
      const [membersData, inventoryData, statsData, pListings, dListings, oListings] = await Promise.all([
        fpoService.getMembers(fpoId),
        fpoService.getInventory(fpoId),
        fpoService.getStats(fpoId),
        produceService.getProduceListings(),
        demandService.getDemands(),
        orderService.getOrders(fpoId, 'fpo'),
      ]);

      if (membersData && membersData.length > 0) setMemberFarmers(membersData);
      if (inventoryData && inventoryData.length > 0) setSilos(inventoryData);
      if (statsData) setFpoStats(statsData);
      if (pListings && pListings.length > 0) setFpoProduce(pListings);
      if (dListings && dListings.length > 0) setDemandList(dListings);
      if (oListings && oListings.length > 0) setOrderList(oListings);
    } catch (err) {
      console.warn('Error loading FPO MongoDB data:', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadFPOData();
  }, [user?.id]);

  // Sync initial props
  useEffect(() => {
    if (initialProduceListings.length > 0) setFpoProduce(initialProduceListings);
  }, [initialProduceListings]);

  useEffect(() => {
    if (initialDemands.length > 0) setDemandList(initialDemands);
  }, [initialDemands]);

  useEffect(() => {
    if (initialOrders.length > 0) setOrderList(initialOrders);
  }, [initialOrders]);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setNotificationMsg({ type, text });
    setTimeout(() => setNotificationMsg(null), 4500);
  };

  // Active forecast lookup
  const activeForecast =
    forecasts.find((f) => (f.cropName || '').toLowerCase().includes((selectedForecastCrop || '').toLowerCase())) ||
    forecasts[0];

  // Calculated Metrics
  const totalAggregatedMT = silos.reduce((acc, s) => acc + (s.currentOccupancyMT || 0), 0);
  const totalCapacityMT = silos.reduce((acc, s) => acc + (s.totalCapacityMT || 0), 0) || user?.warehouseCapacityMT || 3200;
  const warehouseOccupancyRate = totalCapacityMT > 0 ? ((totalAggregatedMT / totalCapacityMT) * 100).toFixed(1) : '0';

  // FPO relevant orders
  const fpoRelevantOrders = orderList.filter(
    (o) =>
      o.sellerRole === 'fpo' ||
      o.sellerId === user?.id ||
      (o.sellerName || '').toLowerCase().includes('fpo') ||
      (o.sellerName || '').toLowerCase().includes('producer') ||
      (o.sellerName || '').toLowerCase().includes('godavari') ||
      (o.sellerName || '').toLowerCase().includes('sahyadri')
  );

  // FPO relevant produce
  const fpoRelevantProduce = fpoProduce.filter(
    (p) =>
      p.sellerRole === 'fpo' ||
      p.sellerId === user?.id ||
      (p.sellerName || '').toLowerCase().includes('fpo') ||
      (p.sellerName || '').toLowerCase().includes('producer') ||
      (p.sellerName || '').toLowerCase().includes('godavari') ||
      (p.sellerName || '').toLowerCase().includes('sahyadri')
  );

  // -------------------------------------------------------------
  // MEMBER HANDLERS (Add, Edit, Update Status, KYC Toggle, Delete)
  // -------------------------------------------------------------
  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMember.name || !newMember.village) {
      showToast('Please enter member farmer name and village', 'error');
      return;
    }

    setIsLoading(true);
    const deposit = parseFloat(newMember.initialDepositQtl) || 50;
    const land = parseFloat(newMember.landAcres) || 4.5;
    const payload: Partial<MemberFarmer> = {
      fpoId: user?.id || 'fpo_1',
      name: newMember.name.trim(),
      village: newMember.village.trim(),
      district: newMember.district || 'Nashik',
      state: newMember.state || 'Maharashtra',
      phone: newMember.phone || '+91 98230 45678',
      landAcres: land,
      khasraNo: newMember.khasraNo || 'KH-882/A',
      crops: newMember.crops || 'Wheat, Onion',
      aggregatedQtyQtl: deposit,
      siloChamber: newMember.siloChamber || 'Silo Chamber 1',
      payoutStatus: 'Pending Sale',
      payoutAmount: Math.round(deposit * 2850 * 0.985),
      kycVerified: true,
    };

    const res = await fpoService.addMember(payload, user?.id || 'fpo_1');
    setIsLoading(false);

    if (res.success && res.data) {
      setMemberFarmers([res.data, ...memberFarmers]);
      showToast(`Member farmer ${res.data.name} onboarded successfully.`);
    } else {
      // Optimistic fallback
      const localEntry: MemberFarmer = {
        id: `mf_${Date.now()}`,
        ...(payload as any),
        lastDepositDate: new Date().toISOString().split('T')[0],
      };
      setMemberFarmers([localEntry, ...memberFarmers]);
      showToast(`Member farmer ${localEntry.name} registered.`);
    }

    setIsAddMemberOpen(false);
    setNewMember({
      name: '',
      village: '',
      district: 'Nashik',
      state: 'Maharashtra',
      phone: '',
      landAcres: '',
      khasraNo: '',
      crops: '',
      initialDepositQtl: '',
      siloChamber: 'Silo Chamber 1',
    });
  };

  const handleUpdateMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;

    setIsLoading(true);
    const res = await fpoService.updateMember(editingMember.id, editingMember);
    setIsLoading(false);

    if (res.success && res.data) {
      setMemberFarmers(memberFarmers.map((m) => (m.id === editingMember.id ? res.data! : m)));
      showToast(`Member farmer ${editingMember.name} updated successfully.`);
    } else {
      setMemberFarmers(memberFarmers.map((m) => (m.id === editingMember.id ? editingMember : m)));
      showToast(`Member farmer ${editingMember.name} updated.`);
    }
    setEditingMember(null);
  };

  const handleToggleKyc = async (member: MemberFarmer) => {
    const updatedStatus = !member.kycVerified;
    const res = await fpoService.updateMember(member.id, { kycVerified: updatedStatus });
    setMemberFarmers(
      memberFarmers.map((m) => (m.id === member.id ? { ...m, kycVerified: updatedStatus } : m))
    );
    showToast(`KYC status for ${member.name} updated to ${updatedStatus ? 'Verified' : 'Pending Review'}.`);
  };

  const handleUpdateMemberPayoutStatus = async (
    member: MemberFarmer,
    newStatus: 'Paid' | 'Processing' | 'Pending Sale'
  ) => {
    await fpoService.updateMember(member.id, { payoutStatus: newStatus });
    setMemberFarmers(
      memberFarmers.map((m) => (m.id === member.id ? { ...m, payoutStatus: newStatus } : m))
    );
    showToast(
      `Payout for ${member.name} marked as "${newStatus}"${newStatus === 'Paid' ? ' (Credited to Bank)' : ''}.`
    );
  };

  const handleDeleteMember = async (memberId: string, memberName: string) => {
    if (!window.confirm(`Are you sure you want to remove member farmer ${memberName}?`)) return;
    await fpoService.deleteMember(memberId);
    setMemberFarmers(memberFarmers.filter((m) => m.id !== memberId));
    showToast(`Member farmer ${memberName} removed from database.`);
  };

  // -------------------------------------------------------------
  // SILO & INVENTORY HANDLERS (Add, Edit, Update, Delete)
  // -------------------------------------------------------------
  const handleAddSilo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSilo.name || !newSilo.crop) {
      showToast('Please enter silo chamber name and crop type', 'error');
      return;
    }

    setIsLoading(true);
    const payload: Partial<SiloInventory> = {
      fpoId: user?.id || 'fpo_1',
      name: newSilo.name,
      type: newSilo.type,
      crop: newSilo.crop,
      variety: newSilo.variety || 'Standard Quality',
      currentOccupancyMT: parseFloat(newSilo.currentOccupancyMT) || 0,
      totalCapacityMT: parseFloat(newSilo.totalCapacityMT) || 500,
      temperatureC: parseFloat(newSilo.temperatureC) || 22.0,
      humidityPercent: parseFloat(newSilo.humidityPercent) || 55,
      qualityGrade: newSilo.qualityGrade,
      moisturePercent: parseFloat(newSilo.moisturePercent) || 10.0,
      status: newSilo.status,
    };

    const res = await fpoService.addInventory(payload, user?.id || 'fpo_1');
    setIsLoading(false);

    if (res.success && res.data) {
      setSilos([res.data, ...silos]);
      showToast(`Storage Chamber ${res.data.name} created successfully.`);
    } else {
      const localSilo: SiloInventory = {
        id: `silo_${Date.now()}`,
        ...(payload as any),
      };
      setSilos([localSilo, ...silos]);
      showToast(`Storage Chamber ${localSilo.name} created.`);
    }

    setIsAddSiloOpen(false);
    setNewSilo({
      name: '',
      type: 'Grain Aerated Silo',
      crop: '',
      variety: '',
      currentOccupancyMT: '',
      totalCapacityMT: '',
      temperatureC: '22.0',
      humidityPercent: '55',
      qualityGrade: 'Grade A (Export/Premium)',
      moisturePercent: '10.0',
      status: 'Optimal',
    });
  };

  const handleUpdateSilo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSilo) return;

    setIsLoading(true);
    const res = await fpoService.updateInventory(editingSilo.id, editingSilo);
    setIsLoading(false);

    if (res.success && res.data) {
      setSilos(silos.map((s) => (s.id === editingSilo.id ? res.data! : s)));
      showToast(`Silo ${editingSilo.name} updated with live telemetry.`);
    } else {
      setSilos(silos.map((s) => (s.id === editingSilo.id ? editingSilo : s)));
      showToast(`Silo ${editingSilo.name} updated.`);
    }
    setEditingSilo(null);
  };

  const handleDeleteSilo = async (siloId: string, siloName: string) => {
    if (!window.confirm(`Are you sure you want to delete silo chamber ${siloName}?`)) return;
    await fpoService.deleteInventory(siloId);
    setSilos(silos.filter((s) => s.id !== siloId));
    showToast(`Silo ${siloName} removed.`);
  };

  // -------------------------------------------------------------
  // COLLECTIVE PRODUCE LOT HANDLERS (Create, Edit, Delete)
  // -------------------------------------------------------------
  const handlePublishLot = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPublishingLot(true);

    const producePayload: Partial<ProduceListing> & { sellerId: string; cropName: string } = {
      sellerId: user?.id || 'usr-fpo-01',
      sellerName: user?.fpoName || user?.name || 'Godavari Valley Kisan Producer Co.',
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
        pincode: user?.location?.pincode || '422306',
        mandiNearby: lotForm.mandiNearby || 'Lasalgaon APMC',
      },
      imageUrl: lotForm.imageUrl,
      description: lotForm.description,
      status: 'Available',
    };

    if (onCreateProduce) {
      await onCreateProduce(producePayload);
    } else {
      const res = await produceService.createProduce(producePayload);
      if (res.data) setFpoProduce([res.data, ...fpoProduce]);
    }

    setIsPublishingLot(false);
    setPublishSuccess(true);
    showToast('Collective Pooled Lot successfully listed on FasalCart Marketplace!');
    setTimeout(() => {
      setPublishSuccess(false);
      setActiveTab('produce_lots');
    }, 1500);
  };

  const handleUpdateProduce = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduce) return;

    setIsLoading(true);
    await produceService.updateProduce(editingProduce.id, editingProduce);
    setIsLoading(false);

    setFpoProduce(fpoProduce.map((p) => (p.id === editingProduce.id ? editingProduce : p)));
    showToast(`Produce lot ${editingProduce.cropName} updated.`);
    setEditingProduce(null);
  };

  const handleDeleteProduce = async (produceId: string, cropName: string) => {
    if (!window.confirm(`Are you sure you want to unlist ${cropName}?`)) return;
    await produceService.deleteProduce(produceId);
    setFpoProduce(fpoProduce.filter((p) => p.id !== produceId));
    showToast(`Lot ${cropName} unlisted from marketplace.`);
  };

  // -------------------------------------------------------------
  // INSTITUTIONAL DEMAND ALLOCATION HANDLER
  // -------------------------------------------------------------
  const handleAllocateDemand = async (demand: CropDemand) => {
    setIsLoading(true);
    const chosenSilo = silos[0]?.id;
    const res = await fpoService.allocateDemand(
      demand.id,
      user?.id || 'fpo_1',
      user?.fpoName || user?.name || 'Godavari Valley Kisan Producer Co.',
      chosenSilo
    );
    setIsLoading(false);

    setAllocatedDemands((prev) => [...prev, demand.id]);
    setDemandList((prev) =>
      prev.map((d) => (d.id === demand.id ? { ...d, status: 'Fulfilled' as any } : d))
    );

    // Refresh orders list
    if (res.data?.order) {
      setOrderList((prev) => [res.data.order, ...prev]);
    }

    showToast(
      res.message ||
        `Successfully allocated ${demand.quantityRequired} Qtl pooled lot to ${demand.buyerCompany} with ESCROW guarantee.`
    );
  };

  // -------------------------------------------------------------
  // ORDER STATUS & DISPATCH HANDLERS
  // -------------------------------------------------------------
  const handleOpenDispatchModal = (order: Order) => {
    setDispatchOrderModal(order);
    setDispatchForm({
      status: order.status === 'Confirmed' ? 'In Transit' : order.status,
      vehicleNumber: order.vehicleNumber || 'MH-15-EG-8821',
      driverName: order.driverName || 'Santosh Shinde',
      driverPhone: order.driverPhone || '+91 98224 55110',
    });
  };

  const handleSaveDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dispatchOrderModal) return;

    setIsLoading(true);
    if (onUpdateOrderStatus) {
      await onUpdateOrderStatus(dispatchOrderModal.id, dispatchForm.status, `Dispatch logistics assigned: ${dispatchForm.vehicleNumber}`);
    } else {
      await fpoService.updateOrderStatus(dispatchOrderModal.id, dispatchForm.status, {
        vehicleNumber: dispatchForm.vehicleNumber,
        driverName: dispatchForm.driverName,
        driverPhone: dispatchForm.driverPhone,
      });
    }
    setIsLoading(false);

    setOrderList((prev) =>
      prev.map((o) =>
        o.id === dispatchOrderModal.id
          ? {
              ...o,
              status: dispatchForm.status,
              vehicleNumber: dispatchForm.vehicleNumber,
              driverName: dispatchForm.driverName,
              driverPhone: dispatchForm.driverPhone,
            }
          : o
      )
    );

    showToast(`Order ${dispatchOrderModal.orderNumber} updated to "${dispatchForm.status}" with vehicle assigned.`);
    setDispatchOrderModal(null);
  };

  // Filtered members for directory table
  const filteredMembers = memberFarmers.filter((m) => {
    const q = (memberSearch || '').toLowerCase();
    const matchesQuery =
      (m.name || '').toLowerCase().includes(q) ||
      (m.village || '').toLowerCase().includes(q) ||
      (m.crops || '').toLowerCase().includes(q) ||
      (m.khasraNo || '').toLowerCase().includes(q);
    const matchesPayout =
      memberPayoutFilter === 'All' || m.payoutStatus === memberPayoutFilter;
    return matchesQuery && matchesPayout;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-left text-xs">
      {/* Top Banner: FPO Corporate Identity & Quick Actions */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 rounded-2xl p-6 sm:p-8 text-white shadow-xl border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-amber-400" />
            <span className="bg-emerald-500/10 text-emerald-400 font-bold text-xs px-2.5 py-0.5 rounded-full border border-emerald-400/30">
              {t('fpoCollectiveEngine', 'FPO Collective Sourcing & Logistics Engine')}
            </span>
            <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-mono bg-slate-800 px-2 py-0.5 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Live Network
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black font-display text-white">
            {user?.fpoName || 'Godavari Valley Kisan Producer Co. Ltd.'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
            {t('registrationNumber', 'Registration')}:{' '}
            <strong className="text-white font-mono">
              {user?.fpoRegistrationNumber || 'MH-NSK-FPO-2023-8812'}
            </strong>{' '}
            • <strong className="text-emerald-400">{memberFarmers.length}</strong>{' '}
            {t('smallholderMembers', 'Verified Smallholder Members')} •{' '}
            {t('centralWarehouse', 'Silo Storage Capacity')}:{' '}
            <strong className="text-amber-300 font-mono">{totalCapacityMT.toLocaleString()} MT</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setActiveTab('create_lot')}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer text-xs"
          >
            <Plus className="w-4 h-4" />
            <span>{t('createLot', 'List Collective Lot')}</span>
          </button>

          <button
            onClick={loadFPOData}
            disabled={isRefreshing}
            className="px-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold rounded-xl transition-all shadow-md text-xs cursor-pointer flex items-center gap-1.5"
            title="Refresh records"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-emerald-400' : ''}`} />
            <span>{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
          </button>

          <button
            onClick={() => openReviewModal('FPO Collective Yield')}
            className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold rounded-xl transition-all shadow-md text-xs cursor-pointer"
          >
            {t('reviewTrustIndex', 'Review Trust Index')}
          </button>
        </div>
      </div>

      {/* Global Notification Toast */}
      {notificationMsg && (
        <div
          className={`p-4 rounded-xl flex items-center justify-between border animate-in fade-in slide-in-from-top-2 ${
            notificationMsg.type === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-rose-50 border-rose-300 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-3">
            {notificationMsg.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            )}
            <span className="font-semibold">{notificationMsg.text}</span>
          </div>
          <button onClick={() => setNotificationMsg(null)} className="text-slate-500 hover:text-slate-800">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Primary Navigation Tabs */}
      <div className="flex items-center gap-1.5 border-b border-slate-200 pb-3 overflow-x-auto no-scrollbar">
        {[
          { id: 'overview', label: t('overview', 'Executive Overview'), icon: Layers },
          { id: 'members', label: `${t('memberFarmers', 'Member Farmers')} (${memberFarmers.length})`, icon: Users },
          { id: 'inventory', label: `${t('inventory', 'Silos & Cold Storage')} (${silos.length})`, icon: Warehouse },
          { id: 'produce_lots', label: `Available Produce (${fpoRelevantProduce.length})`, icon: Package },
          { id: 'create_lot', label: t('createLot', 'Create Pooled Batch'), icon: Plus },
          { id: 'institutional', label: `${t('institutionalDemands', 'Institutional Demands')} (${demandList.length})`, icon: Building2 },
          { id: 'orders', label: `Orders & Logistics (${fpoRelevantOrders.length})`, icon: Truck },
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
              <div className="text-2xl font-black text-slate-900 font-mono">
                {totalAggregatedMT.toLocaleString()} MT
              </div>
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
              <div className="text-[11px] text-slate-500">
                {totalAggregatedMT} MT / {totalCapacityMT} MT Total
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-slate-500">
                <span>Institutional Bulk Deals</span>
                <Building2 className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-black text-emerald-700 font-mono">{demandList.length} Active RFQs</div>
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
                Festive demand surge combined with late monsoon in competing southern belts will constrict supply. FPOs
                advised to stagger release from aerated silos.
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
                  <span>Manage All Silos ({silos.length})</span>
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
                          style={{ width: `${Math.min(100, (silo.currentOccupancyMT / silo.totalCapacityMT) * 100)}%` }}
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
                {demandList.slice(0, 3).map((d) => {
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
                        disabled={isAllocated || isLoading}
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

      {/* 2. MEMBER FARMERS REGISTRY TAB (MongoDB Connected) */}
      {activeTab === 'members' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-700" />
                <span>Smallholder Member Farmers Directory ({memberFarmers.length})</span>
              </h2>
              <p className="text-xs text-slate-500">
                Verified Records: 7/12 Land Survey Records, Khasra numbers, crop acreage, aggregated deposits, and direct bank settlement status.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search farmer, village, crop..."
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  className="pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-600 focus:outline-none w-48 sm:w-60"
                />
              </div>

              <select
                value={memberPayoutFilter}
                onChange={(e) => setMemberPayoutFilter(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-emerald-600"
              >
                <option value="All">All Payouts</option>
                <option value="Paid">Paid</option>
                <option value="Processing">Processing</option>
                <option value="Pending Sale">Pending Sale</option>
              </select>

              <button
                onClick={() => setIsAddMemberOpen(!isAddMemberOpen)}
                className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer text-xs shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Onboard Member</span>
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
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Land Area (Acres)</label>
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
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Khasra / 7/12 Survey No.</label>
                  <input
                    type="text"
                    placeholder="e.g. KH-412/1A"
                    value={newMember.khasraNo}
                    onChange={(e) => setNewMember({ ...newMember, khasraNo: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Initial Deposit Quantity (Quintals)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    placeholder="e.g. 80"
                    value={newMember.initialDepositQtl}
                    onChange={(e) => setNewMember({ ...newMember, initialDepositQtl: sanitizeDecimal(e.target.value) })}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Crops Harvested</label>
                  <input
                    type="text"
                    placeholder="e.g. Nashik Red Onion, Wheat"
                    value={newMember.crops}
                    onChange={(e) => setNewMember({ ...newMember, crops: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">Allocated Silo Chamber</label>
                  <select
                    value={newMember.siloChamber}
                    onChange={(e) => setNewMember({ ...newMember, siloChamber: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs"
                  >
                    {silos.map((s) => (
                      <option key={s.id} value={s.name}>
                        {s.name} ({s.crop})
                      </option>
                    ))}
                  </select>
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
                  disabled={isLoading}
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl shadow-xs"
                >
                  {isLoading ? 'Saving...' : 'Verify & Save Member'}
                </button>
              </div>
            </form>
          )}

          {/* Edit Member Modal */}
          {editingMember && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
              <form
                onSubmit={handleUpdateMember}
                className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200"
              >
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <Edit2 className="w-4 h-4 text-emerald-700" />
                    <span>Edit Member Farmer Profile</span>
                  </h3>
                  <button type="button" onClick={() => setEditingMember(null)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Farmer Full Name</label>
                    <input
                      type="text"
                      required
                      value={editingMember.name}
                      onChange={(e) => setEditingMember({ ...editingMember, name: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Village</label>
                      <input
                        type="text"
                        value={editingMember.village}
                        onChange={(e) => setEditingMember({ ...editingMember, village: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
                      <input
                        type="text"
                        value={editingMember.phone}
                        onChange={(e) => setEditingMember({ ...editingMember, phone: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Land Area (Acres)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={editingMember.landAcres}
                        onChange={(e) => setEditingMember({ ...editingMember, landAcres: Number(e.target.value) })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Khasra 7/12 No.</label>
                      <input
                        type="text"
                        value={editingMember.khasraNo}
                        onChange={(e) => setEditingMember({ ...editingMember, khasraNo: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Aggregated Qty (Qtl)</label>
                      <input
                        type="number"
                        value={editingMember.aggregatedQtyQtl}
                        onChange={(e) =>
                          setEditingMember({ ...editingMember, aggregatedQtyQtl: Number(e.target.value) })
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Payout Status</label>
                      <select
                        value={editingMember.payoutStatus}
                        onChange={(e) =>
                          setEditingMember({
                            ...editingMember,
                            payoutStatus: e.target.value as any,
                          })
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-semibold"
                      >
                        <option value="Paid">Paid</option>
                        <option value="Processing">Processing</option>
                        <option value="Pending Sale">Pending Sale</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setEditingMember(null)}
                    className="px-4 py-2 border border-slate-300 rounded-xl text-slate-700 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl"
                  >
                    {isLoading ? 'Saving...' : 'Update Member Record'}
                  </button>
                </div>
              </form>
            </div>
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
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredMembers.map((mf) => (
                  <tr key={mf.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3">
                      <div className="font-bold text-slate-900 flex items-center gap-1.5">
                        <span>{mf.name}</span>
                        <button
                          onClick={() => handleToggleKyc(mf)}
                          title={`Click to toggle KYC: currently ${mf.kycVerified ? 'Verified' : 'Pending'}`}
                          className="cursor-pointer"
                        >
                          <ShieldCheck
                            className={`w-3.5 h-3.5 ${
                              mf.kycVerified ? 'text-emerald-600' : 'text-slate-300'
                            }`}
                          />
                        </button>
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
                      <select
                        value={mf.payoutStatus}
                        onChange={(e) => handleUpdateMemberPayoutStatus(mf, e.target.value as any)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold border-0 cursor-pointer focus:ring-1 focus:ring-emerald-500 ${
                          mf.payoutStatus === 'Paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : mf.payoutStatus === 'Processing'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        <option value="Paid">✓ Paid</option>
                        <option value="Processing">Processing</option>
                        <option value="Pending Sale">Pending Sale</option>
                      </select>
                    </td>
                    <td className="py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setEditingMember(mf)}
                          className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                          title="Edit member"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteMember(mf.id, mf.name)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Delete member"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. WAREHOUSE & SILO INVENTORY TAB (MongoDB Connected) */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Warehouse className="w-5 h-5 text-emerald-700" />
                  <span>Central Silo Network & Cold Storage Chambers ({silos.length})</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Real-time IoT sensors monitoring temperature, relative humidity, and grain moisture levels.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="bg-emerald-50 text-emerald-800 px-3 py-1 rounded-full font-bold text-xs border border-emerald-200">
                  Total Capacity: {totalCapacityMT.toLocaleString()} MT
                </span>
                <button
                  onClick={() => setIsAddSiloOpen(!isAddSiloOpen)}
                  className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer text-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Silo Chamber</span>
                </button>
              </div>
            </div>

            {/* Add Silo Form Modal / Panel */}
            {isAddSiloOpen && (
              <form onSubmit={handleAddSilo} className="bg-slate-50 p-5 rounded-2xl border border-emerald-200 space-y-4 animate-in fade-in duration-150">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <h3 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                    <Warehouse className="w-4 h-4 text-emerald-600" />
                    <span>Register New Silo or Cold Storage Chamber</span>
                  </h3>
                  <button type="button" onClick={() => setIsAddSiloOpen(false)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Chamber Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Silo Chamber 5"
                      value={newSilo.name}
                      onChange={(e) => setNewSilo({ ...newSilo, name: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Chamber Type</label>
                    <select
                      value={newSilo.type}
                      onChange={(e) => setNewSilo({ ...newSilo, type: e.target.value as any })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs"
                    >
                      <option value="Grain Aerated Silo">Grain Aerated Silo</option>
                      <option value="Cold Silo">Cold Silo</option>
                      <option value="Ventilated Shed">Ventilated Shed</option>
                      <option value="Grading Station">Grading Station</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Stored Crop *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Sharbati Wheat"
                      value={newSilo.crop}
                      onChange={(e) => setNewSilo({ ...newSilo, crop: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Variety</label>
                    <input
                      type="text"
                      placeholder="e.g. C-306 Golden Amber"
                      value={newSilo.variety}
                      onChange={(e) => setNewSilo({ ...newSilo, variety: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Current Stored (MT)</label>
                    <input
                      type="number"
                      required
                      placeholder="e.g. 350"
                      value={newSilo.currentOccupancyMT}
                      onChange={(e) => setNewSilo({ ...newSilo, currentOccupancyMT: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Total Capacity (MT)</label>
                    <input
                      type="number"
                      required
                      placeholder="e.g. 500"
                      value={newSilo.totalCapacityMT}
                      onChange={(e) => setNewSilo({ ...newSilo, totalCapacityMT: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Temperature (°C)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={newSilo.temperatureC}
                      onChange={(e) => setNewSilo({ ...newSilo, temperatureC: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Humidity (% RH)</label>
                    <input
                      type="number"
                      value={newSilo.humidityPercent}
                      onChange={(e) => setNewSilo({ ...newSilo, humidityPercent: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Moisture (%)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={newSilo.moisturePercent}
                      onChange={(e) => setNewSilo({ ...newSilo, moisturePercent: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-mono"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddSiloOpen(false)}
                    className="px-4 py-2 border border-slate-300 rounded-xl text-slate-700 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl"
                  >
                    {isLoading ? 'Saving...' : 'Register Silo Chamber'}
                  </button>
                </div>
              </form>
            )}

            {/* Edit Silo Modal */}
            {editingSilo && (
              <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                <form
                  onSubmit={handleUpdateSilo}
                  className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200"
                >
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                      <Edit2 className="w-4 h-4 text-emerald-700" />
                      <span>Update Silo Chamber Readings</span>
                    </h3>
                    <button type="button" onClick={() => setEditingSilo(null)} className="text-slate-400 hover:text-slate-600">
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Chamber Name</label>
                      <input
                        type="text"
                        value={editingSilo.name}
                        onChange={(e) => setEditingSilo({ ...editingSilo, name: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Stored MT</label>
                        <input
                          type="number"
                          value={editingSilo.currentOccupancyMT}
                          onChange={(e) =>
                            setEditingSilo({ ...editingSilo, currentOccupancyMT: Number(e.target.value) })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Total Capacity MT</label>
                        <input
                          type="number"
                          value={editingSilo.totalCapacityMT}
                          onChange={(e) =>
                            setEditingSilo({ ...editingSilo, totalCapacityMT: Number(e.target.value) })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Temp (°C)</label>
                        <input
                          type="number"
                          step="0.1"
                          value={editingSilo.temperatureC}
                          onChange={(e) =>
                            setEditingSilo({ ...editingSilo, temperatureC: Number(e.target.value) })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Humidity (%)</label>
                        <input
                          type="number"
                          value={editingSilo.humidityPercent}
                          onChange={(e) =>
                            setEditingSilo({ ...editingSilo, humidityPercent: Number(e.target.value) })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Moisture (%)</label>
                        <input
                          type="number"
                          step="0.1"
                          value={editingSilo.moisturePercent}
                          onChange={(e) =>
                            setEditingSilo({ ...editingSilo, moisturePercent: Number(e.target.value) })
                          }
                          className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Operational Status</label>
                      <select
                        value={editingSilo.status}
                        onChange={(e) => setEditingSilo({ ...editingSilo, status: e.target.value as any })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-semibold"
                      >
                        <option value="Optimal">Optimal</option>
                        <option value="Ready for Dispatch">Ready for Dispatch</option>
                        <option value="Inspection Due">Inspection Due</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => setEditingSilo(null)}
                      className="px-4 py-2 border border-slate-300 rounded-xl text-slate-700 hover:bg-slate-100"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl"
                    >
                      {isLoading ? 'Saving...' : 'Update Chamber'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Silos Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {silos.map((silo) => (
                <div key={silo.id} className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-4 shadow-2xs">
                  <div className="flex items-center justify-between border-b border-slate-200/80 pb-3">
                    <div>
                      <h3 className="font-bold text-sm text-slate-900">{silo.name}</h3>
                      <span className="text-[11px] text-slate-500 font-medium">{silo.type}</span>
                    </div>
                    <div className="flex items-center gap-2">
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
                      <button
                        onClick={() => setEditingSilo(silo)}
                        className="p-1 text-slate-400 hover:text-emerald-700 rounded-md"
                        title="Edit readings"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteSilo(silo.id, silo.name)}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded-md"
                        title="Delete silo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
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
                        style={{ width: `${Math.min(100, (silo.currentOccupancyMT / silo.totalCapacityMT) * 100)}%` }}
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
                    <span className="text-[11px] text-slate-500 font-medium">
                      QC Grade: <strong className="text-slate-800">{silo.qualityGrade}</strong>
                    </span>
                    <button
                      onClick={() => {
                        setLotForm((prev) => ({
                          ...prev,
                          cropName: silo.crop,
                          variety: silo.variety,
                          quantityAvailable: silo.currentOccupancyMT * 10,
                          moistureContentPercent: silo.moisturePercent,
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

      {/* 4. AVAILABLE PRODUCE (FPO COLLECTIVE LOTS) */}
      {activeTab === 'produce_lots' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Package className="w-5 h-5 text-emerald-700" />
                <span>Active FPO Collective Produce Lots ({fpoRelevantProduce.length})</span>
              </h2>
              <p className="text-xs text-slate-500">
                Managed inventory: Live listings visible to institutional buyers, retail chains, and food processors.
              </p>
            </div>

            <button
              onClick={() => setActiveTab('create_lot')}
              className="px-3.5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer text-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Publish New Lot</span>
            </button>
          </div>

          {/* Edit Produce Modal */}
          {editingProduce && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
              <form
                onSubmit={handleUpdateProduce}
                className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200"
              >
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <Edit2 className="w-4 h-4 text-emerald-700" />
                    <span>Edit Collective Produce Lot</span>
                  </h3>
                  <button type="button" onClick={() => setEditingProduce(null)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Crop Name</label>
                    <input
                      type="text"
                      value={editingProduce.cropName}
                      onChange={(e) => setEditingProduce({ ...editingProduce, cropName: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Asking Price (₹/Qtl)</label>
                      <input
                        type="number"
                        value={editingProduce.pricePerUnit}
                        onChange={(e) =>
                          setEditingProduce({ ...editingProduce, pricePerUnit: Number(e.target.value) })
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Quantity (Qtl)</label>
                      <input
                        type="number"
                        value={editingProduce.quantityAvailable}
                        onChange={(e) =>
                          setEditingProduce({ ...editingProduce, quantityAvailable: Number(e.target.value) })
                        }
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                    <select
                      value={editingProduce.status}
                      onChange={(e) => setEditingProduce({ ...editingProduce, status: e.target.value as any })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-semibold"
                    >
                      <option value="Available">Available</option>
                      <option value="Low Stock">Low Stock</option>
                      <option value="Sold Out">Sold Out</option>
                      <option value="Reserved">Reserved</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setEditingProduce(null)}
                    className="px-4 py-2 border border-slate-300 rounded-xl text-slate-700 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl"
                  >
                    {isLoading ? 'Saving...' : 'Update Lot'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Produce Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {fpoRelevantProduce.map((produce) => (
              <div
                key={produce.id}
                className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden shadow-2xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="h-40 relative overflow-hidden bg-slate-200">
                    <img
                      src={produce.imageUrl}
                      alt={produce.cropName}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-xs text-white text-[10px] font-bold px-2.5 py-1 rounded-full">
                      {produce.qualityGrade}
                    </div>
                    {produce.organicCertified && (
                      <div className="absolute top-3 left-3 bg-emerald-700 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        Organic
                      </div>
                    )}
                  </div>

                  <div className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-bold text-sm text-slate-900">{produce.cropName}</h3>
                        <p className="text-[11px] text-slate-500">{produce.variety}</p>
                      </div>
                      <div className="text-right">
                        <div className="font-mono font-black text-emerald-800 text-sm">
                          ₹{produce.pricePerUnit.toLocaleString()}/Qtl
                        </div>
                        <div className="text-[10px] text-slate-400">
                          APMC: ₹{produce.marketReferencePrice}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] bg-white p-2.5 rounded-xl border border-slate-200/80">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Stock Available</span>
                        <strong className="text-slate-800 font-mono">{produce.quantityAvailable} Qtl</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">Min Order</span>
                        <strong className="text-slate-800 font-mono">{produce.minOrderQuantity} Qtl</strong>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 pt-0 border-t border-slate-200/60 flex items-center justify-between mt-2">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      produce.status === 'Available'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {produce.status}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setEditingProduce(produce)}
                      className="px-3 py-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-[11px] font-semibold flex items-center gap-1"
                    >
                      <Edit2 className="w-3 h-3" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteProduce(produce.id, produce.cropName)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                      title="Unlist lot"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. CREATE POOLED MARKETPLACE LOT TAB */}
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
                Collective Lot successfully published! Redirecting to Produce Lots...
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
                onClick={() => setActiveTab('produce_lots')}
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

      {/* 6. INSTITUTIONAL RFQS & CONTRACTS TAB */}
      {activeTab === 'institutional' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-amber-500" />
                <span>Verified Institutional Bulk Demands & RFQs ({demandList.length})</span>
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
            {demandList.map((demand) => {
              const isAllocated = allocatedDemands.includes(demand.id);
              return (
                <div key={demand.id} className="p-5 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-3.5">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-bold text-sm text-slate-900">{demand.buyerCompany}</h3>
                      <div className="text-[11px] text-slate-500">
                        Contact: {demand.buyerName} • Destination: {demand.deliveryLocation.cityOrDistrict},{' '}
                        {demand.deliveryLocation.state}
                      </div>
                    </div>
                    <span className="text-sm font-black text-emerald-800 font-mono">
                      ₹{(demand.targetPricePerUnit || 0).toLocaleString()}/Qtl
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
                      disabled={isAllocated || isLoading}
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

      {/* 7. ORDERS & LOGISTICS TAB */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Truck className="w-5 h-5 text-emerald-700" />
                <span>FPO Orders & Logistics Dispatch ({fpoRelevantOrders.length})</span>
              </h2>
              <p className="text-xs text-slate-500">
                Track buyer purchase orders, update transit milestones, assign delivery vehicles, and monitor escrow release.
              </p>
            </div>
          </div>

          {/* Dispatch Modal */}
          {dispatchOrderModal && (
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
              <form
                onSubmit={handleSaveDispatch}
                className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200"
              >
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                    <Truck className="w-4 h-4 text-emerald-700" />
                    <span>Assign Dispatch Logistics</span>
                  </h3>
                  <button type="button" onClick={() => setDispatchOrderModal(null)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Order Status</label>
                    <select
                      value={dispatchForm.status}
                      onChange={(e) => setDispatchForm({ ...dispatchForm, status: e.target.value as any })}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-semibold"
                    >
                      <option value="Confirmed">Confirmed</option>
                      <option value="Processing">Processing / Quality Check</option>
                      <option value="In Transit">In Transit</option>
                      <option value="Delivered">Delivered (Release Escrow)</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Vehicle Plate Number</label>
                    <input
                      type="text"
                      value={dispatchForm.vehicleNumber}
                      onChange={(e) => setDispatchForm({ ...dispatchForm, vehicleNumber: e.target.value })}
                      placeholder="e.g. MH-15-EG-8821"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Driver Name</label>
                      <input
                        type="text"
                        value={dispatchForm.driverName}
                        onChange={(e) => setDispatchForm({ ...dispatchForm, driverName: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Driver Contact</label>
                      <input
                        type="text"
                        value={dispatchForm.driverPhone}
                        onChange={(e) => setDispatchForm({ ...dispatchForm, driverPhone: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setDispatchOrderModal(null)}
                    className="px-4 py-2 border border-slate-300 rounded-xl text-slate-700 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl"
                  >
                    {isLoading ? 'Saving...' : 'Confirm Dispatch'}
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 text-[11px] uppercase tracking-wider">
                  <th className="pb-3 font-semibold">Order Number & Date</th>
                  <th className="pb-3 font-semibold">Buyer Institution</th>
                  <th className="pb-3 font-semibold">Crop & Qty</th>
                  <th className="pb-3 font-semibold">Total Amount</th>
                  <th className="pb-3 font-semibold">Escrow Status</th>
                  <th className="pb-3 font-semibold">Delivery Status</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {fpoRelevantOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 font-mono font-bold text-slate-900">
                      <div>{order.orderNumber}</div>
                      <div className="text-[10px] text-slate-400 font-normal">{order.orderDate}</div>
                    </td>
                    <td className="py-3 font-medium text-slate-800">
                      <div>{order.buyerCompany || order.buyerName}</div>
                      <div className="text-[11px] text-slate-500">{order.buyerLocation}</div>
                    </td>
                    <td className="py-3">
                      <div className="font-semibold text-slate-900">{order.cropName}</div>
                      <div className="text-[11px] text-slate-500 font-mono">{order.quantity} Quintals</div>
                    </td>
                    <td className="py-3 font-mono font-bold text-emerald-800">
                      ₹{(order.totalAmount || 0).toLocaleString()}
                    </td>
                    <td className="py-3">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        {order.paymentStatus || 'Escrow Deposited'}
                      </span>
                    </td>
                    <td className="py-3">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          order.status === 'Delivered'
                            ? 'bg-emerald-100 text-emerald-800'
                            : order.status === 'In Transit'
                            ? 'bg-sky-100 text-sky-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => handleOpenDispatchModal(order)}
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-xs"
                      >
                        Manage Logistics
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 8. AI DEMAND & PRICE FORECASTING TAB */}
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
                      {(activeForecast.predictedDemandNextQuarterMT || 0).toLocaleString()} MT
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

                {/* Monthly Demand & Price Projection Curve */}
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

      {/* 9. TRANSPARENT MEMBER PAYOUT LEDGER TAB */}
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
              onClick={() => showToast('Member payout ledger statement exported to CSV successfully.')}
              className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer text-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Ledger</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl space-y-1">
              <span className="text-slate-500 text-xs">Total Disbursed This Cycle</span>
              <div className="text-2xl font-black text-emerald-800 font-mono">
                ₹{fpoStats.totalDisbursedINR.toLocaleString()}
              </div>
              <div className="text-[11px] text-emerald-700">Direct NEFT/UPI Transfers</div>
            </div>

            <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl space-y-1">
              <span className="text-slate-500 text-xs">Escrow Pending Release</span>
              <div className="text-2xl font-black text-amber-800 font-mono">
                ₹{fpoStats.escrowPendingINR.toLocaleString()}
              </div>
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
                  <th className="pb-3 font-semibold">Bank / UPI Details</th>
                  <th className="pb-3 font-semibold">Bank Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {memberFarmers.map((mf, index) => {
                  const rate = 2850;
                  const gross = (mf.aggregatedQtyQtl || 0) * rate;
                  const fpoReserve = Math.round(gross * 0.015);
                  const net = gross - fpoReserve;

                  return (
                    <tr key={index} className="hover:bg-slate-50/80">
                      <td className="py-3 font-bold text-slate-900">{mf.name}</td>
                      <td className="py-3 text-slate-600">{mf.crops}</td>
                      <td className="py-3 font-mono font-bold text-slate-800">{mf.aggregatedQtyQtl} Qtl</td>
                      <td className="py-3 font-mono text-emerald-800">₹{rate}/Qtl</td>
                      <td className="py-3 font-mono font-bold text-emerald-700">₹{net.toLocaleString()}</td>
                      <td className="py-3 text-slate-500 font-mono text-[11px]">
                        {mf.bankAccount?.upiId || `${mf.bankAccount?.bankName} (A/C ...${mf.bankAccount?.accountNumber?.slice(-4) || '1192'})`}
                      </td>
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
