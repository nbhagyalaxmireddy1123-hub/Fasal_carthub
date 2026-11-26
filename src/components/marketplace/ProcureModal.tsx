import React, { useState } from 'react';
import {
  X,
  ShoppingCart,
  ShieldCheck,
  Truck,
  Award,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Calendar,
  Layers,
  Sparkles,
  ArrowRight,
  TrendingDown,
  Building2,
  FileCheck,
  Lock,
  ExternalLink,
} from 'lucide-react';
import { ProduceListing, Order, User } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface ProcureModalProps {
  produce: ProduceListing;
  isOpen: boolean;
  onClose: () => void;
  onConfirmOrder: (
    produceId: string,
    quantity: number,
    deliveryDetails: {
      address: string;
      city: string;
      state: string;
      pincode: string;
      dispatchDate: string;
      logisticsType: 'fasalcart_coldchain' | 'buyer_pickup';
      paymentMethod: 'fasalpay_escrow' | 'rtgs_neft' | 'upi_netbanking';
    }
  ) => Promise<Order | void>;
  user: User | null;
  onNavigateToView?: (view: string) => void;
}

export const ProcureModal: React.FC<ProcureModalProps> = ({
  produce,
  isOpen,
  onClose,
  onConfirmOrder,
  user,
  onNavigateToView,
}) => {
  const { t } = useLanguage();

  const minQty = produce.minOrderQuantity || 5;
  const maxQty = produce.quantityAvailable || 100;
  const [quantity, setQuantity] = useState<number>(Math.min(minQty > 0 ? minQty : 10, maxQty));

  // Delivery & Procurement Details
  const [deliveryAddress, setDeliveryAddress] = useState(
    user?.location?.district ? `${user.location.district} Central Distribution Hub` : 'Warehouse No. 4, APMC Sector 19'
  );
  const [city, setCity] = useState(user?.location?.district || 'Mumbai');
  const [state, setState] = useState(user?.location?.state || 'Maharashtra');
  const [pincode, setPincode] = useState(user?.location?.pincode || '400705');
  const [dispatchDate, setDispatchDate] = useState(
    new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0]
  );
  const [logisticsType, setLogisticsType] = useState<'fasalcart_coldchain' | 'buyer_pickup'>('fasalcart_coldchain');
  const [paymentMethod, setPaymentMethod] = useState<'fasalpay_escrow' | 'rtgs_neft' | 'upi_netbanking'>('fasalpay_escrow');
  const [buyerNotes, setBuyerNotes] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  if (!isOpen) return null;

  // Financial Calculations
  const unitPrice = produce.pricePerUnit || 2000;
  const baseProduceAmount = quantity * unitPrice;
  const logisticsCost = logisticsType === 'fasalcart_coldchain' ? Math.round(quantity * 85) : 0;
  const qualityAssuranceFee = 350; // Quality certification & lab assaying
  const platformFee = Math.round(baseProduceAmount * 0.01); // 1% platform escrow guarantee fee
  const totalBuyerPayable = baseProduceAmount + logisticsCost + qualityAssuranceFee + platformFee;
  const netFarmerRealization = baseProduceAmount; // 100% to farmer with 0% brokerage

  const marketSavings =
    produce.marketReferencePrice && produce.marketReferencePrice > unitPrice
      ? (produce.marketReferencePrice - unitPrice) * quantity
      : Math.round(baseProduceAmount * 0.08);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const order = await onConfirmOrder(produce.id, quantity, {
        address: deliveryAddress,
        city,
        state,
        pincode,
        dispatchDate,
        logisticsType,
        paymentMethod,
      });

      if (order) {
        setPlacedOrder(order);
      } else {
        // Mock fallback confirmation
        setPlacedOrder({
          id: `ord_${Date.now()}`,
          orderNumber: `FC-${new Date().getFullYear()}-PR-${Math.floor(1000 + Math.random() * 9000)}`,
          produceId: produce.id,
          cropName: produce.cropName,
          cropVariety: produce.variety,
          sellerId: produce.sellerId,
          sellerName: produce.sellerName,
          sellerRole: produce.sellerRole,
          sellerLocation: `${produce.location.district}, ${produce.location.state}`,
          buyerId: user?.id || 'buyer_1',
          buyerName: user?.name || 'Institutional Buyer',
          buyerCompany: user?.companyName || 'Agrilogix Sourcing Ltd.',
          buyerLocation: `${city}, ${state}`,
          quantity,
          unitPrice,
          baseProduceAmount,
          logisticsCost,
          qualityAssuranceFee,
          platformFee,
          totalAmount: totalBuyerPayable,
          netFarmerRealization,
          status: 'Confirmed',
          paymentStatus: 'Escrow Deposited',
          orderDate: new Date().toISOString().split('T')[0],
          estimatedDeliveryDate: dispatchDate,
          transitProgressPercent: 15,
          vehicleNumber: 'MH-12-RN-9941',
          driverName: 'Suresh Kumar',
          driverPhone: '+91 98450 12389',
          routeWeather: {
            originWeather: {
              locationName: produce.location.district,
              condition: 'Sunny',
              temperatureC: 28,
              humidityPercent: 55,
              precipitationRiskPercent: 5,
              advisory: 'Clear harvest window, optimal for dispatch',
              riskLevel: 'Low',
            },
            enRouteWeather: {
              locationName: 'Highway Transit Corridor',
              condition: 'Partly Cloudy',
              temperatureC: 29,
              humidityPercent: 60,
              precipitationRiskPercent: 10,
              advisory: 'Stable highway transit temperature',
              riskLevel: 'Low',
            },
            destinationWeather: {
              locationName: city,
              condition: 'Sunny',
              temperatureC: 30,
              humidityPercent: 58,
              precipitationRiskPercent: 5,
              advisory: 'Ready for cold storage docking',
              riskLevel: 'Low',
            },
            overallAdvisory: 'Low risk weather corridor. Standard temperature containment verified.',
            perishableRiskScore: 'Safe',
          },
          timeline: [
            {
              status: 'Confirmed',
              timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
              description: 'Escrow funded and procurement contract legally generated.',
            },
          ],
        });
      }
    } catch (err) {
      console.error('Procure order failed', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-150 text-left">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col my-auto max-h-[92vh]">
        
        {/* MODAL HEADER */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-950 to-slate-900 text-white px-5 sm:px-7 py-4 flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <ShoppingCart className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base sm:text-lg font-display text-white">
                  Procure Farm Produce Lot
                </h3>
                <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Direct Escrow
                </span>
              </div>
              <p className="text-xs text-slate-400">
                100% Direct farm-gate sourcing • 0% Middlemen commission • Quality Assured
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-2 rounded-lg hover:bg-slate-800/60 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* MODAL BODY */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-6 flex-1">
          
          {placedOrder ? (
            /* ORDER SUCCESS RECEIPT VIEW */
            <div className="space-y-6 text-center py-4">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto border-4 border-emerald-50 shadow-inner">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div className="space-y-1.5">
                <span className="bg-emerald-100 text-emerald-800 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider">
                  Escrow Contract Locked & Order Placed
                </span>
                <h2 className="text-2xl font-black text-slate-900 font-display">
                  Procurement Confirmed #{placedOrder.orderNumber}
                </h2>
                <p className="text-slate-600 text-xs max-w-lg mx-auto">
                  Your payment of <strong className="font-mono text-slate-900">₹{placedOrder.totalAmount.toLocaleString()}</strong> is securely held in FasalCart Escrow and will be released to the cultivator upon delivery inspection.
                </p>
              </div>

              {/* Order Summary Receipt Box */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 text-left max-w-2xl mx-auto space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs border-b border-slate-200 pb-3">
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold">Crop & Variety</span>
                    <div className="font-bold text-slate-800 mt-0.5">{placedOrder.cropName}</div>
                    <div className="text-[11px] text-slate-500">{placedOrder.cropVariety}</div>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold">Volume</span>
                    <div className="font-bold text-emerald-700 font-mono mt-0.5">{placedOrder.quantity} Quintals</div>
                    <div className="text-[11px] text-slate-500">{(placedOrder.quantity * 100).toLocaleString()} kg</div>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold">Seller</span>
                    <div className="font-bold text-slate-800 mt-0.5">{placedOrder.sellerName}</div>
                    <div className="text-[11px] text-slate-500">{placedOrder.sellerLocation}</div>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-bold">Est. Dispatch</span>
                    <div className="font-bold text-slate-800 mt-0.5">{placedOrder.estimatedDeliveryDate}</div>
                    <div className="text-[11px] text-emerald-600 font-semibold">GPS Tracked</div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1 text-xs">
                  <div className="flex items-center gap-2 text-slate-600">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Quality Assayed & Sealed at Farm Gate</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-600">
                    <Truck className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>Assigned Vehicle: <strong className="font-mono text-slate-900">{placedOrder.vehicleNumber || 'MH-12-RN-9941'}</strong></span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => {
                    onClose();
                    if (onNavigateToView) onNavigateToView('buyer');
                  }}
                  className="w-full sm:w-auto px-6 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-colors shadow-md cursor-pointer"
                >
                  <Building2 className="w-4 h-4" />
                  <span>View in Buyer Dashboard</span>
                </button>
                <button
                  onClick={() => {
                    onClose();
                    if (onNavigateToView) onNavigateToView('logistics');
                  }}
                  className="w-full sm:w-auto px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition-colors shadow-sm cursor-pointer"
                >
                  <Truck className="w-4 h-4 text-amber-400" />
                  <span>Track Logistics & Route Weather</span>
                </button>
                <button
                  onClick={onClose}
                  className="w-full sm:w-auto px-5 py-3 border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            /* PROCUREMENT CONFIGURATION & DETAILS FORM */
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* TOP SUMMARY CARD */}
              <div className="bg-slate-50 rounded-2xl p-4 sm:p-5 border border-slate-200 flex flex-col md:flex-row items-start md:items-center gap-5">
                <img
                  src={produce.imageUrl}
                  alt={produce.cropName}
                  className="w-full md:w-32 h-32 object-cover rounded-xl border border-slate-200 shadow-xs shrink-0"
                />
                
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                      {produce.cropCategory}
                    </span>
                    <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                      {produce.qualityGrade}
                    </span>
                    {produce.organicCertified && (
                      <span className="bg-green-100 text-green-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-green-600" />
                        Organic Certified
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-lg font-black text-slate-900 font-display">
                      {produce.cropName}
                    </h3>
                    <p className="text-xs text-slate-600 font-medium">{produce.variety}</p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] text-slate-600 pt-1">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">{produce.location.district}, {produce.location.state}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span className="truncate">Seller: <strong>{produce.sellerName}</strong></span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      <span>Harvest: {produce.harvestDate}</span>
                    </div>
                  </div>
                </div>

                {/* Asking Price Tag */}
                <div className="bg-white p-3.5 rounded-xl border border-slate-200 md:text-right shrink-0 w-full md:w-auto shadow-xs">
                  <span className="text-[10px] font-bold uppercase text-slate-400">Direct Farm Gate Price</span>
                  <div className="text-2xl font-black text-emerald-800 font-mono">
                    ₹{unitPrice.toLocaleString()}<span className="text-xs font-normal text-slate-500"> / Qtl</span>
                  </div>
                  {produce.marketReferencePrice ? (
                    <div className="text-[11px] text-slate-500 font-medium mt-0.5">
                      Mandi Benchmark: <span className="line-through font-mono">₹{produce.marketReferencePrice.toLocaleString()}</span>
                    </div>
                  ) : null}
                </div>
              </div>

              {/* SECTION 1: QUANTITY SELECTION */}
              <div className="space-y-3 bg-white p-5 rounded-2xl border border-slate-200">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-emerald-600" />
                    Select Procurement Quantity
                  </label>
                  <span className="text-xs text-slate-500">
                    Stock Available: <strong className="text-slate-800 font-mono">{maxQty} Quintals</strong>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                  <div className="space-y-2">
                    <input
                      type="range"
                      min={minQty}
                      max={maxQty}
                      step={5}
                      value={quantity}
                      onChange={(e) => setQuantity(Number(e.target.value))}
                      className="w-full accent-emerald-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
                    />
                    <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                      <span>Min: {minQty} Qtl</span>
                      <span>Max: {maxQty} Qtl</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="relative flex-1">
                      <input
                        type="number"
                        min={minQty}
                        max={maxQty}
                        value={quantity}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          if (val >= 0) setQuantity(val);
                        }}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono font-bold text-slate-900 text-sm focus:ring-2 focus:ring-emerald-500"
                        required
                      />
                      <span className="absolute right-3 top-2.5 text-xs text-slate-500 font-semibold">
                        Quintals
                      </span>
                    </div>
                    <div className="bg-emerald-50 px-3 py-2 rounded-xl border border-emerald-200 text-center shrink-0">
                      <span className="text-[10px] text-emerald-800 font-bold block">Equivalent</span>
                      <strong className="text-xs text-emerald-900 font-mono font-bold">
                        {(quantity * 100).toLocaleString()} kg
                      </strong>
                    </div>
                  </div>
                </div>

                {quantity < minQty && (
                  <p className="text-[11px] text-rose-600 flex items-center gap-1 font-semibold">
                    <AlertCircle className="w-3.5 h-3.5" />
                    Minimum order requirement is {minQty} Quintals.
                  </p>
                )}
              </div>

              {/* SECTION 2: DELIVERY & LOGISTICS DETAILS */}
              <div className="space-y-4 bg-white p-5 rounded-2xl border border-slate-200">
                <label className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-emerald-600" />
                  Delivery & Logistics Destination
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div
                    onClick={() => setLogisticsType('fasalcart_coldchain')}
                    className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                      logisticsType === 'fasalcart_coldchain'
                        ? 'border-emerald-600 bg-emerald-50/50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-bold text-xs text-slate-900 flex items-center gap-2">
                        <Truck className="w-4 h-4 text-emerald-700" />
                        FasalCart Cold-Chain Logistics
                      </div>
                      <span className="font-mono text-xs font-bold text-emerald-700">₹85 / Qtl</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      GPS-tracked, temperature controlled reefer transport with in-transit weather monitoring.
                    </p>
                  </div>

                  <div
                    onClick={() => setLogisticsType('buyer_pickup')}
                    className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all ${
                      logisticsType === 'buyer_pickup'
                        ? 'border-emerald-600 bg-emerald-50/50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="font-bold text-xs text-slate-900 flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-slate-700" />
                        Self / Buyer Farm-Gate Pickup
                      </div>
                      <span className="font-mono text-xs font-bold text-slate-600">₹0 (Free)</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Buyer arranges vehicle to dispatch directly from the farm/FPO warehouse.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <div className="sm:col-span-2 space-y-1">
                    <span className="text-[11px] font-semibold text-slate-600">Delivery Warehouse / Address</span>
                    <input
                      type="text"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="e.g. Sourcing Yard, Phase 2, Industrial Area"
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-emerald-500"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <span className="text-[11px] font-semibold text-slate-600">Target Dispatch Date</span>
                    <input
                      type="date"
                      value={dispatchDate}
                      onChange={(e) => setDispatchDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-mono focus:ring-2 focus:ring-emerald-500"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 3: ESCROW PAYMENT METHOD */}
              <div className="space-y-3 bg-white p-5 rounded-2xl border border-slate-200">
                <label className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-emerald-600" />
                  Select Safe Escrow Deposit Method
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    {
                      id: 'fasalpay_escrow',
                      label: 'FasalPay Wallet Escrow',
                      desc: 'Instant lock & zero payment gateway fee',
                      badge: 'Instant',
                    },
                    {
                      id: 'rtgs_neft',
                      label: 'Corporate RTGS / NEFT',
                      desc: 'Direct corporate banking escrow account',
                      badge: 'B2B Standard',
                    },
                    {
                      id: 'upi_netbanking',
                      label: 'UPI / NetBanking',
                      desc: 'Instant QR / App Authorization',
                      badge: 'Quick Pay',
                    },
                  ].map((p) => (
                    <div
                      key={p.id}
                      onClick={() => setPaymentMethod(p.id as any)}
                      className={`p-3 rounded-xl border-2 cursor-pointer transition-all text-left ${
                        paymentMethod === p.id
                          ? 'border-emerald-600 bg-emerald-50/60 shadow-xs'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-slate-900">{p.label}</span>
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-200 text-slate-700">
                          {p.badge}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1">{p.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* SECTION 4: DETAILED FINANCIAL BREAKDOWN & ESCROW SETTLEMENT */}
              <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 text-white rounded-2xl p-5 sm:p-6 space-y-4 shadow-lg border border-slate-800">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    <div>
                      <h4 className="font-black text-sm text-white font-display">
                        FasalCart Escrow Settlement Breakdown
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        100% money-back guarantee & quality dispute protection
                      </p>
                    </div>
                  </div>
                  {marketSavings > 0 && (
                    <span className="bg-amber-400/10 text-amber-300 border border-amber-400/30 text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                      <TrendingDown className="w-3.5 h-3.5" />
                      Save ₹{marketSavings.toLocaleString()} vs Mandi
                    </span>
                  )}
                </div>

                <div className="space-y-2 text-xs text-slate-300">
                  <div className="flex justify-between items-center">
                    <span>Produce Base Value ({quantity} Qtl × ₹{unitPrice.toLocaleString()}/Qtl)</span>
                    <strong className="font-mono text-white">₹{baseProduceAmount.toLocaleString()}</strong>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="flex items-center gap-1">
                      Logistics ({logisticsType === 'fasalcart_coldchain' ? 'Cold-Chain Reefer' : 'Self Pickup'})
                    </span>
                    <strong className="font-mono text-white">
                      {logisticsCost > 0 ? `₹${logisticsCost.toLocaleString()}` : '₹0.00 (Self Pickup)'}
                    </strong>
                  </div>

                  <div className="flex justify-between items-center">
                    <span>Quality Assaying & Digital Certification Fee</span>
                    <strong className="font-mono text-emerald-400">₹{qualityAssuranceFee.toLocaleString()}</strong>
                  </div>

                  <div className="flex justify-between items-center">
                    <span>FasalCart Escrow Protection Fee (1%)</span>
                    <strong className="font-mono text-white">₹{platformFee.toLocaleString()}</strong>
                  </div>

                  <div className="border-t border-slate-700 pt-3 flex justify-between items-center text-sm font-black">
                    <span className="text-white">Total Buyer Escrow Deposit</span>
                    <span className="font-mono text-emerald-400 text-lg sm:text-xl">
                      ₹{totalBuyerPayable.toLocaleString()}
                    </span>
                  </div>

                  {/* PRODUCER DIRECT PAYOUT CALLOUT */}
                  <div className="bg-emerald-950/60 border border-emerald-500/30 rounded-xl p-3 flex items-center justify-between text-xs text-emerald-200 mt-2">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
                      <div>
                        <span className="font-bold text-white block">Direct Farmer Net Realization</span>
                        <span className="text-[10px] text-emerald-300">100% of produce value • 0% Arhatiya deduction</span>
                      </div>
                    </div>
                    <strong className="text-base font-black font-mono text-emerald-300">
                      ₹{netFarmerRealization.toLocaleString()}
                    </strong>
                  </div>
                </div>
              </div>

              {/* ACTION BUTTONS */}
              <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto px-5 py-3 border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || quantity < minQty || quantity > maxQty}
                  className="flex-1 w-full py-3.5 bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-400 text-white font-bold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all cursor-pointer"
                >
                  {isSubmitting ? (
                    <span>Locking Escrow & Placing Order...</span>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 text-emerald-300" />
                      <span>
                        Lock Escrow & Procure ({quantity} Qtl • ₹{totalBuyerPayable.toLocaleString()})
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>

            </form>
          )}

        </div>
      </div>
    </div>
  );
};
