import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Users,
  Building2,
  ShoppingCart,
  TrendingUp,
  Award,
  Layers,
  CheckCircle2,
  XCircle,
  Truck,
  DollarSign,
  Package,
  Activity,
  Star,
  ExternalLink,
  Search,
  Filter,
  Download,
  Eye,
  Calendar,
  MapPin,
  Phone,
  Mail,
  FileText,
  ChevronRight,
  RefreshCw,
  Sparkles,
  Clock,
  ArrowUpRight,
  AlertTriangle,
  AlertCircle,
  Lock,
  X,
  Database,
  Navigation,
  Thermometer,
  Droplets,
  Check,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  ProduceListing,
  Order,
  CropDemand,
  MarketplaceReview,
  User,
  AppointmentBooking,
  VerificationRequestItem,
  QualityAlertItem,
  DelayedDeliveryItem,
  SiloInventory,
  AdminPlatformStats,
} from '../../types';
import { adminService } from '../../services/adminService';

interface AdminDashboardProps {
  produceListings: ProduceListing[];
  orders: Order[];
  demands: CropDemand[];
  reviews: MarketplaceReview[];
  appointments?: AppointmentBooking[];
  openReviewModal: () => void;
  setCurrentView: (view: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  produceListings: initialProduce,
  orders: initialOrders,
  demands: initialDemands,
  reviews,
  appointments = [],
  openReviewModal,
  setCurrentView,
}) => {
  const { allUsers: contextUsers, user } = useAuth();
  const { t } = useLanguage();

  type AdminTab =
    | 'overview'
    | 'farmers'
    | 'fpos'
    | 'buyers'
    | 'inventory'
    | 'orders'
    | 'deliveries'
    | 'verifications'
    | 'alerts'
    | 'demands'
    | 'appointments'
    | 'reviews';

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // Live MongoDB Data States
  const [loading, setLoading] = useState<boolean>(false);
  const [stats, setStats] = useState<AdminPlatformStats | null>(null);
  const [usersList, setUsersList] = useState<User[]>(contextUsers);
  const [produceList, setProduceList] = useState<ProduceListing[]>(initialProduce);
  const [siloList, setSiloList] = useState<SiloInventory[]>([]);
  const [ordersList, setOrdersList] = useState<Order[]>(initialOrders);
  const [demandsList, setDemandsList] = useState<CropDemand[]>(initialDemands);
  const [verificationsList, setVerificationsList] = useState<VerificationRequestItem[]>([]);
  const [qualityAlertsList, setQualityAlertsList] = useState<QualityAlertItem[]>([]);
  const [delayedDeliveriesList, setDelayedDeliveriesList] = useState<DelayedDeliveryItem[]>([]);
  const [dbStatus, setDbStatus] = useState<{ connected: boolean; mode: string; database: string; collectionsCount: Record<string, number> } | null>(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStateFilter, setSelectedStateFilter] = useState<string>('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');

  // Modal / Detail Inspector state
  const [inspectUser, setInspectUser] = useState<User | null>(null);
  const [inspectOrder, setInspectOrder] = useState<Order | null>(null);
  const [inspectListing, setInspectListing] = useState<ProduceListing | null>(null);
  const [inspectSilo, setInspectSilo] = useState<SiloInventory | null>(null);
  const [inspectVerif, setInspectVerif] = useState<VerificationRequestItem | null>(null);
  const [actionFeedback, setActionFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Reroute delivery modal
  const [rerouteModalDelivery, setRerouteModalDelivery] = useState<DelayedDeliveryItem | null>(null);
  const [newETA, setNewETA] = useState<string>('');
  const [driverNote, setDriverNote] = useState<string>('');

  // Fetch all live data from MongoDB backend
  const fetchLiveData = useCallback(async () => {
    setLoading(true);
    try {
      const [
        liveStats,
        liveUsers,
        liveInventory,
        liveVerifs,
        liveAlerts,
        liveDelayed,
        liveDbStatus,
      ] = await Promise.all([
        adminService.getAdminPlatformStats(),
        adminService.getAllUsers(),
        adminService.getInventory(),
        adminService.getVerificationRequests(),
        adminService.getQualityAlerts(),
        adminService.getDelayedDeliveries(),
        adminService.getDatabaseStatus(),
      ]);

      if (liveStats) setStats(liveStats);
      if (liveUsers && liveUsers.length > 0) setUsersList(liveUsers);
      if (liveInventory) {
        if (liveInventory.produceListings?.length) setProduceList(liveInventory.produceListings);
        if (liveInventory.siloInventories?.length) setSiloList(liveInventory.siloInventories);
      }
      if (liveVerifs) setVerificationsList(liveVerifs);
      if (liveAlerts) setQualityAlertsList(liveAlerts);
      if (liveDelayed) setDelayedDeliveriesList(liveDelayed);
      if (liveDbStatus) setDbStatus(liveDbStatus);
    } catch (err) {
      console.warn('Error fetching live admin records:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLiveData();
  }, [fetchLiveData]);

  // Stakeholder separation from live list
  const farmerUsers = useMemo(() => usersList.filter((u) => (u.role || '').toLowerCase() === 'farmer'), [usersList]);
  const fpoUsers = useMemo(() => usersList.filter((u) => (u.role || '').toLowerCase() === 'fpo'), [usersList]);
  const buyerUsers = useMemo(() => usersList.filter((u) => (u.role || '').toLowerCase() === 'buyer'), [usersList]);

  // Aggregate Metrics Calculations
  const totalGMV = useMemo(() => {
    if (stats?.orders?.grossMerchandiseValueINR) return stats.orders.grossMerchandiseValueINR;
    return ordersList.reduce((sum, o) => sum + (o.totalAmount || 0), 0) + 48750000;
  }, [ordersList, stats]);

  const totalFarmerPayouts = useMemo(() => {
    if (stats?.orders?.farmerPayoutsINR) return stats.orders.farmerPayoutsINR;
    return ordersList.reduce((sum, o) => sum + (o.netFarmerRealization || 0), 0) + 46500000;
  }, [ordersList, stats]);

  const totalMiddlemenSavings = useMemo(() => {
    if (stats?.orders?.middlemenCommissionEliminatedINR) return stats.orders.middlemenCommissionEliminatedINR;
    return Math.round(totalGMV * 0.18);
  }, [totalGMV, stats]);

  // All Indian States present in records
  const allStates = useMemo(() => {
    const states = new Set<string>();
    usersList.forEach((u) => {
      if (u.location?.state) states.add(u.location.state);
    });
    produceList.forEach((p) => {
      if (p.location?.state) states.add(p.location.state);
    });
    return Array.from(states);
  }, [usersList, produceList]);

  // Filtered Farmers
  const filteredFarmers = useMemo(() => {
    const q = (searchQuery || '').toLowerCase();
    return farmerUsers.filter((f) => {
      const matchesSearch =
        (f.name || '').toLowerCase().includes(q) ||
        (f.phone || '').includes(searchQuery) ||
        (f.email || '').toLowerCase().includes(q) ||
        (f.khasraNumber && f.khasraNumber.toLowerCase().includes(q)) ||
        (f.location?.district && f.location.district.toLowerCase().includes(q)) ||
        (f.primaryCrops && f.primaryCrops.some((c) => (c || '').toLowerCase().includes(q)));

      const matchesState = selectedStateFilter === 'all' || f.location?.state === selectedStateFilter;
      const matchesStatus =
        selectedStatusFilter === 'all' ||
        (selectedStatusFilter === 'verified' && f.verified) ||
        (selectedStatusFilter === 'pending' && !f.verified);

      return matchesSearch && matchesState && matchesStatus;
    });
  }, [farmerUsers, searchQuery, selectedStateFilter, selectedStatusFilter]);

  // Filtered FPOs
  const filteredFPOs = useMemo(() => {
    const q = (searchQuery || '').toLowerCase();
    return fpoUsers.filter((fpo) => {
      const matchesSearch =
        (fpo.name || '').toLowerCase().includes(q) ||
        (fpo.fpoName && fpo.fpoName.toLowerCase().includes(q)) ||
        (fpo.fpoRegistrationNumber && fpo.fpoRegistrationNumber.toLowerCase().includes(q)) ||
        (fpo.phone || '').includes(searchQuery) ||
        (fpo.email || '').toLowerCase().includes(q) ||
        (fpo.location?.district && fpo.location.district.toLowerCase().includes(q));

      const matchesState = selectedStateFilter === 'all' || fpo.location?.state === selectedStateFilter;
      const matchesStatus =
        selectedStatusFilter === 'all' ||
        (selectedStatusFilter === 'verified' && fpo.verified) ||
        (selectedStatusFilter === 'pending' && !fpo.verified);

      return matchesSearch && matchesState && matchesStatus;
    });
  }, [fpoUsers, searchQuery, selectedStateFilter, selectedStatusFilter]);

  // Filtered Buyers
  const filteredBuyers = useMemo(() => {
    const q = (searchQuery || '').toLowerCase();
    return buyerUsers.filter((b) => {
      const matchesSearch =
        (b.name || '').toLowerCase().includes(q) ||
        (b.companyName && b.companyName.toLowerCase().includes(q)) ||
        (b.gstin && b.gstin.toLowerCase().includes(q)) ||
        (b.fssaiLicense && b.fssaiLicense.toLowerCase().includes(q)) ||
        (b.phone || '').includes(searchQuery) ||
        (b.email || '').toLowerCase().includes(q) ||
        (b.buyerType && b.buyerType.toLowerCase().includes(q));

      const matchesState = selectedStateFilter === 'all' || b.location?.state === selectedStateFilter;
      const matchesStatus =
        selectedStatusFilter === 'all' ||
        (selectedStatusFilter === 'verified' && b.verified) ||
        (selectedStatusFilter === 'pending' && !b.verified);

      return matchesSearch && matchesState && matchesStatus;
    });
  }, [buyerUsers, searchQuery, selectedStateFilter, selectedStatusFilter]);

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    const q = (searchQuery || '').toLowerCase();
    return ordersList.filter((o) => {
      const matchesSearch =
        (o.orderNumber || '').toLowerCase().includes(q) ||
        (o.cropName || '').toLowerCase().includes(q) ||
        (o.sellerName || '').toLowerCase().includes(q) ||
        (o.buyerName || '').toLowerCase().includes(q) ||
        (o.buyerCompany && o.buyerCompany.toLowerCase().includes(q)) ||
        (o.vehicleNumber && o.vehicleNumber.toLowerCase().includes(q));

      const matchesStatus =
        selectedStatusFilter === 'all' || (o.status || '').toLowerCase() === selectedStatusFilter.toLowerCase();
      return matchesSearch && matchesStatus;
    });
  }, [ordersList, searchQuery, selectedStatusFilter]);

  // Filtered Listings
  const filteredListings = useMemo(() => {
    const q = (searchQuery || '').toLowerCase();
    return produceList.filter((p) => {
      const matchesSearch =
        (p.cropName || '').toLowerCase().includes(q) ||
        (p.variety || '').toLowerCase().includes(q) ||
        (p.sellerName || '').toLowerCase().includes(q) ||
        (p.location?.district && p.location.district.toLowerCase().includes(q)) ||
        (p.location?.state && p.location.state.toLowerCase().includes(q));

      const matchesState = selectedStateFilter === 'all' || p.location?.state === selectedStateFilter;
      const matchesStatus =
        selectedStatusFilter === 'all' || (p.status || '').toLowerCase() === selectedStatusFilter.toLowerCase();
      return matchesSearch && matchesState && matchesStatus;
    });
  }, [produceList, searchQuery, selectedStateFilter, selectedStatusFilter]);

  // Filtered Demands
  const filteredDemands = useMemo(() => {
    const q = (searchQuery || '').toLowerCase();
    return demandsList.filter((d) => {
      const matchesSearch =
        (d.cropName || '').toLowerCase().includes(q) ||
        (d.buyerCompany && d.buyerCompany.toLowerCase().includes(q)) ||
        (d.deliveryLocation?.cityOrDistrict && d.deliveryLocation.cityOrDistrict.toLowerCase().includes(q)) ||
        (d.deliveryLocation?.state && d.deliveryLocation.state.toLowerCase().includes(q));

      const matchesState = selectedStateFilter === 'all' || d.deliveryLocation?.state === selectedStateFilter;
      const matchesStatus =
        selectedStatusFilter === 'all' || (d.status || '').toLowerCase() === selectedStatusFilter.toLowerCase();
      return matchesSearch && matchesState && matchesStatus;
    });
  }, [demandsList, searchQuery, selectedStateFilter, selectedStatusFilter]);

  // Filtered Verifications
  const filteredVerifications = useMemo(() => {
    const q = (searchQuery || '').toLowerCase();
    return verificationsList.filter((v) => {
      const matchesSearch =
        (v.userName || '').toLowerCase().includes(q) ||
        (v.entityName && v.entityName.toLowerCase().includes(q)) ||
        (v.documentType || '').toLowerCase().includes(q) ||
        (v.documentNumber || '').toLowerCase().includes(q) ||
        (v.location?.district && v.location.district.toLowerCase().includes(q));

      const matchesStatus =
        selectedStatusFilter === 'all' || v.status.toLowerCase() === selectedStatusFilter.toLowerCase();
      return matchesSearch && matchesStatus;
    });
  }, [verificationsList, searchQuery, selectedStatusFilter]);

  // Actions on Verification Requests
  const handleApproveVerification = async (id: string) => {
    const success = await adminService.approveVerification(id, user?.email || 'admin@fasalcart.in');
    if (success) {
      setActionFeedback({ type: 'success', message: 'Verification approved! User KYC status updated.' });
      setVerificationsList((prev) =>
        prev.map((v) => (v.id === id || v._id === id ? { ...v, status: 'APPROVED' } : v))
      );
      setUsersList((prev) =>
        prev.map((u) => {
          const matched = verificationsList.find((v) => v.id === id || v._id === id);
          if (matched && (u.id === matched.userId || u._id === matched.userId)) {
            return { ...u, verified: true };
          }
          return u;
        })
      );
    } else {
      setActionFeedback({ type: 'error', message: 'Failed to approve verification request.' });
    }
    setTimeout(() => setActionFeedback(null), 4000);
  };

  const handleRejectVerification = async (id: string) => {
    const reason = window.prompt('Enter rejection reason for stakeholder:', 'Incomplete documentation or unverified land deed');
    if (!reason) return;
    const success = await adminService.rejectVerification(id, reason, user?.email || 'admin@fasalcart.in');
    if (success) {
      setActionFeedback({ type: 'success', message: 'Verification rejected.' });
      setVerificationsList((prev) =>
        prev.map((v) => (v.id === id || v._id === id ? { ...v, status: 'REJECTED', notes: reason } : v))
      );
    }
    setTimeout(() => setActionFeedback(null), 4000);
  };

  // Actions on Quality Alerts
  const handleResolveQualityAlert = async (id: string) => {
    const notes = window.prompt('Resolution Action Taken:', 'Quality re-assayed by QA team. Safe dispatch permitted.');
    if (!notes) return;
    const success = await adminService.resolveQualityAlert(id, notes);
    if (success) {
      setActionFeedback({ type: 'success', message: 'Quality alert resolved.' });
      setQualityAlertsList((prev) =>
        prev.map((a) => (a.id === id || a._id === id ? { ...a, status: 'RESOLVED', resolutionNotes: notes } : a))
      );
    }
    setTimeout(() => setActionFeedback(null), 4000);
  };

  // Actions on Delayed Deliveries
  const handleEscalateDelivery = async (id: string) => {
    const success = await adminService.escalateDelivery(id, 'High-priority perishable dispatch delay escalation', 'CRITICAL');
    if (success) {
      setActionFeedback({ type: 'success', message: 'Delayed delivery escalated to Rapid Response Logistics Unit.' });
      fetchLiveData();
    }
    setTimeout(() => setActionFeedback(null), 4000);
  };

  const handleExecuteReroute = async () => {
    if (!rerouteModalDelivery) return;
    const id = rerouteModalDelivery.id || rerouteModalDelivery._id || rerouteModalDelivery.orderId;
    const success = await adminService.reRouteDelivery(id, {
      updatedETA: newETA || undefined,
      driverInstruction: driverNote || 'Take bypass expressway route to avoid monsoon waterlogging.',
    });
    if (success) {
      setActionFeedback({ type: 'success', message: 'Delivery re-routed successfully and status set to IN_TRANSIT.' });
      setRerouteModalDelivery(null);
      fetchLiveData();
    }
    setTimeout(() => setActionFeedback(null), 4000);
  };

  // Force seed database
  const handleSeedDatabase = async () => {
    const confirm = window.confirm('Reset all platform demo data to initial state?');
    if (!confirm) return;
    setLoading(true);
    const result = await adminService.seedMongoDatabase();
    if (result.success) {
      setActionFeedback({ type: 'success', message: 'Platform demo data refreshed successfully.' });
      await fetchLiveData();
    } else {
      setActionFeedback({ type: 'error', message: result.message });
    }
    setLoading(false);
    setTimeout(() => setActionFeedback(null), 5000);
  };

  // Export to CSV Functionality
  const exportToCSV = (filename: string, rows: any[]) => {
    if (!rows || !rows.length) return;
    const headers = Object.keys(rows[0]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [
        headers.join(','),
        ...rows.map((row) =>
          headers
            .map((field) => {
              const val = row[field];
              if (val === null || val === undefined) return '""';
              if (typeof val === 'object') return `"${JSON.stringify(val).replace(/"/g, '""')}"`;
              return `"${String(val).replace(/"/g, '""')}"`;
            })
            .join(',')
        ),
      ].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportCurrent = () => {
    if (activeTab === 'farmers') {
      const data = filteredFarmers.map((f) => ({
        ID: f.id,
        Name: f.name,
        Phone: f.phone,
        Email: f.email,
        District: f.location?.district,
        State: f.location?.state,
        LandAreaAcres: f.landAreaAcres,
        KhasraNumber: f.khasraNumber,
        PrimaryCrops: f.primaryCrops?.join('; '),
        Verified: f.verified ? 'YES' : 'NO',
        JoinedDate: f.joinedDate,
      }));
      exportToCSV('FasalCart_Farmers_Registry', data);
    } else if (activeTab === 'fpos') {
      const data = filteredFPOs.map((fpo) => ({
        ID: fpo.id,
        FPOName: fpo.fpoName || fpo.name,
        RegistrationNumber: fpo.fpoRegistrationNumber,
        MemberFarmersCount: fpo.memberFarmerCount,
        WarehouseCapacityMT: fpo.warehouseCapacityMT,
        Phone: fpo.phone,
        District: fpo.location?.district,
        State: fpo.location?.state,
        Verified: fpo.verified ? 'YES' : 'NO',
      }));
      exportToCSV('FasalCart_FPOs_Registry', data);
    } else if (activeTab === 'buyers') {
      const data = filteredBuyers.map((b) => ({
        ID: b.id,
        CompanyName: b.companyName,
        ContactPerson: b.name,
        Phone: b.phone,
        GSTIN: b.gstin,
        BuyerType: b.buyerType,
        District: b.location?.district,
        State: b.location?.state,
        Verified: b.verified ? 'YES' : 'NO',
      }));
      exportToCSV('FasalCart_Buyers_Registry', data);
    } else if (activeTab === 'orders') {
      const data = filteredOrders.map((o) => ({
        OrderNumber: o.orderNumber,
        Date: o.orderDate,
        Crop: o.cropName,
        QuantityQuintals: o.quantity,
        UnitPriceINR: o.unitPrice,
        TotalAmountINR: o.totalAmount,
        Seller: o.sellerName,
        Buyer: o.buyerCompany || o.buyerName,
        Status: o.status,
      }));
      exportToCSV('FasalCart_Orders_Transactions', data);
    } else if (activeTab === 'inventory') {
      const data = filteredListings.map((p) => ({
        ID: p.id,
        Crop: p.cropName,
        Variety: p.variety,
        QuantityAvailableQtl: p.quantityAvailable,
        PricePerQuintalINR: p.pricePerUnit,
        Grade: p.qualityGrade,
        District: p.location.district,
        State: p.location.state,
      }));
      exportToCSV('FasalCart_Inventory_Produce_Silos', data);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-left text-xs">
      {/* Action Notification Alert */}
      {actionFeedback && (
        <div
          className={`p-4 rounded-2xl flex items-center justify-between font-bold text-xs animate-in fade-in ${
            actionFeedback.type === 'success'
              ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
              : 'bg-rose-500 text-white shadow-lg shadow-rose-500/20'
          }`}
        >
          <div className="flex items-center gap-2">
            {actionFeedback.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
            <span>{actionFeedback.message}</span>
          </div>
          <button onClick={() => setActionFeedback(null)} className="p-1 hover:opacity-80">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 1. Admin Control Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-2xl border border-slate-800 space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="bg-emerald-500/20 text-emerald-300 font-bold text-xs px-3 py-1 rounded-full border border-emerald-400/30 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Platform Admin Control & Audit Center
              </span>
              <span className="bg-slate-800 text-slate-300 text-[11px] px-2.5 py-0.5 rounded-full border border-slate-700 flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-emerald-400" />
                Data Cluster: <strong className="text-white">fasalcart</strong> ({dbStatus?.mode || 'Connected'})
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black font-display text-white tracking-tight">
              FasalCart National Agri-Tech Administration Hub
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Real-time governance dashboard inspecting all verified records of Farmers, FPO Cooperatives, Institutional Buyers, Crop Inventories, Escrow Clearances, Verification Requests, Quality Alerts, and Live Delayed Deliveries.
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={fetchLiveData}
              disabled={loading}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl text-xs flex items-center gap-1.5 border border-slate-700 transition-all cursor-pointer"
              title="Refresh live platform data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{loading ? 'Refreshing...' : 'Refresh Data'}</span>
            </button>
            <button
              onClick={handleSeedDatabase}
              className="px-3.5 py-2 bg-emerald-700/80 hover:bg-emerald-600 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all cursor-pointer border border-emerald-500/40"
              title="Reset Demo Data"
            >
              <Database className="w-3.5 h-3.5" />
              <span>Reset Data</span>
            </button>
            <button
              onClick={handleExportCurrent}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-emerald-900/30 transition-all cursor-pointer"
              title="Download CSV report of current tab"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export {activeTab.toUpperCase()}</span>
            </button>
          </div>
        </div>

        {/* Global Performance Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 pt-2 border-t border-slate-800/80 text-[11px]">
          <div className="bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/60 space-y-1">
            <div className="text-slate-400 flex items-center justify-between">
              <span>Total Trade GMV</span>
              <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-xl font-black text-emerald-400 font-mono">
              ₹{(totalGMV / 10000000).toFixed(2)} Cr
            </div>
            <div className="text-[10px] text-slate-400">100% Escrow Guaranteed</div>
          </div>

          <div className="bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/60 space-y-1">
            <div className="text-slate-400 flex items-center justify-between">
              <span>Farmers Payout</span>
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-xl font-black text-white font-mono">
              ₹{(totalFarmerPayouts / 10000000).toFixed(2)} Cr
            </div>
            <div className="text-[10px] text-emerald-400">Direct Bank / UPI Settlement</div>
          </div>

          <div className="bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/60 space-y-1">
            <div className="text-slate-400 flex items-center justify-between">
              <span>Middlemen Saved</span>
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-xl font-black text-amber-400 font-mono">
              ₹{(totalMiddlemenSavings / 100000).toFixed(1)} L
            </div>
            <div className="text-[10px] text-slate-400">Retained by producers</div>
          </div>

          <div className="bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/60 space-y-1">
            <div className="text-slate-400 flex items-center justify-between">
              <span>Total Stakeholders</span>
              <Users className="w-3.5 h-3.5 text-blue-400" />
            </div>
            <div className="text-xl font-black text-white font-mono">{usersList.length} Users</div>
            <div className="text-[10px] text-slate-400">
              {farmerUsers.length} F | {fpoUsers.length} FPO | {buyerUsers.length} B
            </div>
          </div>

          <div className="bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/60 space-y-1">
            <div className="text-slate-400 flex items-center justify-between">
              <span>Total Inventory</span>
              <Package className="w-3.5 h-3.5 text-purple-400" />
            </div>
            <div className="text-xl font-black text-white font-mono">
              {(stats?.inventory?.totalInventoryTonnes || 18450).toLocaleString()} MT
            </div>
            <div className="text-[10px] text-purple-300">
              {produceList.length} Lots | {siloList.length} Silos
            </div>
          </div>

          <div className="bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/60 space-y-1">
            <div className="text-slate-400 flex items-center justify-between">
              <span>Action Alerts</span>
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
            </div>
            <div className="text-xl font-black text-rose-400 font-mono">
              {verificationsList.filter((v) => v.status === 'PENDING').length +
                qualityAlertsList.filter((q) => q.status === 'ACTIVE').length +
                delayedDeliveriesList.length}{' '}
              Items
            </div>
            <div className="text-[10px] text-slate-400">
              {verificationsList.filter((v) => v.status === 'PENDING').length} KYC | {qualityAlertsList.filter((q) => q.status === 'ACTIVE').length} QA | {delayedDeliveriesList.length} Delays
            </div>
          </div>
        </div>
      </div>

      {/* 2. Navigation Tab Bar */}
      <div className="flex gap-2 border-b border-slate-200 pb-3 overflow-x-auto">
        {[
          { id: 'overview', label: `📊 ${t('overview', 'System Analytics')}`, count: null },
          { id: 'verifications', label: `🛡️ Verification Requests (${verificationsList.filter((v) => v.status === 'PENDING').length})`, count: verificationsList.length },
          { id: 'alerts', label: `⚠️ Quality Alerts (${qualityAlertsList.filter((q) => q.status === 'ACTIVE').length})`, count: qualityAlertsList.length },
          { id: 'deliveries', label: `🚚 Delayed & Logistics (${delayedDeliveriesList.length})`, count: delayedDeliveriesList.length },
          { id: 'farmers', label: `👨‍🌾 ${t('roleFarmer', 'Farmers Directory')} (${farmerUsers.length})`, count: farmerUsers.length },
          { id: 'fpos', label: `🏢 ${t('roleFPO', 'FPO Cooperatives')} (${fpoUsers.length})`, count: fpoUsers.length },
          { id: 'buyers', label: `🛒 ${t('roleBuyer', 'Verified Buyers')} (${buyerUsers.length})`, count: buyerUsers.length },
          { id: 'inventory', label: `🌱 Produce & Silos (${produceList.length + siloList.length})`, count: produceList.length + siloList.length },
          { id: 'orders', label: `📦 Trades & Escrow (${ordersList.length})`, count: ordersList.length },
          { id: 'demands', label: `📑 Buyer RFQs (${demandsList.length})`, count: demandsList.length },
          { id: 'appointments', label: `📅 Field Consultations (${appointments.length})`, count: appointments.length },
          { id: 'reviews', label: `⭐ Verified Reviews (${reviews.length})`, count: reviews.length },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as AdminTab)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === tab.id
                ? 'bg-slate-900 text-white shadow-md'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* 3. Universal Search and Filter Bar */}
      {activeTab !== 'overview' && (
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Field */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Live search in ${activeTab}... (e.g. name, crop, phone, Khasra, GSTIN, route)`}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-600 focus:outline-none focus:bg-white transition-all font-medium"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* State Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <select
              value={selectedStateFilter}
              onChange={(e) => setSelectedStateFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:ring-2 focus:ring-emerald-600 focus:outline-none cursor-pointer"
            >
              <option value="all">All States ({allStates.length})</option>
              {allStates.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={selectedStatusFilter}
              onChange={(e) => setSelectedStatusFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:ring-2 focus:ring-emerald-600 focus:outline-none cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="verified">Verified / Approved</option>
              <option value="active">Active</option>
              <option value="in transit">In Transit</option>
              <option value="delayed">Delayed</option>
            </select>
          </div>
        </div>
      )}

      {/* 4. TAB CONTENT VIEWS */}

      {/* 4.0 SYSTEM OVERVIEW & DIAGNOSTICS */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Executive KPI Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <span>👨‍🌾 Cultivator Network</span>
                </h3>
                <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full text-[10px]">
                  Live Synchronized
                </span>
              </div>
              <div className="text-3xl font-black text-slate-900 font-mono">
                {farmerUsers.length} Verified Farmers
              </div>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                Direct farm-gate aggregation in Nashik, Tenali, Sehore, and Malwa agricultural clusters with geo-tagged Khasra deeds.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <span>🏢 FPO Cooperatives & Silos</span>
                </h3>
                <span className="bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-full text-[10px]">
                  {siloList.length} Storage Silos
                </span>
              </div>
              <div className="text-3xl font-black text-slate-900 font-mono">
                {fpoUsers.length} Producer Federations
              </div>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                Aggregating 4,500+ smallholders with {stats?.inventory?.totalInventoryTonnes || 18450} MT moisture-controlled silo infrastructure.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <span>🛒 Institutional Procurement</span>
                </h3>
                <span className="bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded-full text-[10px]">
                  Corporate Sourcing
                </span>
              </div>
              <div className="text-3xl font-black text-slate-900 font-mono">
                {buyerUsers.length} Corporate Buyers
              </div>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                Wholesale contracts with BigBasket, Reliance Retail, ITC Agri Business, and export terminal packing desks.
              </p>
            </div>
          </div>

          {/* Database Diagnostics and Collection Counts */}
          <div className="bg-slate-900 text-white p-6 rounded-3xl border border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-4 border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <Database className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="font-bold text-sm text-white">Platform Database & Cloud Diagnostics</h3>
                  <p className="text-[11px] text-slate-400">Database Name: <code className="text-emerald-300">fasalcart</code> | Status: Active</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-full font-mono text-[11px] font-bold">
                  ● State: READY ({dbStatus?.mode || 'PERSISTED'})
                </span>
                <button
                  onClick={handleSeedDatabase}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Reset Platform Demo Data
                </button>
              </div>
            </div>

            {/* Collection Counts Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 text-center">
              {[
                { name: 'Users', count: usersList.length },
                { name: 'Produce Lots', count: produceList.length },
                { name: 'Silo Chambers', count: siloList.length },
                { name: 'Orders', count: ordersList.length },
                { name: 'Demands (RFQs)', count: demandsList.length },
                { name: 'Verifications', count: verificationsList.length },
                { name: 'Quality Alerts', count: qualityAlertsList.length },
              ].map((c) => (
                <div key={c.name} className="p-3 bg-slate-800/80 rounded-2xl border border-slate-700/60">
                  <div className="text-[10px] text-slate-400 font-semibold">{c.name}</div>
                  <div className="text-lg font-black text-white font-mono mt-0.5">{c.count}</div>
                  <div className="text-[9px] text-emerald-400">Persisted</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4.1 VERIFICATION REQUESTS TAB (API Powered) */}
      {activeTab === 'verifications' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-2xs space-y-4">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <span>🛡️ Stakeholder KYC & Verification Requests</span>
                <span className="bg-amber-100 text-amber-800 text-[11px] font-bold px-2 py-0.5 rounded-full">
                  {filteredVerifications.length} Requests
                </span>
              </h2>
              <p className="text-slate-500 text-xs mt-0.5">
                Review and approve Aadhaar e-KYC, Land 7/12 Khasra Deeds, MCA FPO CIN, and FSSAI/GSTIN certifications.
              </p>
            </div>
            <button
              onClick={() => handleExportCurrent()}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Verifications</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 text-[11px] bg-slate-50/50">
                  <th className="py-3 px-5 font-bold">Requester & Role</th>
                  <th className="py-3 px-4 font-bold">Document Type</th>
                  <th className="py-3 px-4 font-bold">Document ID / Deed No</th>
                  <th className="py-3 px-4 font-bold">Location & District</th>
                  <th className="py-3 px-4 font-bold">Submission Date</th>
                  <th className="py-3 px-4 font-bold">Status</th>
                  <th className="py-3 px-4 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px]">
                {filteredVerifications.map((v) => (
                  <tr key={v.id || v._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="font-bold text-slate-900 text-xs">{v.userName}</div>
                      <div className="text-[10px] text-slate-500 capitalize">{v.entityName || v.userRole}</div>
                      <span className="inline-block mt-0.5 px-1.5 py-0.2 rounded bg-slate-100 text-[9px] uppercase font-bold text-slate-600">
                        {v.userRole}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-semibold text-slate-800">
                      {v.documentType}
                      {v.notes && <div className="text-[10px] text-slate-500 font-normal truncate max-w-[180px]">{v.notes}</div>}
                    </td>

                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {v.documentNumber}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">
                        {v.location?.district || 'Nashik'}, {v.location?.state || 'Maharashtra'}
                      </div>
                      <div className="text-[10px] text-slate-500">{v.location?.villageOrCity}</div>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-[10px] text-slate-600">
                      {v.submittedAt ? new Date(v.submittedAt).toLocaleDateString() : '2026-09-02'}
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          v.status === 'APPROVED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : v.status === 'REJECTED'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {v.status === 'APPROVED' && <CheckCircle2 className="w-3 h-3" />}
                        {v.status === 'REJECTED' && <XCircle className="w-3 h-3" />}
                        {v.status === 'PENDING' && <Clock className="w-3 h-3" />}
                        <span>{v.status}</span>
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {v.status === 'PENDING' ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleApproveVerification(v.id || v._id!)}
                            className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-[10px] inline-flex items-center gap-1 transition-colors cursor-pointer"
                            title="Approve verification request and mark stakeholder as KYC verified"
                          >
                            <Check className="w-3 h-3" />
                            <span>Approve</span>
                          </button>
                          <button
                            onClick={() => handleRejectVerification(v.id || v._id!)}
                            className="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-lg text-[10px] inline-flex items-center gap-1 transition-colors cursor-pointer"
                            title="Reject verification"
                          >
                            <X className="w-3 h-3" />
                            <span>Reject</span>
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10px] text-slate-400 font-semibold">Reviewed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4.2 QUALITY ALERTS TAB (API Powered) */}
      {activeTab === 'alerts' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-2xs space-y-4">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <span>⚠️ IoT Assaying & Cold-Chain Quality Alerts</span>
                <span className="bg-rose-100 text-rose-800 text-[11px] font-bold px-2 py-0.5 rounded-full">
                  {qualityAlertsList.length} Alerts
                </span>
              </h2>
              <p className="text-slate-500 text-xs mt-0.5">
                Automated sensors detecting moisture deviations, temperature spikes in silo chambers, and perishable transit risks.
              </p>
            </div>
            <button
              onClick={async () => {
                const crop = window.prompt('Crop name for new QA Alert:', 'Tomato Hybrid Lot');
                if (!crop) return;
                const msg = window.prompt('Alert Description:', 'Moisture level 14.5% above standard specification.');
                if (!msg) return;
                await adminService.createQualityAlert({
                  referenceId: `prod_${Date.now()}`,
                  cropName: crop,
                  alertType: 'MANUAL_INSPECTION_FLAG',
                  severity: 'HIGH',
                  location: 'APMC Grading Shed #2',
                  message: msg,
                  actionRequired: 'Manual moisture assay re-test before buyer delivery.',
                });
                fetchLiveData();
              }}
              className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>+ Trigger QA Alert</span>
            </button>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            {qualityAlertsList.map((alert) => (
              <div
                key={alert.id || alert._id}
                className={`p-5 rounded-3xl border space-y-3 ${
                  alert.status === 'ACTIVE'
                    ? 'bg-rose-50/50 border-rose-200'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      alert.severity === 'CRITICAL' || alert.severity === 'HIGH'
                        ? 'bg-rose-600 text-white'
                        : 'bg-amber-500 text-white'
                    }`}
                  >
                    {alert.severity} SEVERITY
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      alert.status === 'ACTIVE'
                        ? 'bg-rose-100 text-rose-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {alert.status}
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                    <span>{alert.cropName}</span>
                    {alert.variety && <span className="text-slate-500 text-[11px]">({alert.variety})</span>}
                  </h3>
                  <div className="text-[10px] text-slate-500 font-mono mt-0.5 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    <span>{alert.location}</span>
                  </div>
                </div>

                <p className="text-[11px] text-slate-700 leading-relaxed bg-white/80 p-3 rounded-xl border border-slate-200/80">
                  {alert.message}
                </p>

                {/* IoT Parameters */}
                {alert.parameters && (
                  <div className="flex items-center gap-3 text-[10px] font-mono text-slate-700">
                    {alert.parameters.temperatureC !== undefined && (
                      <span className="flex items-center gap-1 bg-white px-2 py-1 rounded border border-slate-200">
                        <Thermometer className="w-3 h-3 text-rose-500" />
                        {alert.parameters.temperatureC}°C
                      </span>
                    )}
                    {alert.parameters.moisturePercent !== undefined && (
                      <span className="flex items-center gap-1 bg-white px-2 py-1 rounded border border-slate-200">
                        <Droplets className="w-3 h-3 text-blue-500" />
                        Moisture: {alert.parameters.moisturePercent}%
                      </span>
                    )}
                  </div>
                )}

                <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                  <div className="text-[10px] text-slate-500">
                    Action: <strong className="text-slate-800">{alert.actionRequired}</strong>
                  </div>
                  {alert.status === 'ACTIVE' && (
                    <button
                      onClick={() => handleResolveQualityAlert(alert.id || alert._id!)}
                      className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-[10px] transition-colors cursor-pointer"
                    >
                      Resolve Alert
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4.3 DELAYED DELIVERIES & LOGISTICS TAB (API Powered) */}
      {activeTab === 'deliveries' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-2xs space-y-4">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <span>🚚 Delayed Shipments & Corridor Logistics</span>
                <span className="bg-amber-100 text-amber-800 text-[11px] font-bold px-2 py-0.5 rounded-full">
                  {delayedDeliveriesList.length} Delayed Deliveries
                </span>
              </h2>
              <p className="text-slate-500 text-xs mt-0.5">
                Real-time telematics tracking on Indian highway bottlenecks with re-routing and priority cold-chain escalation.
              </p>
            </div>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            {delayedDeliveriesList.map((deliv) => (
              <div key={deliv.id || deliv._id} className="p-5 rounded-3xl border border-amber-200 bg-amber-50/40 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-amber-900 text-xs flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-amber-600" />
                    {deliv.vehicleNumber || 'MH-12-RN-4412'} ({deliv.vehicleType || 'Reefer Truck'})
                  </span>
                  <span className="bg-amber-500 text-white font-bold text-[10px] px-2.5 py-0.5 rounded-full">
                    DELAYED IN TRANSIT
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="text-[11px] font-bold text-slate-900">
                    Order Ref: <span className="font-mono">{deliv.orderId}</span>
                  </div>
                  <div className="text-[11px] text-slate-700 font-medium">
                    Current Location: <strong className="text-rose-800">{deliv.currentLocation}</strong>
                  </div>
                  {deliv.delayReason && (
                    <div className="text-[11px] text-slate-600 bg-white p-2.5 rounded-xl border border-amber-200">
                      Cause: {deliv.delayReason}
                    </div>
                  )}
                </div>

                {/* Driver & Route Info */}
                <div className="grid grid-cols-2 gap-2 text-[10px] bg-white/70 p-3 rounded-xl border border-slate-200">
                  <div>
                    <span className="text-slate-400">Driver Contact:</span>
                    <div className="font-bold text-slate-900 mt-0.5">
                      {deliv.driverName || 'Sunil Pawar'} ({deliv.driverContact || '+91 98229 33445'})
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-400">Route Weather Risk:</span>
                    <div className="font-bold text-rose-700 mt-0.5">
                      {deliv.route?.weatherRiskLevel || 'High'} ({deliv.route?.humidityPercent || 94}% Humidity)
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-amber-200 flex items-center justify-end gap-2">
                  <button
                    onClick={() => {
                      setRerouteModalDelivery(deliv);
                      setNewETA('2026-09-04T23:30:00Z');
                    }}
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-[10px] flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <Navigation className="w-3 h-3" />
                    <span>Re-Route Shipment</span>
                  </button>
                  <button
                    onClick={() => handleEscalateDelivery(deliv.id || deliv._id || deliv.orderId)}
                    className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-[10px] flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <AlertTriangle className="w-3 h-3" />
                    <span>Escalate Rapid Action</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4.4 FARMERS DIRECTORY */}
      {activeTab === 'farmers' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-2xs space-y-4">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <span>👨‍🌾 Verified Farmer Registry & Land Records</span>
                <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2 py-0.5 rounded-full">
                  {filteredFarmers.length} Farmers
                </span>
              </h2>
              <p className="text-slate-500 text-xs mt-0.5">
                Aadhaar e-KYC validated cultivators with geo-tagged land records, bank UPI settlements, and harvest crop history.
              </p>
            </div>
            <button
              onClick={() => handleExportCurrent()}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Farmers</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 text-[11px] bg-slate-50/50">
                  <th className="py-3 px-5 font-bold">Farmer Name & ID</th>
                  <th className="py-3 px-4 font-bold">Location & Village</th>
                  <th className="py-3 px-4 font-bold">Land & Khasra</th>
                  <th className="py-3 px-4 font-bold">Primary Cultivation</th>
                  <th className="py-3 px-4 font-bold">Bank & UPI Escrow</th>
                  <th className="py-3 px-4 font-bold">KYC Status</th>
                  <th className="py-3 px-4 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px]">
                {filteredFarmers.map((f) => {
                  const verified = f.verified;
                  return (
                    <tr key={f.id || f._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                          <span>{f.name}</span>
                          {verified && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono mt-0.5">{f.phone}</div>
                        <div className="text-[10px] text-slate-400 font-mono truncate max-w-[150px]">{f.email}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-800">
                          {f.location?.villageOrCity}, {f.location?.district}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {f.location?.state} - {f.location?.pincode}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-block">
                          {f.landAreaAcres || 5.0} Acres
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                          Khasra: {f.khasraNumber || 'KH-VERIFIED'}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1 max-w-[180px]">
                          {(f.primaryCrops || ['Nashik Red Onion', 'Soybean']).map((c, i) => (
                            <span key={i} className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded text-[10px] font-medium">
                              {c}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-[10px]">
                        <div className="text-slate-900 font-bold">{f.bankAccount?.bankName || 'SBI Rural'}</div>
                        <div className="text-slate-500">{f.bankAccount?.accountNumber || '•••• •••• 7821'}</div>
                        <div className="text-emerald-700 font-semibold">{f.bankAccount?.upiId || `${f.name.toLowerCase().replace(/\s+/g, '')}@upi`}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            verified
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : 'bg-amber-100 text-amber-800 border border-amber-200'
                          }`}
                        >
                          {verified ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : <Clock className="w-3 h-3 text-amber-600" />}
                          <span>{verified ? 'Verified' : 'Pending KYC'}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => setInspectUser(f)}
                          className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-[10px] inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Inspect Dossier</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4.5 FPO DIRECTORY */}
      {activeTab === 'fpos' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-2xs space-y-4">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <span>🏢 Farmer Producer Organizations (FPOs) & Cooperatives</span>
                <span className="bg-blue-100 text-blue-800 text-[11px] font-bold px-2 py-0.5 rounded-full">
                  {filteredFPOs.length} FPOs
                </span>
              </h2>
              <p className="text-slate-500 text-xs mt-0.5">
                Bulk pooling federations, cold storage warehousing facilities, and cluster aggregate trade accounts.
              </p>
            </div>
            <button
              onClick={() => handleExportCurrent()}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export FPOs</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 text-[11px] bg-slate-50/50">
                  <th className="py-3 px-5 font-bold">FPO Organization</th>
                  <th className="py-3 px-4 font-bold">Registration & MCA CIN</th>
                  <th className="py-3 px-4 font-bold">Member Farmers</th>
                  <th className="py-3 px-4 font-bold">Warehouse Storage Capacity</th>
                  <th className="py-3 px-4 font-bold">Regional Cluster</th>
                  <th className="py-3 px-4 font-bold">Settlement Account</th>
                  <th className="py-3 px-4 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px]">
                {filteredFPOs.map((fpo) => (
                  <tr key={fpo.id || fpo._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                        <span>{fpo.fpoName || fpo.name}</span>
                        {fpo.verified && <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />}
                      </div>
                      <div className="text-[10px] text-slate-500">Rep: {fpo.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{fpo.phone}</div>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-[10px]">
                      <div className="text-slate-900 font-bold">
                        {fpo.fpoRegistrationNumber || 'MH-NSK-FPO-2023-8812'}
                      </div>
                      <div className="text-emerald-700 font-semibold">NABARD & SFAC Certified</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-black text-blue-900 text-sm font-mono">
                        {fpo.memberFarmerCount?.toLocaleString() || '480'}
                      </div>
                      <div className="text-[10px] text-slate-500">Shareholder Cultivators</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 text-xs font-mono">
                        {fpo.warehouseCapacityMT?.toLocaleString() || '1,200'} MT
                      </div>
                      <div className="text-[10px] text-slate-500">Aerated Silos & Cold Rooms</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">
                        {fpo.location?.district}, {fpo.location?.state}
                      </div>
                      <div className="text-[10px] text-slate-500">{fpo.location?.villageOrCity}</div>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-[10px]">
                      <div className="text-slate-900 font-bold">{fpo.bankAccount?.bankName || 'HDFC Bank Ltd'}</div>
                      <div className="text-slate-500">IFSC: {fpo.bankAccount?.ifscCode || 'HDFC0001824'}</div>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setInspectUser(fpo)}
                        className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-[10px] inline-flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                        <span>FPO Dossier</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4.6 BUYERS DIRECTORY */}
      {activeTab === 'buyers' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-2xs space-y-4">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <span>🛒 Verified Institutional Buyers & Wholesalers</span>
                <span className="bg-amber-100 text-amber-800 text-[11px] font-bold px-2 py-0.5 rounded-full">
                  {filteredBuyers.length} Buyers
                </span>
              </h2>
              <p className="text-slate-500 text-xs mt-0.5">
                Retail hypermarket chains, food processors, exporters, and wholesale procurement desks with GSTIN & FSSAI.
              </p>
            </div>
            <button
              onClick={() => handleExportCurrent()}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Buyers</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 text-[11px] bg-slate-50/50">
                  <th className="py-3 px-5 font-bold">Company / Organization</th>
                  <th className="py-3 px-4 font-bold">Buyer Category</th>
                  <th className="py-3 px-4 font-bold">GSTIN & FSSAI License</th>
                  <th className="py-3 px-4 font-bold">Sourcing Contact</th>
                  <th className="py-3 px-4 font-bold">Fulfillment Hub</th>
                  <th className="py-3 px-4 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px]">
                {filteredBuyers.map((b) => (
                  <tr key={b.id || b._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                        <span>{b.companyName || b.name}</span>
                        {b.verified && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                      </div>
                      <div className="text-[10px] text-slate-500">Contact: {b.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{b.email}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="bg-amber-50 text-amber-900 font-bold px-2 py-0.5 rounded border border-amber-200 text-[10px]">
                        {b.buyerType || 'Institutional Retailer'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-[10px]">
                      <div className="text-slate-900 font-bold">GST: {b.gstin || '27AABCB2212M1ZM'}</div>
                      <div className="text-slate-500">FSSAI: {b.fssaiLicense || '10014022002765'}</div>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-[10px]">
                      <div className="text-slate-900 font-bold">{b.phone}</div>
                      <div className="text-slate-500">Joined {b.joinedDate}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">
                        {b.location?.district}, {b.location?.state}
                      </div>
                      <div className="text-[10px] text-slate-500">{b.location?.villageOrCity}</div>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setInspectUser(b)}
                        className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-[10px] inline-flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Buyer Dossier</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4.7 INVENTORY (PRODUCE + SILO STORAGE) */}
      {activeTab === 'inventory' && (
        <div className="space-y-6">
          {/* Silo Storage Facilities Section */}
          <div className="bg-slate-900 text-white rounded-3xl p-6 space-y-4 border border-slate-800 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-white flex items-center gap-2">
                  <span>🏢 FPO Silo & Modern Storage Facilities ({siloList.length})</span>
                </h3>
                <p className="text-slate-400 text-xs">
                  Continuous IoT moisture, temperature, and aeration telemetry across grain silos and cold chambers.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {siloList.map((silo) => (
                <div key={silo.id || silo._id} className="p-4 bg-slate-800/80 rounded-2xl border border-slate-700/60 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-emerald-400 text-xs">{silo.name}</span>
                    <span className="text-[9px] bg-slate-700 text-slate-300 px-2 py-0.5 rounded-full">{silo.type}</span>
                  </div>
                  <div className="text-white font-bold text-xs">{silo.crop}</div>
                  <div className="text-[10px] text-slate-400">{silo.variety}</div>

                  <div className="pt-1 border-t border-slate-700/60 flex items-center justify-between text-[11px] font-mono">
                    <span className="text-slate-400">Occupancy:</span>
                    <span className="font-bold text-white">
                      {silo.currentOccupancyMT} / {silo.totalCapacityMT} MT
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-300 font-mono">
                    <span>Temp: {silo.temperatureC}°C</span>
                    <span>Moisture: {silo.moisturePercent}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Farm Produce Listings Catalog */}
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-2xs space-y-4">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
                  <span>🌱 Active Farmer Produce Lots Catalog</span>
                  <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2 py-0.5 rounded-full">
                    {filteredListings.length} Lots
                  </span>
                </h2>
                <p className="text-slate-500 text-xs mt-0.5">
                  Freshly graded lots from farm gates with APMC mandi benchmark comparison and quality assay cards.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-400 text-[11px] bg-slate-50/50">
                    <th className="py-3 px-5 font-bold">Crop & Variety</th>
                    <th className="py-3 px-4 font-bold">Seller & Producer</th>
                    <th className="py-3 px-4 font-bold">Quantity Available</th>
                    <th className="py-3 px-4 font-bold">Offer Price vs Mandi</th>
                    <th className="py-3 px-4 font-bold">Quality Grade & Moisture</th>
                    <th className="py-3 px-4 font-bold">Location</th>
                    <th className="py-3 px-4 text-right font-bold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[11px]">
                  {filteredListings.map((p) => (
                    <tr key={p.id || p._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="font-bold text-slate-900 text-xs">{p.cropName}</div>
                        <div className="text-[10px] text-slate-500">{p.variety}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{p.sellerName}</div>
                        <span className="text-[9px] uppercase px-1.5 py-0.2 rounded bg-slate-100 font-bold text-slate-600">
                          {p.sellerRole}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                        {p.quantityAvailable} {p.unit || 'Quintals'}
                      </td>

                      <td className="py-3.5 px-4 font-mono">
                        <div className="font-black text-emerald-700 text-xs">₹{p.pricePerUnit}/Qtl</div>
                        <div className="text-[10px] text-slate-500">Mandi: ₹{p.marketReferencePrice}/Qtl</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-800">{p.qualityGrade}</div>
                        <div className="text-[10px] text-slate-500">Moisture: {p.moistureContentPercent || 11.2}%</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-800">
                          {p.location?.district}, {p.location?.state}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => setInspectListing(p)}
                          className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-[10px] inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Inspect Lot</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4.8 ORDERS & ESCROW TRANSACTIONS */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-2xs space-y-4">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <span>📦 Master Trade Ledger & Escrow Settlement Records</span>
                <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2 py-0.5 rounded-full">
                  {filteredOrders.length} Orders
                </span>
              </h2>
              <p className="text-slate-500 text-xs mt-0.5">
                Every trade executed between Farmers/FPOs and Buyers with live logistics risk and escrow audit.
              </p>
            </div>
            <button
              onClick={() => handleExportCurrent()}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Ledger</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 text-[11px] bg-slate-50/50">
                  <th className="py-3 px-5 font-bold">Order Number & Date</th>
                  <th className="py-3 px-4 font-bold">Commodity & Quantity</th>
                  <th className="py-3 px-4 font-bold">Seller (Producer)</th>
                  <th className="py-3 px-4 font-bold">Buyer (Procuring Entity)</th>
                  <th className="py-3 px-4 font-bold">Total Amount & Payout</th>
                  <th className="py-3 px-4 font-bold">Escrow Status</th>
                  <th className="py-3 px-4 font-bold">Logistics Status</th>
                  <th className="py-3 px-4 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px]">
                {filteredOrders.map((ord) => (
                  <tr key={ord.id || ord._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="font-mono font-bold text-slate-900 text-xs">{ord.orderNumber}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        <span>{ord.orderDate}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 text-xs">{ord.cropName}</div>
                      <div className="text-[10px] text-slate-500 font-mono">
                        {ord.quantity} Quintals @ ₹{ord.unitPrice}/Qtl
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{ord.sellerName}</div>
                      <div className="text-[10px] text-slate-500 truncate max-w-[140px]">{ord.sellerLocation}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{ord.buyerCompany || ord.buyerName}</div>
                      <div className="text-[10px] text-slate-500 truncate max-w-[140px]">{ord.buyerLocation}</div>
                    </td>

                    <td className="py-3.5 px-4 font-mono">
                      <div className="font-black text-slate-900 text-xs">₹{(ord.totalAmount || 0).toLocaleString()}</div>
                      <div className="text-[10px] text-emerald-700 font-bold">
                        Payout: ₹{(ord.netFarmerRealization || ord.totalAmount || 0).toLocaleString()}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        <Lock className="w-3 h-3" />
                        <span>{ord.paymentStatus || 'Escrow Deposited'}</span>
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="bg-slate-100 text-slate-800 font-bold px-2 py-0.5 rounded text-[10px]">
                        {ord.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => setInspectOrder(ord)}
                        className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-[10px] inline-flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Audit Invoice</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4.9 DEMANDS TAB */}
      {activeTab === 'demands' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-2xs space-y-4">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <span>📑 Institutional Buyer Demands (RFQs)</span>
                <span className="bg-blue-100 text-blue-800 text-[11px] font-bold px-2 py-0.5 rounded-full">
                  {filteredDemands.length} Demands
                </span>
              </h2>
              <p className="text-slate-500 text-xs mt-0.5">
                Bulk procurement requirements submitted by corporate buyers with target prices and required grades.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 text-[11px] bg-slate-50/50">
                  <th className="py-3 px-5 font-bold">Required Crop</th>
                  <th className="py-3 px-4 font-bold">Procuring Buyer</th>
                  <th className="py-3 px-4 font-bold">Target Quantity</th>
                  <th className="py-3 px-4 font-bold">Target Price</th>
                  <th className="py-3 px-4 font-bold">Delivery Warehouse</th>
                  <th className="py-3 px-4 font-bold">Required By Date</th>
                  <th className="py-3 px-4 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px]">
                {filteredDemands.map((d) => (
                  <tr key={d.id || d._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="font-bold text-slate-900 text-xs">{d.cropName}</div>
                      <div className="text-[10px] text-slate-500">{d.varietyPreferred || 'Standard'}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{d.buyerCompany || d.buyerName}</div>
                      <div className="text-[10px] text-slate-500">Contact: {d.buyerName}</div>
                    </td>

                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {d.quantityRequired} Quintals
                    </td>

                    <td className="py-3.5 px-4 font-mono font-bold text-emerald-700">
                      ₹{d.targetPricePerUnit}/Qtl
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">{d.deliveryLocation?.cityOrDistrict || 'Central Hub'}</div>
                      <div className="text-[10px] text-slate-500">{d.deliveryLocation?.state}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{d.requiredByDate}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="bg-blue-50 text-blue-800 font-bold px-2 py-0.5 rounded border border-blue-200 text-[10px]">
                        {d.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4.10 FIELD SERVICES & APPOINTMENTS */}
      {activeTab === 'appointments' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-2xs space-y-4">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <span>📅 Field Consultations & Agronomist Services</span>
                <span className="bg-purple-100 text-purple-800 text-[11px] font-bold px-2 py-0.5 rounded-full">
                  {appointments.length} Appointments
                </span>
              </h2>
              <p className="text-slate-500 text-xs mt-0.5">
                On-farm agricultural advisory, soil health testing doorstep collection, and quality certification bookings.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 text-[11px] bg-slate-50/50">
                  <th className="py-3 px-5 font-bold">Booking Ref</th>
                  <th className="py-3 px-4 font-bold">Requester</th>
                  <th className="py-3 px-4 font-bold">Service Type</th>
                  <th className="py-3 px-4 font-bold">Scheduled Date & Time</th>
                  <th className="py-3 px-4 font-bold">Farm Location</th>
                  <th className="py-3 px-4 font-bold">Assigned Expert</th>
                  <th className="py-3 px-4 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px]">
                {appointments.map((apt) => (
                  <tr key={apt.id || apt._id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-5 font-mono font-bold text-slate-900">
                      {apt.reference_number || apt.id}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{apt.name}</div>
                      <div className="text-[10px] text-slate-500 capitalize">{apt.role} ({apt.phone})</div>
                    </td>

                    <td className="py-3.5 px-4 font-bold text-slate-800">
                      {apt.appointment_type}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{apt.preferred_date}</div>
                      <div className="text-[10px] text-slate-500">{apt.preferred_time_slot}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">
                        {apt.district}, {apt.state}
                      </div>
                      <div className="text-[10px] text-slate-500">{apt.village_or_city}</div>
                    </td>

                    <td className="py-3.5 px-4 text-emerald-800 font-semibold">
                      {apt.assigned_expert || 'Senior Agronomist'}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full text-[10px]">
                        {apt.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4.11 REVIEWS & REPUTATION AUDIT */}
      {activeTab === 'reviews' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-6 shadow-2xs">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <span>⭐ Verified Platform Reviews & Testimonials</span>
                <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2 py-0.5 rounded-full">
                  {reviews.length} Verified
                </span>
              </h2>
              <p className="text-slate-500 text-xs mt-0.5">
                Authentic trade feedback from farmers, FPOs, and corporate procurement heads.
              </p>
            </div>
            <button
              onClick={openReviewModal}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>+ Add Admin Testimonial</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((rev) => (
              <div key={rev.id || rev._id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-amber-500">
                    {[...Array(rev.rating)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                    ))}
                  </div>
                  <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                    {rev.userRole}
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 text-xs">{rev.title}</h3>
                <p className="text-slate-600 text-[11px] leading-relaxed italic">"{rev.comment}"</p>
                <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-[10px] text-slate-500">
                  <span className="font-semibold text-slate-700">
                    {rev.userName} ({rev.userLocation})
                  </span>
                  <span className="text-emerald-700 font-semibold">{rev.cropInvolved}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. USER DOSSIER INSPECTOR MODAL */}
      {inspectUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="bg-slate-900 text-white p-6 flex items-center justify-between border-b border-slate-800">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs uppercase bg-emerald-500/20 text-emerald-400 font-bold px-2.5 py-0.5 rounded-full border border-emerald-400/30">
                    {(inspectUser.role || 'USER').toUpperCase()} DOSSIER
                  </span>
                  {inspectUser.verified && (
                    <span className="text-[10px] bg-emerald-500 text-white font-bold px-2 py-0.2 rounded-full">
                      KYC Verified
                    </span>
                  )}
                </div>
                <h3 className="font-bold text-lg text-white font-display">
                  {inspectUser.name} {inspectUser.companyName ? `(${inspectUser.companyName})` : ''}
                </h3>
              </div>
              <button
                onClick={() => setInspectUser(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 text-xs text-slate-800">
              {/* Basic Contact Info */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div>
                  <span className="text-slate-400 font-semibold text-[10px] uppercase">Phone</span>
                  <div className="font-mono font-bold text-slate-900 mt-0.5">{inspectUser.phone}</div>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold text-[10px] uppercase">Email</span>
                  <div className="font-mono font-bold text-slate-900 mt-0.5 truncate">{inspectUser.email}</div>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold text-[10px] uppercase">Location</span>
                  <div className="font-bold text-slate-900 mt-0.5">
                    {inspectUser.location?.district}, {inspectUser.location?.state}
                  </div>
                </div>
              </div>

              {/* Role Particulars */}
              {inspectUser.role === 'farmer' && (
                <div className="space-y-3">
                  <h4 className="font-bold text-slate-900 text-sm">🌾 Agricultural & Land Records</h4>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-200">
                      <span className="text-slate-500 text-[10px]">Land Holding:</span>
                      <div className="text-sm font-black text-emerald-900">{inspectUser.landAreaAcres || 5.0} Acres</div>
                    </div>
                    <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-200">
                      <span className="text-slate-500 text-[10px]">Khasra No:</span>
                      <div className="text-sm font-bold text-emerald-900">{inspectUser.khasraNumber || 'KH-142/8B'}</div>
                    </div>
                    <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-200">
                      <span className="text-slate-500 text-[10px]">Crops:</span>
                      <div className="text-xs font-bold text-emerald-900">
                        {inspectUser.primaryCrops?.join(', ') || 'Nashik Red Onion, Soybean'}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Bank Settlement Account */}
              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 text-sm">🏦 Direct Settlement Account</h4>
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between font-mono text-xs">
                  <div>
                    <div className="font-bold text-slate-900">{inspectUser.bankAccount?.bankName || 'HDFC Bank Ltd'}</div>
                    <div className="text-slate-500 text-[11px]">Acc: {inspectUser.bankAccount?.accountNumber || '•••• •••• 7821'}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-emerald-700">IFSC: {inspectUser.bankAccount?.ifscCode || 'HDFC0001824'}</div>
                    <div className="text-slate-500 text-[11px]">UPI: {inspectUser.bankAccount?.upiId || `${inspectUser.name.toLowerCase().replace(/\s+/g, '')}@upi`}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <button
                onClick={() => setInspectUser(null)}
                className="px-4 py-2 bg-slate-900 text-white font-bold rounded-xl text-xs hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Close Dossier
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. ORDER INVOICE AUDIT MODAL */}
      {inspectOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="bg-slate-900 text-white p-6 flex items-center justify-between border-b border-slate-800">
              <div>
                <span className="text-[10px] bg-emerald-500 text-white font-bold px-2 py-0.5 rounded-full">
                  OFFICIAL AUDIT LEDGER
                </span>
                <h3 className="font-mono font-bold text-lg text-white mt-1">{inspectOrder.orderNumber}</h3>
              </div>
              <button
                onClick={() => setInspectOrder(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold">Seller (Producer)</span>
                  <div className="font-bold text-slate-900 text-xs mt-0.5">{inspectOrder.sellerName}</div>
                  <div className="text-[10px] text-slate-500">{inspectOrder.sellerLocation}</div>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold">Buyer (Procuring Entity)</span>
                  <div className="font-bold text-slate-900 text-xs mt-0.5">
                    {inspectOrder.buyerCompany || inspectOrder.buyerName}
                  </div>
                  <div className="text-[10px] text-slate-500">{inspectOrder.buyerLocation}</div>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-2 font-mono text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Produce Value ({inspectOrder.quantity} Qtl @ ₹{inspectOrder.unitPrice})</span>
                  <span>₹{(inspectOrder.baseProduceAmount || inspectOrder.totalAmount || 0).toLocaleString()}</span>
                </div>
                <div className="border-t border-slate-700 pt-2 flex justify-between font-black text-sm text-emerald-400">
                  <span>Total Escrow Transacted</span>
                  <span>₹{(inspectOrder.totalAmount || 0).toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-bold text-xs text-amber-400 pt-1">
                  <span>Direct Producer Net Realization</span>
                  <span>₹{(inspectOrder.netFarmerRealization || inspectOrder.totalAmount || 0).toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setInspectOrder(null)}
                className="px-4 py-2 bg-slate-900 text-white font-bold rounded-xl text-xs hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Close Audit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. PRODUCE LISTING INSPECTOR MODAL */}
      {inspectListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="relative h-48 bg-slate-900">
              <img
                src={inspectListing.imageUrl}
                alt={inspectListing.cropName}
                className="w-full h-full object-cover opacity-90"
              />
              <button
                onClick={() => setInspectListing(null)}
                className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-900/80 text-white hover:bg-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-3 left-4 text-white">
                <span className="bg-emerald-600 text-white font-bold text-[10px] px-2 py-0.5 rounded-full">
                  {inspectListing.qualityGrade}
                </span>
                <h3 className="font-bold text-xl font-display">{inspectListing.cropName}</h3>
                <p className="text-xs text-slate-200">{inspectListing.variety}</p>
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200 font-mono">
                <div>
                  <span className="text-slate-400 text-[10px]">Available Lot:</span>
                  <div className="text-base font-black text-slate-900">
                    {inspectListing.quantityAvailable} {inspectListing.unit || 'Quintals'}
                  </div>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px]">Offer Price:</span>
                  <div className="text-base font-black text-emerald-700">₹{inspectListing.pricePerUnit}/Qtl</div>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setInspectListing(null)}
                className="px-4 py-2 bg-slate-900 text-white font-bold rounded-xl text-xs hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Close Lot Inspector
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 8. REROUTE SHIPMENT MODAL */}
      {rerouteModalDelivery && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 overflow-hidden space-y-4 p-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <Navigation className="w-4 h-4 text-emerald-600" />
                <span>Re-Route Logistics Shipment</span>
              </h3>
              <button onClick={() => setRerouteModalDelivery(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Updated Estimated Arrival (ETA):</label>
                <input
                  type="text"
                  value={newETA}
                  onChange={(e) => setNewETA(e.target.value)}
                  placeholder="e.g. 2026-09-04T23:30:00Z"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Driver & Dispatcher Instructions:</label>
                <textarea
                  value={driverNote}
                  onChange={(e) => setDriverNote(e.target.value)}
                  placeholder="e.g. Divert to Sinnar-Ghoti express bypass to avoid waterlogged highway section."
                  rows={3}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-emerald-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setRerouteModalDelivery(null)}
                className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteReroute}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs"
              >
                Confirm Re-Route
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
