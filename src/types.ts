export type UserRole = 'farmer' | 'fpo' | 'buyer' | 'admin';

export type QualityGrade = 'Grade A (Export/Premium)' | 'Grade B (Supermarket/Standard)' | 'Grade C (Processing/Wholesale)';

export type CropCategory = 'Grains & Cereals' | 'Pulses & Legumes' | 'Vegetables' | 'Fruits' | 'Spices & Condiments' | 'Oilseeds' | 'Cash Crops';

export type OrderStatus = 
  | 'Pending' 
  | 'Confirmed' 
  | 'Processing' 
  | 'Assigned' 
  | 'Picked Up' 
  | 'In Transit' 
  | 'Delivered' 
  | 'Cancelled';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string;
  verified: boolean;
  location: {
    villageOrCity: string;
    district: string;
    state: string;
    pincode: string;
    latitude?: number;
    longitude?: number;
  };
  // Farmer specific
  landAreaAcres?: number;
  khasraNumber?: string;
  primaryCrops?: string[];
  bankAccount?: {
    accountNumber: string;
    ifscCode: string;
    bankName: string;
    upiId?: string;
  };
  // FPO specific
  fpoRegistrationNumber?: string;
  memberFarmerCount?: number;
  warehouseCapacityMT?: number;
  fpoName?: string;
  // Buyer specific
  companyName?: string;
  gstin?: string;
  buyerType?: 'Wholesaler' | 'Retail Chain' | 'Food Processor' | 'Exporter' | 'Direct Consumer';
  fssaiLicense?: string;
  // Stats
  joinedDate: string;
  rating?: number;
  reviewCount?: number;
}

export interface ProduceListing {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerRole: 'farmer' | 'fpo';
  cropName: string;
  cropCategory: CropCategory;
  variety: string;
  quantityAvailable: number; // in Quintals (1 Quintal = 100 kg)
  minOrderQuantity: number;
  unit: 'Quintal' | 'Metric Ton' | 'Kg' | 'Crate';
  pricePerUnit: number; // in INR per Quintal
  marketReferencePrice: number; // APMC Mandi benchmark
  qualityGrade: QualityGrade;
  moistureContentPercent?: number;
  organicCertified: boolean;
  harvestDate: string;
  availableUntil: string;
  location: {
    district: string;
    state: string;
    pincode: string;
    mandiNearby: string;
  };
  imageUrl: string;
  description: string;
  status: 'Available' | 'Low Stock' | 'Sold Out' | 'Reserved';
  createdAt: string;
}

export interface CropDemand {
  id: string;
  buyerId: string;
  buyerName: string;
  buyerCompany: string;
  cropName: string;
  cropCategory: CropCategory;
  varietyPreferred?: string;
  quantityRequired: number; // in Quintals
  unit?: 'Quintal' | 'Metric Ton' | 'Kg' | 'Crate';
  targetPricePerUnit: number; // in INR per Quintal
  qualityGradeRequired: QualityGrade;
  maxMoisturePercent?: number;
  deliveryLocation: {
    cityOrDistrict: string;
    state: string;
    pincode: string;
    warehouseName?: string;
  };
  requiredByDate: string;
  urgency: 'Immediate (1-3 days)' | 'Standard (1-2 weeks)' | 'Future Harvest Contract';
  status: 'Open' | 'Partially Matched' | 'Fulfilled' | 'Expired';
  createdAt: string;
  matchedListingsCount?: number;
}

export interface SupplyDemandMatch {
  id: string;
  produceListing: ProduceListing;
  cropDemand: CropDemand;
  matchScorePercentage: number; // 0-100%
  cropMatch: boolean;
  quantityMatch: boolean;
  priceDelta: number; // Target price - Seller price
  locationDistanceKm: number;
  matchReasons: string[];
}

export interface RouteWeatherPoint {
  locationName: string;
  condition: 'Sunny' | 'Partly Cloudy' | 'Rain' | 'Heavy Rain' | 'Humid' | 'Thunderstorm' | 'Foggy';
  temperatureC: number;
  humidityPercent: number;
  precipitationRiskPercent: number;
  advisory: string;
  riskLevel: 'Low' | 'Moderate' | 'High';
}

export interface Order {
  id: string;
  orderNumber: string;
  produceId: string;
  cropName: string;
  cropVariety: string;
  sellerId: string;
  sellerName: string;
  sellerRole: 'farmer' | 'fpo';
  sellerLocation: string;
  buyerId: string;
  buyerName: string;
  buyerCompany?: string;
  buyerLocation: string;
  quantity: number; // Quintals
  unitPrice: number; // INR / Quintal
  baseProduceAmount: number;
  logisticsCost: number;
  qualityAssuranceFee: number;
  platformFee: number;
  totalAmount: number;
  netFarmerRealization: number;
  status: OrderStatus;
  paymentStatus: 'Escrow Deposited' | 'Payment Released' | 'Pending Verification' | 'Refunded';
  orderDate: string;
  estimatedDeliveryDate: string;
  actualDeliveryDate?: string;
  // Logistics
  logisticsProvider?: string;
  vehicleNumber?: string;
  driverName?: string;
  driverPhone?: string;
  currentLocation?: string;
  transitProgressPercent: number;
  routeWeather: {
    originWeather: RouteWeatherPoint;
    enRouteWeather: RouteWeatherPoint;
    destinationWeather: RouteWeatherPoint;
    overallAdvisory: string;
    perishableRiskScore: 'Safe' | 'Moderate Vigilance' | 'High Spoilage Risk (Cold Pack Active)';
  };
  timeline: {
    status: OrderStatus;
    timestamp: string;
    description: string;
    location?: string;
  }[];
}

export interface APMCMandiPrice {
  id: string;
  commodity: string;
  variety?: string;
  mandiName: string;
  district: string;
  state: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  fasalCartAvgPrice?: number;
  mspRate?: number;
  arrivalQuantityMT?: number;
  priceChangePercent: number;
  trend: 'up' | 'down' | 'stable';
  lastUpdated: string;
}

export interface DemandForecastData {
  cropName: string;
  currentDemandMT: number;
  predictedDemandNextMonthMT: number;
  predictedDemandNextQuarterMT: number;
  confidenceScore: number;
  expectedPriceTrendPercent: number;
  historicalTrend: { month: string; actualDemandMT: number; predictedDemandMT: number; averagePriceINR: number }[];
  keyFactors: string[];
  recommendation: string;
}

export interface MarketplaceReview {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  userLocation: string;
  rating: number; // 1-5
  title: string;
  comment: string;
  easeOfUseRating: number;
  fairPriceRating: number;
  logisticsRating: number;
  verifiedTransaction: boolean;
  cropInvolved?: string;
  createdAt: string;
}

export type AppointmentType =
  | 'Agri-Expert Consultation'
  | 'Soil & Water Testing Sample Pickup'
  | 'Farm-Gate Quality Grading & Certification'
  | 'APMC Mandi Direct Buyer Meeting'
  | 'Warehouse & Cold Storage Slot Booking'
  | 'Crop Insurance & Loss Assessment';

export interface AppointmentBooking {
  id?: string;
  reference_number?: string;
  name: string;
  phone: string;
  email?: string;
  role: UserRole;
  appointment_type: AppointmentType | string;
  preferred_date: string;
  preferred_time_slot: string;
  crop_type?: string;
  farm_size_acres?: string;
  land_area_or_quantity?: string;
  village_or_city: string;
  district: string;
  state: string;
  pincode?: string;
  notes?: string;
  status: 'Confirmed' | 'Pending Review' | 'Scheduled' | 'Completed' | 'Cancelled';
  assigned_expert?: string;
  created_at?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  suggestions?: string[];
}

export interface MemberFarmer {
  id: string;
  _id?: string;
  fpoId?: string;
  name: string;
  village: string;
  district?: string;
  state?: string;
  phone: string;
  landAcres: number;
  khasraNo: string;
  crops: string;
  aggregatedQtyQtl: number;
  lastDepositDate: string;
  siloChamber: string;
  payoutStatus: 'Paid' | 'Processing' | 'Pending Sale';
  payoutAmount?: number;
  kycVerified: boolean;
  bankAccount?: {
    accountNumber?: string;
    ifscCode?: string;
    bankName?: string;
    upiId?: string;
  };
}

export interface SiloInventory {
  id: string;
  _id?: string;
  fpoId?: string;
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
  batchNumber?: string;
  lastInspectionDate?: string | Date;
}

export interface VerificationRequestItem {
  id: string;
  _id?: string;
  userId: string;
  userName: string;
  userRole: 'farmer' | 'fpo' | 'buyer' | 'FARMER' | 'FPO' | 'BUYER';
  entityName?: string;
  documentType: string;
  documentNumber: string;
  documentUrl?: string;
  location?: {
    villageOrCity?: string;
    district?: string;
    state?: string;
    pincode?: string;
  };
  details?: Record<string, any>;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'Pending' | 'Approved' | 'Rejected';
  notes?: string;
  submittedAt: string | Date;
  reviewedAt?: string | Date;
  reviewedBy?: string;
}

export interface QualityAlertItem {
  id: string;
  _id?: string;
  sourceType: 'PRODUCE' | 'SILO_INVENTORY' | 'ORDER_LOGISTICS' | 'Produce' | 'Silo' | 'Logistics';
  referenceId: string;
  cropName: string;
  variety?: string;
  alertType: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | 'Low' | 'Medium' | 'High' | 'Critical';
  location: string;
  reportedBy: string;
  message: string;
  actionRequired: string;
  parameters?: {
    temperatureC?: number;
    humidityPercent?: number;
    moisturePercent?: number;
    gradeDetected?: string;
    expectedGrade?: string;
  };
  status: 'ACTIVE' | 'INVESTIGATING' | 'RESOLVED' | 'Active' | 'Investigating' | 'Resolved';
  resolutionNotes?: string;
  createdAt: string | Date;
  resolvedAt?: string | Date;
}

export interface DelayedDeliveryItem {
  id: string;
  _id?: string;
  orderId: string;
  pickupLocation?: {
    villageOrCity?: string;
    district?: string;
    state?: string;
    pincode?: string;
  };
  deliveryLocation?: {
    villageOrCity?: string;
    district?: string;
    state?: string;
    pincode?: string;
  };
  driverName?: string;
  driverContact?: string;
  vehicleNumber?: string;
  vehicleType?: string;
  status: string;
  currentLocation?: string;
  delayReason?: string;
  estimatedDelivery?: string | Date;
  route?: {
    origin?: string;
    destination?: string;
    totalDistanceKm?: number;
    weatherRiskLevel?: string;
    temperatureC?: number;
    humidityPercent?: number;
  };
  createdAt?: string | Date;
}

export interface AdminPlatformStats {
  totalUsers: number;
  totalFarmers: number;
  totalFPOs: number;
  totalBuyers: number;
  breakdown?: {
    farmers: number;
    fpos: number;
    buyers: number;
    admins: number;
  };
  inventory?: {
    totalListings: number;
    siloStorageFacilities: number;
    totalInventoryQuintals: number;
    totalInventoryTonnes: number;
  };
  totalInventoryQuintals?: number;
  orders?: {
    totalCount: number;
    activeCount: number;
    grossMerchandiseValueINR: number;
    farmerPayoutsINR: number;
    middlemenCommissionEliminatedINR: number;
  };
  activeOrdersCount?: number;
  totalTransactionValueINR?: number;
  deliveries?: {
    totalCount: number;
    activeCount: number;
    delayedCount: number;
  };
  activeDeliveriesCount?: number;
  delayedDeliveriesCount?: number;
  demands?: {
    totalCount: number;
    openCount: number;
    unmatchedCount: number;
  };
  openDemandsCount?: number;
  unmatchedDemandsCount?: number;
  verificationRequests?: {
    totalCount: number;
    pendingCount: number;
  };
  pendingFPOVerifications?: number;
  qualityAlerts?: {
    totalCount: number;
    activeCount: number;
  };
  qualityAlertsCount?: number;
  economicImpact?: {
    middlemenCommissionEliminatedINR: number;
    averageFarmerIncomeIncrementPercent: number;
    qualityAssurancePassRatePercent: number;
    onTimeDeliveryRatePercent: number;
  };
  systemStatus?: {
    serverHealth: string;
    database: string;
    matchingEngine: string;
    escrowEngine: string;
  };
}

