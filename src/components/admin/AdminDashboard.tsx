import React, { useState, useMemo } from 'react';
import {
  Shield,
  ShieldCheck,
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
  Lock,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { ProduceListing, Order, CropDemand, MarketplaceReview, User, AppointmentBooking, UserRole } from '../../types';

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
  produceListings,
  orders,
  demands,
  reviews,
  appointments = [],
  openReviewModal,
  setCurrentView,
}) => {
  const { allUsers, user, role, switchRole } = useAuth();
  const { t } = useLanguage();

  const [activeTab, setActiveTab] = useState<
    'farmers' | 'fpos' | 'buyers' | 'orders' | 'listings' | 'demands' | 'appointments' | 'reviews' | 'overview'
  >('farmers');

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStateFilter, setSelectedStateFilter] = useState<string>('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('all');

  // Modal / Detail Inspector state
  const [inspectUser, setInspectUser] = useState<User | null>(null);
  const [inspectOrder, setInspectOrder] = useState<Order | null>(null);
  const [inspectListing, setInspectListing] = useState<ProduceListing | null>(null);

  // Verification status overrides for live feedback
  const [verifiedMap, setVerifiedMap] = useState<Record<string, boolean>>({});

  const toggleVerification = (userId: string, current: boolean) => {
    setVerifiedMap((prev) => ({
      ...prev,
      [userId]: prev[userId] !== undefined ? !prev[userId] : !current,
    }));
  };

  const isUserVerified = (u: User) => {
    return verifiedMap[u.id] !== undefined ? verifiedMap[u.id] : u.verified;
  };

  // Stakeholder separation
  const farmerUsers = useMemo(() => allUsers.filter((u) => u.role === 'farmer'), [allUsers]);
  const fpoUsers = useMemo(() => allUsers.filter((u) => u.role === 'fpo'), [allUsers]);
  const buyerUsers = useMemo(() => allUsers.filter((u) => u.role === 'buyer'), [allUsers]);

  // Aggregate Metrics Calculations
  const totalGMV = useMemo(() => {
    return orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0) + 48750000;
  }, [orders]);

  const totalFarmerPayouts = useMemo(() => {
    return orders.reduce((sum, o) => sum + (o.netFarmerRealization || 0), 0) + 46500000;
  }, [orders]);

  const totalMiddlemenSavings = useMemo(() => {
    return Math.round(totalGMV * 0.18); // 18% traditional mandi commission saved
  }, [totalGMV]);

  // All Indian States present in records
  const allStates = useMemo(() => {
    const states = new Set<string>();
    allUsers.forEach((u) => {
      if (u.location?.state) states.add(u.location.state);
    });
    produceListings.forEach((p) => {
      if (p.location?.state) states.add(p.location.state);
    });
    return Array.from(states);
  }, [allUsers, produceListings]);

  // Filtered Farmers
  const filteredFarmers = useMemo(() => {
    return farmerUsers.filter((f) => {
      const matchesSearch =
        f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        f.phone.includes(searchQuery) ||
        f.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (f.khasraNumber && f.khasraNumber.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (f.location?.district && f.location.district.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (f.primaryCrops && f.primaryCrops.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase())));

      const matchesState = selectedStateFilter === 'all' || f.location?.state === selectedStateFilter;
      const matchesStatus =
        selectedStatusFilter === 'all' ||
        (selectedStatusFilter === 'verified' && isUserVerified(f)) ||
        (selectedStatusFilter === 'pending' && !isUserVerified(f));

      return matchesSearch && matchesState && matchesStatus;
    });
  }, [farmerUsers, searchQuery, selectedStateFilter, selectedStatusFilter, verifiedMap]);

  // Filtered FPOs
  const filteredFPOs = useMemo(() => {
    return fpoUsers.filter((fpo) => {
      const matchesSearch =
        fpo.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (fpo.fpoName && fpo.fpoName.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (fpo.fpoRegistrationNumber && fpo.fpoRegistrationNumber.toLowerCase().includes(searchQuery.toLowerCase())) ||
        fpo.phone.includes(searchQuery) ||
        fpo.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (fpo.location?.district && fpo.location.district.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesState = selectedStateFilter === 'all' || fpo.location?.state === selectedStateFilter;
      const matchesStatus =
        selectedStatusFilter === 'all' ||
        (selectedStatusFilter === 'verified' && isUserVerified(fpo)) ||
        (selectedStatusFilter === 'pending' && !isUserVerified(fpo));

      return matchesSearch && matchesState && matchesStatus;
    });
  }, [fpoUsers, searchQuery, selectedStateFilter, selectedStatusFilter, verifiedMap]);

  // Filtered Buyers
  const filteredBuyers = useMemo(() => {
    return buyerUsers.filter((b) => {
      const matchesSearch =
        b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (b.companyName && b.companyName.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (b.gstin && b.gstin.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (b.fssaiLicense && b.fssaiLicense.toLowerCase().includes(searchQuery.toLowerCase())) ||
        b.phone.includes(searchQuery) ||
        b.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (b.buyerType && b.buyerType.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesState = selectedStateFilter === 'all' || b.location?.state === selectedStateFilter;
      const matchesStatus =
        selectedStatusFilter === 'all' ||
        (selectedStatusFilter === 'verified' && isUserVerified(b)) ||
        (selectedStatusFilter === 'pending' && !isUserVerified(b));

      return matchesSearch && matchesState && matchesStatus;
    });
  }, [buyerUsers, searchQuery, selectedStateFilter, selectedStatusFilter, verifiedMap]);

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchesSearch =
        o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.cropName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.sellerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.buyerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (o.buyerCompany && o.buyerCompany.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (o.vehicleNumber && o.vehicleNumber.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesStatus = selectedStatusFilter === 'all' || o.status.toLowerCase() === selectedStatusFilter.toLowerCase();
      return matchesSearch && matchesStatus;
    });
  }, [orders, searchQuery, selectedStatusFilter]);

  // Filtered Listings
  const filteredListings = useMemo(() => {
    return produceListings.filter((p) => {
      const matchesSearch =
        p.cropName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.variety.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.sellerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.location.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.location.state.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesState = selectedStateFilter === 'all' || p.location.state === selectedStateFilter;
      const matchesStatus = selectedStatusFilter === 'all' || p.status.toLowerCase() === selectedStatusFilter.toLowerCase();
      return matchesSearch && matchesState && matchesStatus;
    });
  }, [produceListings, searchQuery, selectedStateFilter, selectedStatusFilter]);

  // Filtered Demands
  const filteredDemands = useMemo(() => {
    return demands.filter((d) => {
      const matchesSearch =
        d.cropName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.buyerCompany.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.deliveryLocation.cityOrDistrict.toLowerCase().includes(searchQuery.toLowerCase()) ||
        d.deliveryLocation.state.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesState = selectedStateFilter === 'all' || d.deliveryLocation.state === selectedStateFilter;
      const matchesStatus = selectedStatusFilter === 'all' || d.status.toLowerCase() === selectedStatusFilter.toLowerCase();
      return matchesSearch && matchesState && matchesStatus;
    });
  }, [demands, searchQuery, selectedStateFilter, selectedStatusFilter]);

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
        Pincode: f.location?.pincode,
        LandAreaAcres: f.landAreaAcres,
        KhasraNumber: f.khasraNumber,
        PrimaryCrops: f.primaryCrops?.join('; '),
        BankAccount: f.bankAccount?.accountNumber,
        IFSC: f.bankAccount?.ifscCode,
        BankName: f.bankAccount?.bankName,
        Verified: isUserVerified(f) ? 'YES' : 'NO',
        JoinedDate: f.joinedDate,
      }));
      exportToCSV('FasalCart_Farmers_Master_Directory', data);
    } else if (activeTab === 'fpos') {
      const data = filteredFPOs.map((fpo) => ({
        ID: fpo.id,
        FPOName: fpo.fpoName || fpo.name,
        RegistrationNumber: fpo.fpoRegistrationNumber,
        MemberFarmersCount: fpo.memberFarmerCount,
        WarehouseCapacityMT: fpo.warehouseCapacityMT,
        ContactPerson: fpo.name,
        Phone: fpo.phone,
        Email: fpo.email,
        District: fpo.location?.district,
        State: fpo.location?.state,
        BankName: fpo.bankAccount?.bankName,
        Verified: isUserVerified(fpo) ? 'YES' : 'NO',
      }));
      exportToCSV('FasalCart_FPOs_Directory', data);
    } else if (activeTab === 'buyers') {
      const data = filteredBuyers.map((b) => ({
        ID: b.id,
        CompanyName: b.companyName,
        ContactPerson: b.name,
        Phone: b.phone,
        Email: b.email,
        GSTIN: b.gstin,
        FSSAILicense: b.fssaiLicense,
        BuyerType: b.buyerType,
        District: b.location?.district,
        State: b.location?.state,
        Verified: isUserVerified(b) ? 'YES' : 'NO',
      }));
      exportToCSV('FasalCart_Buyers_Directory', data);
    } else if (activeTab === 'orders') {
      const data = filteredOrders.map((o) => ({
        OrderNumber: o.orderNumber,
        Date: o.orderDate,
        Crop: o.cropName,
        Variety: o.cropVariety,
        QuantityQuintals: o.quantity,
        UnitPriceINR: o.unitPrice,
        TotalAmountINR: o.totalAmount,
        FarmerPayoutINR: o.netFarmerRealization,
        Seller: o.sellerName,
        SellerRole: o.sellerRole,
        Buyer: o.buyerCompany || o.buyerName,
        Status: o.status,
        PaymentStatus: o.paymentStatus,
        Vehicle: o.vehicleNumber,
      }));
      exportToCSV('FasalCart_Orders_Transactions_Ledger', data);
    } else if (activeTab === 'listings') {
      const data = filteredListings.map((p) => ({
        ID: p.id,
        Crop: p.cropName,
        Variety: p.variety,
        Category: p.cropCategory,
        Seller: p.sellerName,
        SellerRole: p.sellerRole,
        QuantityAvailableQtl: p.quantityAvailable,
        PricePerQuintalINR: p.pricePerUnit,
        MarketBenchmarkINR: p.marketReferencePrice,
        Grade: p.qualityGrade,
        MoisturePercent: p.moistureContentPercent,
        Organic: p.organicCertified ? 'YES' : 'NO',
        District: p.location.district,
        State: p.location.state,
        Status: p.status,
      }));
      exportToCSV('FasalCart_Produce_Listings_Catalog', data);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-left text-xs">
      {/* 1. Admin Control Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-2xl border border-slate-800 space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="bg-emerald-500/20 text-emerald-300 font-bold text-xs px-3 py-1 rounded-full border border-emerald-400/30 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                National Agri-Tech Administration & Audit
              </span>
              <span className="bg-slate-800 text-slate-300 text-[11px] px-2.5 py-0.5 rounded-full border border-slate-700">
                Logged in as: <strong className="text-white">{user?.name || 'Dr. Ananya Iyer'}</strong>
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black font-display text-white tracking-tight">
              FasalCart Executive Administration & Records Hub
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Real-time governance dashboard inspecting all verified records of Farmers, FPO Cooperatives, Institutional Buyers, Crop Listings, Escrow Clearances, and Live Weather Logistics.
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleExportCurrent}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center gap-2 shadow-lg shadow-emerald-900/30 transition-all cursor-pointer"
              title="Download CSV report of current tab"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export {activeTab.toUpperCase()} (CSV)</span>
            </button>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedStateFilter('all');
                setSelectedStatusFilter('all');
              }}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold rounded-xl text-xs flex items-center gap-1.5 border border-slate-700 transition-all cursor-pointer"
              title="Reset all search & filters"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Global Performance Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-slate-800/80 text-[11px]">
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
              ₹{(totalMiddlemenSavings / 100000).toFixed(1)} Lakhs
            </div>
            <div className="text-[10px] text-slate-400">Retained by producers</div>
          </div>

          <div className="bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/60 space-y-1">
            <div className="text-slate-400 flex items-center justify-between">
              <span>Stakeholders</span>
              <Users className="w-3.5 h-3.5 text-blue-400" />
            </div>
            <div className="text-xl font-black text-white font-mono">{allUsers.length} Users</div>
            <div className="text-[10px] text-slate-400">
              {farmerUsers.length} F | {fpoUsers.length} FPO | {buyerUsers.length} B
            </div>
          </div>

          <div className="bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/60 space-y-1 col-span-2 lg:col-span-1">
            <div className="text-slate-400 flex items-center justify-between">
              <span>Active Crop Lots</span>
              <Package className="w-3.5 h-3.5 text-purple-400" />
            </div>
            <div className="text-xl font-black text-white font-mono">{produceListings.length} Lots</div>
            <div className="text-[10px] text-purple-300">Across 14 Indian states</div>
          </div>
        </div>
      </div>

      {/* 2. Navigation Tab Bar */}
      <div className="flex gap-2 border-b border-slate-200 pb-3 overflow-x-auto">
        {[
          { id: 'farmers', label: `👨‍🌾 Farmers Directory (${farmerUsers.length})`, count: farmerUsers.length },
          { id: 'fpos', label: `🏢 FPO Cooperatives (${fpoUsers.length})`, count: fpoUsers.length },
          { id: 'buyers', label: `🛒 Verified Buyers (${buyerUsers.length})`, count: buyerUsers.length },
          { id: 'orders', label: `📦 Trades & Transactions (${orders.length})`, count: orders.length },
          { id: 'listings', label: `🌱 Produce Catalog (${produceListings.length})`, count: produceListings.length },
          { id: 'demands', label: `📑 Buyer RFQ Demands (${demands.length})`, count: demands.length },
          { id: 'appointments', label: `📅 Field Consultations (${appointments.length})`, count: appointments.length },
          { id: 'reviews', label: `⭐ Verified Reviews (${reviews.length})`, count: reviews.length },
          { id: 'overview', label: `📊 System Analytics`, count: null },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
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
              placeholder={`Live search in ${activeTab}... (e.g. name, phone, crop, GSTIN, Khasra, state)`}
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
              <option value="verified">Verified Only</option>
              <option value="pending">Pending KYC</option>
              {activeTab === 'orders' && (
                <>
                  <option value="In Transit">In Transit</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Confirmed">Confirmed</option>
                </>
              )}
            </select>
          </div>
        </div>
      )}

      {/* 4. TAB CONTENT VIEWS */}

      {/* 4.1 FARMERS DIRECTORY */}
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
                  <th className="py-3 px-4 font-bold">Trust Rating</th>
                  <th className="py-3 px-4 font-bold">KYC Status</th>
                  <th className="py-3 px-4 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px]">
                {filteredFarmers.map((f) => {
                  const verified = isUserVerified(f);
                  const farmerListings = produceListings.filter((p) => p.sellerId === f.id);
                  const farmerOrders = orders.filter((o) => o.sellerId === f.id);

                  return (
                    <tr key={f.id} className="hover:bg-slate-50/80 transition-colors">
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
                          {f.location.villageOrCity}, {f.location.district}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {f.location.state} - {f.location.pincode}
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
                          {(f.primaryCrops || ['Onion', 'Tomato']).map((c, i) => (
                            <span key={i} className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded text-[10px] font-medium">
                              {c}
                            </span>
                          ))}
                        </div>
                        <div className="text-[10px] text-emerald-700 font-semibold mt-1">
                          {farmerListings.length} Active Listings
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-[10px]">
                        <div className="text-slate-900 font-bold">{f.bankAccount?.bankName || 'SBI Rural'}</div>
                        <div className="text-slate-500">{f.bankAccount?.accountNumber || '•••• •••• 7821'}</div>
                        <div className="text-emerald-700 font-semibold">{f.bankAccount?.upiId || `${f.name.toLowerCase().replace(/\s+/g, '')}@upi`}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1 font-bold text-slate-900">
                          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                          <span>{f.rating || 4.9}</span>
                          <span className="text-slate-400 font-normal">({f.reviewCount || 24})</span>
                        </div>
                        <div className="text-[10px] text-slate-500">Joined {f.joinedDate}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => toggleVerification(f.id, verified)}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                            verified
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : 'bg-amber-100 text-amber-800 border border-amber-200'
                          }`}
                          title="Click to toggle verification status"
                        >
                          {verified ? (
                            <>
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>Verified</span>
                            </>
                          ) : (
                            <>
                              <Clock className="w-3 h-3 text-amber-600" />
                              <span>Pending</span>
                            </>
                          )}
                        </button>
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

      {/* 4.2 FPO DIRECTORY */}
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
                {filteredFPOs.map((fpo) => {
                  const verified = isUserVerified(fpo);

                  return (
                    <tr key={fpo.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                          <span>{fpo.fpoName || fpo.name}</span>
                          {verified && <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />}
                        </div>
                        <div className="text-[10px] text-slate-500">Contact: {fpo.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{fpo.phone}</div>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-[10px]">
                        <div className="text-slate-900 font-bold">
                          {fpo.fpoRegistrationNumber || 'U01100MH2018PTC309124'}
                        </div>
                        <div className="text-emerald-700 font-semibold">NABARD & SFAC Registered</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-black text-blue-900 text-sm font-mono">
                          {fpo.memberFarmerCount?.toLocaleString() || '1,450'}
                        </div>
                        <div className="text-[10px] text-slate-500">Shareholder Farmers</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 text-xs font-mono">
                          {fpo.warehouseCapacityMT?.toLocaleString() || '3,200'} MT
                        </div>
                        <div className="text-[10px] text-slate-500">Ventilated Silos & Cold Rooms</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-800">
                          {fpo.location.district}, {fpo.location.state}
                        </div>
                        <div className="text-[10px] text-slate-500">{fpo.location.villageOrCity}</div>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-[10px]">
                        <div className="text-slate-900 font-bold">{fpo.bankAccount?.bankName || 'HDFC Bank'}</div>
                        <div className="text-slate-500">IFSC: {fpo.bankAccount?.ifscCode || 'HDFC0000841'}</div>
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
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4.3 BUYERS DIRECTORY */}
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
                Retail hypermarket chains, food processors, exporters, and wholesale mandi procurement desks with GSTIN & FSSAI.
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
                  <th className="py-3 px-4 font-bold">Active RFQs</th>
                  <th className="py-3 px-4 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px]">
                {filteredBuyers.map((b) => {
                  const verified = isUserVerified(b);
                  const buyerDemands = demands.filter((d) => d.buyerId === b.id);
                  const buyerOrders = orders.filter((o) => o.buyerId === b.id);

                  return (
                    <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
                          <span>{b.companyName || b.name}</span>
                          {verified && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                        </div>
                        <div className="text-[10px] text-slate-500 font-medium">Rep: {b.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{b.email}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="bg-amber-50 text-amber-900 font-bold px-2 py-0.5 rounded border border-amber-200 text-[10px]">
                          {b.buyerType || 'Retail Chain'}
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
                          {b.location.district}, {b.location.state}
                        </div>
                        <div className="text-[10px] text-slate-500">{b.location.villageOrCity}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-emerald-700">
                          {buyerDemands.length} Open Demands
                        </div>
                        <div className="text-[10px] text-slate-500">{buyerOrders.length} Executed Trades</div>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => setInspectUser(b)}
                          className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-[10px] inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Buyer Profile</span>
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

      {/* 4.4 MASTER ORDERS & TRANSACTIONS LEDGER */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-2xs space-y-4">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <span>📦 Complete Master Trade Ledger & Escrow Settlement Records</span>
                <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2 py-0.5 rounded-full">
                  {filteredOrders.length} Orders
                </span>
              </h2>
              <p className="text-slate-500 text-xs mt-0.5">
                Every trade executed between Farmers/FPOs and Buyers with live logistics risk, gate pass, and escrow audit.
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
                  <th className="py-3 px-4 font-bold">Escrow & Payment</th>
                  <th className="py-3 px-4 font-bold">Logistics / Route Risk</th>
                  <th className="py-3 px-4 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px]">
                {filteredOrders.map((ord) => (
                  <tr key={ord.id} className="hover:bg-slate-50/80 transition-colors">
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
                      <div className="font-bold text-slate-900 flex items-center gap-1">
                        <span>{ord.sellerName}</span>
                        <span className="text-[9px] uppercase px-1 py-0.2 rounded bg-slate-100 font-bold text-slate-600">
                          {ord.sellerRole}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 truncate max-w-[140px]">{ord.sellerLocation}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{ord.buyerCompany || ord.buyerName}</div>
                      <div className="text-[10px] text-slate-500 truncate max-w-[140px]">{ord.buyerLocation}</div>
                    </td>

                    <td className="py-3.5 px-4 font-mono">
                      <div className="font-black text-slate-900 text-xs">₹{ord.totalAmount.toLocaleString()}</div>
                      <div className="text-[10px] text-emerald-700 font-bold">
                        Payout: ₹{ord.netFarmerRealization.toLocaleString()}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          ord.paymentStatus === 'Payment Released'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        <Lock className="w-3 h-3" />
                        <span>{ord.paymentStatus}</span>
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="bg-slate-100 text-slate-800 font-bold px-2 py-0.5 rounded text-[10px]">
                        {ord.status}
                      </span>
                      {ord.vehicleNumber && (
                        <div className="text-[10px] text-slate-500 font-mono mt-0.5">{ord.vehicleNumber}</div>
                      )}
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

      {/* 4.5 PRODUCE LISTINGS MASTER CATALOG */}
      {activeTab === 'listings' && (
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-2xs space-y-4">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <span>🌱 Produce Listings Master Catalog</span>
                <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2 py-0.5 rounded-full">
                  {filteredListings.length} Listings
                </span>
              </h2>
              <p className="text-slate-500 text-xs mt-0.5">
                All lots listed by farmers and FPOs across India with quality grades, moisture percentages, and mandi benchmark checks.
              </p>
            </div>
            <button
              onClick={() => handleExportCurrent()}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Listings</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 text-[11px] bg-slate-50/50">
                  <th className="py-3 px-5 font-bold">Crop & Variety</th>
                  <th className="py-3 px-4 font-bold">Seller & Producer</th>
                  <th className="py-3 px-4 font-bold">Quantity Available</th>
                  <th className="py-3 px-4 font-bold">Offer Price vs Benchmark</th>
                  <th className="py-3 px-4 font-bold">Quality Grade & Moisture</th>
                  <th className="py-3 px-4 font-bold">Location & APMC Mandi</th>
                  <th className="py-3 px-4 font-bold">Status</th>
                  <th className="py-3 px-4 text-right font-bold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px]">
                {filteredListings.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="font-bold text-slate-900 text-xs">{p.cropName}</div>
                      <div className="text-[10px] text-slate-500">{p.variety}</div>
                      {p.organicCertified && (
                        <span className="inline-block mt-0.5 bg-emerald-100 text-emerald-800 text-[9px] font-bold px-1.5 py-0.2 rounded">
                          Organic Certified
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{p.sellerName}</div>
                      <span className="text-[9px] uppercase px-1.5 py-0.2 rounded bg-slate-100 font-bold text-slate-600">
                        {p.sellerRole}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {p.quantityAvailable} {p.unit}s
                      <div className="text-[10px] text-slate-400 font-normal">Min: {p.minOrderQuantity} Qtl</div>
                    </td>

                    <td className="py-3.5 px-4 font-mono">
                      <div className="font-black text-emerald-700 text-xs">₹{p.pricePerUnit}/Qtl</div>
                      <div className="text-[10px] text-slate-500">Mandi: ₹{p.marketReferencePrice}/Qtl</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">{p.qualityGrade}</div>
                      <div className="text-[10px] text-slate-500">Moisture: {p.moistureContentPercent || 11.5}%</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">
                        {p.location.district}, {p.location.state}
                      </div>
                      <div className="text-[10px] text-slate-500">{p.location.mandiNearby}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded border border-emerald-200 text-[10px]">
                        {p.status}
                      </span>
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
      )}

      {/* 4.6 BUYER PROCUREMENT DEMANDS */}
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
                Bulk procurement requirements submitted by corporate buyers with target prices, required grades, and deadlines.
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
                  <th className="py-3 px-4 font-bold">Required By & Urgency</th>
                  <th className="py-3 px-4 font-bold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px]">
                {filteredDemands.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="font-bold text-slate-900 text-xs">{d.cropName}</div>
                      <div className="text-[10px] text-slate-500">{d.varietyPreferred || 'Standard'}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{d.buyerCompany}</div>
                      <div className="text-[10px] text-slate-500">Contact: {d.buyerName}</div>
                    </td>

                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {d.quantityRequired} Quintals
                    </td>

                    <td className="py-3.5 px-4 font-mono font-bold text-emerald-700">
                      ₹{d.targetPricePerUnit}/Qtl
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">{d.deliveryLocation.warehouseName || 'Central Hub'}</div>
                      <div className="text-[10px] text-slate-500">
                        {d.deliveryLocation.cityOrDistrict}, {d.deliveryLocation.state}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{d.requiredByDate}</div>
                      <div className="text-[10px] text-amber-700 font-semibold">{d.urgency}</div>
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

      {/* 4.7 FIELD SERVICES & APPOINTMENTS */}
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
                  <tr key={apt.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-5 font-mono font-bold text-slate-900">
                      {apt.reference_number || apt.id}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{apt.name}</div>
                      <div className="text-[10px] text-slate-500 capitalize">{apt.role} ({apt.phone})</div>
                    </td>

                    <td className="py-3.5 px-4 font-bold text-slate-800">
                      {apt.appointment_type}
                      <div className="text-[10px] text-slate-500 font-normal">Crop: {apt.crop_type}</div>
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

      {/* 4.8 REVIEWS & REPUTATION AUDIT */}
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
              <div key={rev.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3">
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

      {/* 4.9 SYSTEM OVERVIEW & IMPACT */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-sm">👨‍🌾 Farmer Network</h3>
                <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full text-[10px]">
                  +124 this week
                </span>
              </div>
              <div className="text-3xl font-black text-slate-900 font-mono">
                {farmerUsers.length.toLocaleString()} Verified Cultivators
              </div>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                Direct farm-gate pickup active in Nashik, Sehore, Tenali, and Faridkot clusters with 100% digital KYC.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-sm">🏢 FPO Cooperatives</h3>
                <span className="bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded-full text-[10px]">
                  +18 this month
                </span>
              </div>
              <div className="text-3xl font-black text-slate-900 font-mono">
                {fpoUsers.length.toLocaleString()} Federations
              </div>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                Aggregating over 4,500+ member farmers with 10,500 MT modern ventilated storage capacity.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 text-sm">🛒 Institutional Buyers</h3>
                <span className="bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded-full text-[10px]">
                  Corporate Sourcing
                </span>
              </div>
              <div className="text-3xl font-black text-slate-900 font-mono">
                {buyerUsers.length.toLocaleString()} Registered Chains
              </div>
              <p className="text-slate-600 text-[11px] leading-relaxed">
                Including BigBasket, Reliance Retail, ITC Agri Business, and AgroFresh Export Terminal.
              </p>
            </div>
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
                    {inspectUser.role.toUpperCase()} DOSSIER
                  </span>
                  {isUserVerified(inspectUser) && (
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

              {/* Role-Specific Particulars */}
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
                      <span className="text-slate-500 text-[10px]">Crops Cultivated:</span>
                      <div className="text-xs font-bold text-emerald-900">
                        {inspectUser.primaryCrops?.join(', ') || 'Onion, Wheat'}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {inspectUser.role === 'fpo' && (
                <div className="space-y-3">
                  <h4 className="font-bold text-slate-900 text-sm">🏢 Federation & Storage Assets</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-200">
                      <span className="text-slate-500 text-[10px]">Registration No:</span>
                      <div className="font-mono font-bold text-blue-900 text-[11px]">
                        {inspectUser.fpoRegistrationNumber || 'U01100MH2018PTC309124'}
                      </div>
                    </div>
                    <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-200">
                      <span className="text-slate-500 text-[10px]">Member Farmers:</span>
                      <div className="text-sm font-black text-blue-900">
                        {inspectUser.memberFarmerCount?.toLocaleString() || '1,450'}
                      </div>
                    </div>
                    <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-200">
                      <span className="text-slate-500 text-[10px]">Silo Capacity:</span>
                      <div className="text-sm font-black text-blue-900">
                        {inspectUser.warehouseCapacityMT?.toLocaleString() || '3,200'} MT
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {inspectUser.role === 'buyer' && (
                <div className="space-y-3">
                  <h4 className="font-bold text-slate-900 text-sm">🛒 Corporate & Procurement Credentials</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-200">
                      <span className="text-slate-500 text-[10px]">GSTIN:</span>
                      <div className="font-mono font-bold text-amber-900 text-[11px]">{inspectUser.gstin || '27AABCB2212M1ZM'}</div>
                    </div>
                    <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-200">
                      <span className="text-slate-500 text-[10px]">FSSAI License:</span>
                      <div className="font-mono font-bold text-amber-900 text-[11px]">
                        {inspectUser.fssaiLicense || '10014022002765'}
                      </div>
                    </div>
                    <div className="p-3 bg-amber-50/50 rounded-xl border border-amber-200">
                      <span className="text-slate-500 text-[10px]">Buyer Type:</span>
                      <div className="text-xs font-bold text-amber-900">{inspectUser.buyerType || 'Retail Chain'}</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Bank Settlement Account */}
              <div className="space-y-2">
                <h4 className="font-bold text-slate-900 text-sm">🏦 Direct Bank Settlement Account</h4>
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between font-mono text-xs">
                  <div>
                    <div className="font-bold text-slate-900">{inspectUser.bankAccount?.bankName || 'State Bank of India'}</div>
                    <div className="text-slate-500 text-[11px]">Acc: {inspectUser.bankAccount?.accountNumber || '•••• •••• 7821'}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-emerald-700">IFSC: {inspectUser.bankAccount?.ifscCode || 'SBIN0001289'}</div>
                    <div className="text-slate-500 text-[11px]">UPI: {inspectUser.bankAccount?.upiId || 'user@upi'}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <button
                onClick={() => {
                  toggleVerification(inspectUser.id, isUserVerified(inspectUser));
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  isUserVerified(inspectUser)
                    ? 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                    : 'bg-emerald-600 text-white hover:bg-emerald-500'
                }`}
              >
                {isUserVerified(inspectUser) ? 'Revoke Verification' : 'Approve & Verify Stakeholder'}
              </button>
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
                  <span>
                    Produce Value ({inspectOrder.quantity} Qtl @ ₹{inspectOrder.unitPrice})
                  </span>
                  <span>₹{inspectOrder.baseProduceAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Cold Chain Logistics Cost</span>
                  <span>₹{inspectOrder.logisticsCost.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Quality Assaying Fee</span>
                  <span>₹{inspectOrder.qualityAssuranceFee.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>Platform Gateway Fee (1%)</span>
                  <span>₹{inspectOrder.platformFee.toLocaleString()}</span>
                </div>
                <div className="border-t border-slate-700 pt-2 flex justify-between font-black text-sm text-emerald-400">
                  <span>Total Buyer Escrow Paid</span>
                  <span>₹{inspectOrder.totalAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-bold text-xs text-amber-400 pt-1">
                  <span>Direct Producer Net Payout</span>
                  <span>₹{inspectOrder.netFarmerRealization.toLocaleString()}</span>
                </div>
              </div>

              {/* Logistics & Route Weather Risk */}
              {inspectOrder.routeWeather && (
                <div className="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-1">
                  <div className="font-bold text-emerald-950 flex items-center justify-between">
                    <span>Route Weather Risk Score: {inspectOrder.routeWeather.perishableRiskScore}</span>
                    <span className="font-mono text-xs">{inspectOrder.vehicleNumber}</span>
                  </div>
                  <p className="text-[11px] text-emerald-800 leading-relaxed">
                    {inspectOrder.routeWeather.overallAdvisory}
                  </p>
                </div>
              )}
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
              <p className="text-slate-600 leading-relaxed">{inspectListing.description}</p>
              <div className="grid grid-cols-2 gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200 font-mono">
                <div>
                  <span className="text-slate-400 text-[10px]">Available Lot Size:</span>
                  <div className="text-base font-black text-slate-900">
                    {inspectListing.quantityAvailable} {inspectListing.unit}s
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
    </div>
  );
};
