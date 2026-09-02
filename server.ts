import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { createClient } from '@supabase/supabase-js';
import {
  INITIAL_USERS,
  INITIAL_PRODUCE,
  INITIAL_DEMANDS,
  INITIAL_ORDERS,
  INITIAL_MANDI_PRICES,
  INITIAL_FORECASTS,
  INITIAL_REVIEWS,
} from './src/data/mockData';
import {
  User,
  ProduceListing,
  CropDemand,
  Order,
  OrderStatus,
  SupplyDemandMatch,
  MarketplaceReview,
} from './src/types';

const app = express();
const PORT = 3000;

app.use(express.json());

// Supabase Backend Integration (User provided: project id MdIYfYDMUB8rZrl2)
const SUPABASE_PROJECT_ID = process.env.SUPABASE_PROJECT_ID || 'MdIYfYDMUB8rZrl2';
const SUPABASE_URL = process.env.SUPABASE_URL || `https://${SUPABASE_PROJECT_ID.toLowerCase()}.supabase.co`;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'HMph2bxmALkQxDYSdlXsvA_Ct-jWmwc';

let supabaseServer: any = null;
try {
  supabaseServer = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  console.log(`Supabase backend client initialized for project: ${SUPABASE_PROJECT_ID}`);
} catch (err: any) {
  console.warn('Supabase initialization warning:', err?.message || err);
}

// In-Memory Database for state persistence during session
let users: User[] = [...INITIAL_USERS];
let produceListings: ProduceListing[] = [...INITIAL_PRODUCE];
let cropDemands: CropDemand[] = [...INITIAL_DEMANDS];
let orders: Order[] = [...INITIAL_ORDERS];
let mandiPrices = [...INITIAL_MANDI_PRICES];
let forecasts = [...INITIAL_FORECASTS];
let reviews: MarketplaceReview[] = [...INITIAL_REVIEWS];

let appointments: any[] = [
  {
    id: 'apt_1',
    reference_number: 'APT-2026-88124',
    name: 'Ramesh Patil',
    phone: '+91 98230 45678',
    email: 'ramesh.patil@kisanmail.in',
    role: 'farmer',
    appointment_type: 'Soil & Water Testing Sample Pickup',
    preferred_date: '2026-09-05',
    preferred_time_slot: 'Morning (09:00 AM - 12:00 PM)',
    crop_type: 'Onion & Soybean',
    land_area_or_quantity: '5.5 Acres',
    village_or_city: 'Pimpalgaon Baswant',
    district: 'Nashik',
    state: 'Maharashtra',
    pincode: '422209',
    notes: 'Need N-P-K nutrient profiling and soil salinity check ahead of Rabi sowing season.',
    status: 'Confirmed',
    assigned_expert: 'Dr. Virendra Patil (Senior Agronomist, MPKV)',
    created_at: '2026-09-01T10:30:00Z',
  },
  {
    id: 'apt_2',
    reference_number: 'APT-2026-92140',
    name: 'Godavari Valley Kisan Producer Co.',
    phone: '+91 98221 55667',
    email: 'contact@godavarivalleyfpo.in',
    role: 'fpo',
    appointment_type: 'Farm-Gate Quality Grading & Certification',
    preferred_date: '2026-09-07',
    preferred_time_slot: 'Afternoon (01:00 PM - 04:00 PM)',
    crop_type: 'Nashik Red Onion (Export Quality)',
    land_area_or_quantity: '500 Quintals Lot',
    village_or_city: 'Lasalgaon',
    district: 'Nashik',
    state: 'Maharashtra',
    pincode: '422306',
    notes: 'Moisture and bulb diameter certification for BigBasket and export consignment batch.',
    status: 'Scheduled',
    assigned_expert: 'KisanGati Certified QA Inspector #08',
    created_at: '2026-09-01T14:15:00Z',
  }
];

// Helper: Calculate Supply & Demand Matches
function computeMatches(): SupplyDemandMatch[] {
  const matches: SupplyDemandMatch[] = [];

  for (const demand of cropDemands) {
    if (demand.status === 'Fulfilled' || demand.status === 'Expired') continue;

    for (const produce of produceListings) {
      if (produce.status === 'Sold Out') continue;

      // Crop name matching (case-insensitive substring)
      const cropA = demand.cropName.toLowerCase();
      const cropB = produce.cropName.toLowerCase();
      const cropMatch = cropA.includes(cropB) || cropB.includes(cropA) || (demand.cropCategory === produce.cropCategory);

      if (!cropMatch) continue;

      let score = 50;
      const matchReasons: string[] = [];

      if (cropA.includes(cropB) || cropB.includes(cropA)) {
        score += 25;
        matchReasons.push(`Exact crop match: ${produce.cropName}`);
      } else {
        score += 10;
        matchReasons.push(`Category match: ${produce.cropCategory}`);
      }

      // Quantity comparison
      const quantityMatch = produce.quantityAvailable >= demand.quantityRequired * 0.5;
      if (produce.quantityAvailable >= demand.quantityRequired) {
        score += 15;
        matchReasons.push(`Full volume available (${produce.quantityAvailable} Qtl available vs ${demand.quantityRequired} Qtl needed)`);
      } else if (quantityMatch) {
        score += 8;
        matchReasons.push(`Partial volume (${produce.quantityAvailable} Qtl available)`);
      }

      // Price comparison
      const priceDelta = demand.targetPricePerUnit - produce.pricePerUnit;
      if (priceDelta >= 0) {
        score += 10;
        matchReasons.push(`Budget matched (Buyer Target: ₹${demand.targetPricePerUnit}, Seller: ₹${produce.pricePerUnit})`);
      } else if (Math.abs(priceDelta) <= 200) {
        score += 5;
        matchReasons.push(`Close price range (₹${Math.abs(priceDelta)}/Qtl delta)`);
      }

      // Quality Grade match
      if (produce.qualityGrade === demand.qualityGradeRequired) {
        score += 10;
        matchReasons.push(`Exact quality grade match: ${produce.qualityGrade}`);
      }

      // Location proximity estimation
      const isSameState = produce.location.state.toLowerCase() === demand.deliveryLocation.state.toLowerCase();
      const distanceKm = isSameState ? (produce.location.district === demand.deliveryLocation.cityOrDistrict ? 45 : 180) : 650;
      if (isSameState) {
        score += 10;
        matchReasons.push(`Regional proximity (${produce.location.state}, ~${distanceKm} km)`);
      }

      matches.push({
        id: `match_${demand.id}_${produce.id}`,
        produceListing: produce,
        cropDemand: demand,
        matchScorePercentage: Math.min(score, 99),
        cropMatch: true,
        quantityMatch,
        priceDelta,
        locationDistanceKm: distanceKm,
        matchReasons,
      });
    }
  }

  return matches.sort((a, b) => b.matchScorePercentage - a.matchScorePercentage);
}

// ----------------- API ROUTES -----------------

// Health
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', name: 'FasalCart API', version: '1.0.0' });
});

// Auth Routes
app.get('/api/auth/users', (req, res) => {
  res.json(users);
});

app.post('/api/auth/login', (req, res) => {
  const { email, role } = req.body;
  const user = users.find((u) => u.email.toLowerCase() === (email || '').toLowerCase() || u.role === role);
  if (user) {
    res.json({ success: true, user });
  } else {
    // Default demo user for requested role
    const demoUser = users.find((u) => u.role === role) || users[0];
    res.json({ success: true, user: demoUser });
  }
});

app.post('/api/auth/register', async (req, res) => {
  const data = req.body;
  const userId = data.id || `user_${data.role || 'farmer'}_${Date.now()}`;
  const now = new Date().toISOString();

  const newUser: User = {
    id: userId,
    name: data.name || 'New FasalCart User',
    email: data.email || `user${Date.now()}@fasalcart.in`,
    phone: data.phone || '+91 98000 00000',
    role: data.role || 'farmer',
    verified: true,
    location: data.location || {
      villageOrCity: data.villageOrCity || 'Central Mandi Area',
      district: data.district || 'Nashik',
      state: data.state || 'Maharashtra',
      pincode: data.pincode || '422001',
    },
    landAreaAcres: data.landAreaAcres ? Number(data.landAreaAcres) : undefined,
    khasraNumber: data.khasraNumber,
    primaryCrops: data.primaryCrops ? (Array.isArray(data.primaryCrops) ? data.primaryCrops : [data.primaryCrops]) : ['Wheat', 'Vegetables'],
    bankAccount: {
      accountNumber: data.accountNumber ? `•••• •••• ${String(data.accountNumber).slice(-4)}` : '•••• •••• 1234',
      ifscCode: data.ifscCode || 'SBIN0001234',
      bankName: data.bankName || 'State Bank of India',
      upiId: data.upiId,
    },
    fpoName: data.fpoName,
    fpoRegistrationNumber: data.fpoRegistrationNumber,
    memberFarmerCount: data.memberFarmerCount ? Number(data.memberFarmerCount) : undefined,
    warehouseCapacityMT: data.warehouseCapacityMT ? Number(data.warehouseCapacityMT) : undefined,
    companyName: data.companyName,
    gstin: data.gstin,
    buyerType: data.buyerType || 'Wholesaler',
    fssaiLicense: data.fssaiLicense,
    joinedDate: now.split('T')[0],
    rating: 5.0,
    reviewCount: 0,
  };

  let savedToSupabase = false;

  // Save to Supabase backend table
  if (supabaseServer) {
    const supabasePayload = {
      id: userId,
      name: newUser.name,
      email: newUser.email,
      phone: newUser.phone,
      role: newUser.role,
      password: data.password || 'fasalcart2026',
      village_or_city: newUser.location.villageOrCity,
      district: newUser.location.district,
      state: newUser.location.state,
      pincode: newUser.location.pincode,
      land_area_acres: newUser.landAreaAcres || null,
      khasra_number: newUser.khasraNumber || null,
      primary_crops: Array.isArray(newUser.primaryCrops) ? newUser.primaryCrops.join(', ') : null,
      fpo_name: newUser.fpoName || null,
      fpo_registration_number: newUser.fpoRegistrationNumber || null,
      member_farmer_count: newUser.memberFarmerCount || null,
      warehouse_capacity_mt: newUser.warehouseCapacityMT || null,
      company_name: newUser.companyName || null,
      buyer_type: newUser.buyerType || null,
      gstin: newUser.gstin || null,
      fssai_license: newUser.fssaiLicense || null,
      bank_account_number: data.accountNumber || null,
      bank_ifsc: data.ifscCode || null,
      bank_name: data.bankName || null,
      upi_id: data.upiId || null,
      verified: true,
      rating: 5.0,
      created_at: now,
    };

    const targetTables = ['users', 'user_accounts', 'profiles', 'accounts'];
    for (const tableName of targetTables) {
      try {
        const { data: dbData, error } = await supabaseServer
          .from(tableName)
          .upsert([supabasePayload])
          .select();

        if (!error && dbData && dbData.length > 0) {
          savedToSupabase = true;
          console.log(`User registered and saved to Supabase '${tableName}' table:`, userId);
          break;
        }
      } catch (dbErr: any) {
        // try next
      }
    }
  }

  users.unshift(newUser);
  res.json({ success: true, user: newUser, savedToSupabase });
});

// Produce Listings
app.get('/api/produce', (req, res) => {
  const { role, sellerId, category, search } = req.query;
  let list = [...produceListings];

  if (sellerId) {
    list = list.filter((p) => p.sellerId === sellerId);
  }
  if (category && category !== 'All') {
    list = list.filter((p) => p.cropCategory === category);
  }
  if (search) {
    const q = String(search).toLowerCase();
    list = list.filter((p) => p.cropName.toLowerCase().includes(q) || p.variety.toLowerCase().includes(q) || p.location.district.toLowerCase().includes(q));
  }

  res.json(list);
});

app.post('/api/produce', (req, res) => {
  const body = req.body;
  const newListing: ProduceListing = {
    id: `prod_${Date.now()}`,
    sellerId: body.sellerId || users[0].id,
    sellerName: body.sellerName || users[0].name,
    sellerRole: body.sellerRole || 'farmer',
    cropName: body.cropName || 'Fresh Harvest Crop',
    cropCategory: body.cropCategory || 'Vegetables',
    variety: body.variety || 'Standard Local Variety',
    quantityAvailable: Number(body.quantityAvailable) || 50,
    minOrderQuantity: Number(body.minOrderQuantity) || 5,
    unit: body.unit || 'Quintal',
    pricePerUnit: Number(body.pricePerUnit) || 2000,
    marketReferencePrice: Number(body.marketReferencePrice) || Number(body.pricePerUnit) * 0.92,
    qualityGrade: body.qualityGrade || 'Grade A (Export/Premium)',
    moistureContentPercent: body.moistureContentPercent ? Number(body.moistureContentPercent) : 12,
    organicCertified: Boolean(body.organicCertified),
    harvestDate: body.harvestDate || new Date().toISOString().split('T')[0],
    availableUntil: body.availableUntil || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
    location: body.location || {
      district: 'Nashik',
      state: 'Maharashtra',
      pincode: '422001',
      mandiNearby: 'Lasalgaon APMC',
    },
    imageUrl: body.imageUrl || 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=800&q=80',
    description: body.description || 'Freshly harvested agricultural produce listed directly on FasalCart.',
    status: 'Available',
    createdAt: new Date().toISOString().split('T')[0],
  };

  produceListings.unshift(newListing);
  res.json({ success: true, produce: newListing });
});

app.delete('/api/produce/:id', (req, res) => {
  produceListings = produceListings.filter((p) => p.id !== req.params.id);
  res.json({ success: true });
});

// Crop Demands
app.get('/api/demands', (req, res) => {
  const { buyerId } = req.query;
  let list = [...cropDemands];
  if (buyerId) {
    list = list.filter((d) => d.buyerId === buyerId);
  }
  res.json(list);
});

app.post('/api/demands', (req, res) => {
  const body = req.body;
  const newDemand: CropDemand = {
    id: `dem_${Date.now()}`,
    buyerId: body.buyerId || 'user_buyer_1',
    buyerName: body.buyerName || 'Verified Buyer',
    buyerCompany: body.buyerCompany || 'National Sourcing Corp',
    cropName: body.cropName || 'Wheat',
    cropCategory: body.cropCategory || 'Grains & Cereals',
    varietyPreferred: body.varietyPreferred || 'Standard',
    quantityRequired: Number(body.quantityRequired) || 100,
    targetPricePerUnit: Number(body.targetPricePerUnit) || 2500,
    qualityGradeRequired: body.qualityGradeRequired || 'Grade A (Export/Premium)',
    maxMoisturePercent: body.maxMoisturePercent ? Number(body.maxMoisturePercent) : 12,
    deliveryLocation: body.deliveryLocation || {
      cityOrDistrict: 'Thane',
      state: 'Maharashtra',
      pincode: '421302',
      warehouseName: 'Central Sourcing Warehouse',
    },
    requiredByDate: body.requiredByDate || new Date(Date.now() + 10 * 86400000).toISOString().split('T')[0],
    urgency: body.urgency || 'Standard (1-2 weeks)',
    status: 'Open',
    createdAt: new Date().toISOString().split('T')[0],
    matchedListingsCount: 1,
  };

  cropDemands.unshift(newDemand);
  res.json({ success: true, demand: newDemand });
});

// Smart Matches
app.get('/api/matches', (req, res) => {
  const matches = computeMatches();
  res.json(matches);
});

// Orders & Logistics
app.get('/api/orders', (req, res) => {
  const { userId, role } = req.query;
  let list = [...orders];
  if (role === 'farmer' || role === 'fpo') {
    list = list.filter((o) => o.sellerId === userId || o.sellerRole === role);
  } else if (role === 'buyer') {
    list = list.filter((o) => o.buyerId === userId);
  }
  res.json(list);
});

app.post('/api/orders', (req, res) => {
  const { produceId, quantity, buyerId, buyerName, buyerCompany, buyerLocation } = req.body;
  const produce = produceListings.find((p) => p.id === produceId);

  if (!produce) {
    return res.status(404).json({ error: 'Produce listing not found' });
  }

  const orderQty = Number(quantity) || produce.minOrderQuantity || 10;
  const baseAmount = orderQty * produce.pricePerUnit;
  const logisticsCost = Math.round(orderQty * 85);
  const qualityAssuranceFee = Math.round(orderQty * 15);
  const platformFee = Math.round(baseAmount * 0.01);
  const totalAmount = baseAmount + logisticsCost + qualityAssuranceFee + platformFee;
  const netFarmerRealization = baseAmount - platformFee;

  // Deduct inventory
  produce.quantityAvailable = Math.max(0, produce.quantityAvailable - orderQty);
  if (produce.quantityAvailable === 0) {
    produce.status = 'Sold Out';
  }

  const orderNumber = `FC-2026-${produce.location.state.slice(0, 2).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const newOrder: Order = {
    id: `ord_${Date.now()}`,
    orderNumber,
    produceId: produce.id,
    cropName: produce.cropName,
    cropVariety: produce.variety,
    sellerId: produce.sellerId,
    sellerName: produce.sellerName,
    sellerRole: produce.sellerRole,
    sellerLocation: `${produce.location.district}, ${produce.location.state}`,
    buyerId: buyerId || 'user_buyer_1',
    buyerName: buyerName || 'Vikram Sharma',
    buyerCompany: buyerCompany || 'BigBasket Fresh Logistics',
    buyerLocation: buyerLocation || 'Central Warehouse Hub, Thane, Maharashtra',
    quantity: orderQty,
    unitPrice: produce.pricePerUnit,
    baseProduceAmount: baseAmount,
    logisticsCost,
    qualityAssuranceFee,
    platformFee,
    totalAmount,
    netFarmerRealization,
    status: 'Pending',
    paymentStatus: 'Escrow Deposited',
    orderDate: new Date().toISOString().split('T')[0],
    estimatedDeliveryDate: new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0],
    logisticsProvider: 'KisanGati Agri-Express Cold Logistics',
    vehicleNumber: 'MH 12 QX 7819 (10-Ton Container)',
    driverName: 'Prakash Shinde',
    driverPhone: '+91 98221 44556',
    currentLocation: 'Assigned for Farm-Gate Pickup',
    transitProgressPercent: 10,
    routeWeather: {
      originWeather: {
        locationName: produce.location.district,
        condition: 'Partly Cloudy',
        temperatureC: 29,
        humidityPercent: 62,
        precipitationRiskPercent: 10,
        advisory: 'Clear loading conditions at farm.',
        riskLevel: 'Low',
      },
      enRouteWeather: {
        locationName: 'Transit Highway Corridor',
        condition: 'Partly Cloudy',
        temperatureC: 28,
        humidityPercent: 70,
        precipitationRiskPercent: 20,
        advisory: 'Stable weather along transit corridor.',
        riskLevel: 'Low',
      },
      destinationWeather: {
        locationName: 'Buyer Fulfillment Center',
        condition: 'Sunny',
        temperatureC: 31,
        humidityPercent: 65,
        precipitationRiskPercent: 5,
        advisory: 'Unloading docks dry and operational.',
        riskLevel: 'Low',
      },
      overallAdvisory: 'Normal transit corridor conditions. Standard ventilation recommended.',
      perishableRiskScore: 'Safe',
    },
    timeline: [
      {
        status: 'Pending',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        description: `Order placed for ${orderQty} Quintals of ${produce.cropName}. ₹${totalAmount.toLocaleString()} deposited in secure Escrow.`,
        location: 'Platform Escrow Gateway',
      },
    ],
  };

  orders.unshift(newOrder);
  res.json({ success: true, order: newOrder });
});

app.put('/api/orders/:id/status', (req, res) => {
  const { status, note } = req.body;
  const order = orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  order.status = status as OrderStatus;

  // Advance progress percentage
  const progressMap: Record<OrderStatus, number> = {
    Pending: 10,
    Confirmed: 25,
    Processing: 40,
    Assigned: 55,
    'Picked Up': 70,
    'In Transit': 85,
    Delivered: 100,
    Cancelled: 0,
  };
  order.transitProgressPercent = progressMap[order.status] ?? order.transitProgressPercent;

  if (order.status === 'Delivered') {
    order.paymentStatus = 'Payment Released';
    order.actualDeliveryDate = new Date().toISOString().replace('T', ' ').slice(0, 16);
  }

  order.timeline.push({
    status: order.status,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    description: note || `Order transitioned to ${status}.`,
    location: order.currentLocation,
  });

  res.json({ success: true, order });
});

// Mandi Prices
app.get('/api/mandi-prices', (req, res) => {
  res.json(mandiPrices);
});

// Demand Forecasts
app.get('/api/forecasts', (req, res) => {
  res.json(forecasts);
});

// Reviews
app.get('/api/reviews', (req, res) => {
  res.json(reviews);
});

app.post('/api/reviews', (req, res) => {
  const body = req.body;
  const newReview: MarketplaceReview = {
    id: `rev_${Date.now()}`,
    userId: body.userId || 'user_1',
    userName: body.userName || 'Anonymous Farmer',
    userRole: body.userRole || 'farmer',
    userLocation: body.userLocation || 'Maharashtra, India',
    rating: Number(body.rating) || 5,
    title: body.title || 'Great platform experience!',
    comment: body.comment || 'Seamless agricultural trade without middlemen.',
    easeOfUseRating: Number(body.easeOfUseRating) || 5,
    fairPriceRating: Number(body.fairPriceRating) || 5,
    logisticsRating: Number(body.logisticsRating) || 5,
    verifiedTransaction: true,
    cropInvolved: body.cropInvolved,
    createdAt: new Date().toISOString().split('T')[0],
  };

  reviews.unshift(newReview);
  res.json({ success: true, review: newReview });
});

// Appointments API (Supabase Backend Integrated)
app.get('/api/appointments', async (req, res) => {
  if (supabaseServer) {
    try {
      const { data, error } = await supabaseServer
        .from('appointments')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && Array.isArray(data) && data.length > 0) {
        return res.json(data);
      }
    } catch (err: any) {
      console.warn('Supabase fetch appointments notice:', err?.message);
    }
  }
  res.json(appointments);
});

app.post('/api/appointments', async (req, res) => {
  const body = req.body;
  const referenceNumber =
    body.reference_number ||
    `APT-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

  const newAppointment = {
    id: `apt_${Date.now()}`,
    reference_number: referenceNumber,
    name: body.name || 'FasalCart User',
    phone: body.phone || '+91 98000 00000',
    email: body.email || '',
    role: body.role || 'farmer',
    appointment_type: body.appointment_type || 'Agri-Expert Consultation',
    preferred_date: body.preferred_date || new Date(Date.now() + 86400000).toISOString().split('T')[0],
    preferred_time_slot: body.preferred_time_slot || 'Morning (09:00 AM - 12:00 PM)',
    crop_type: body.crop_type || 'General Crops',
    land_area_or_quantity: body.land_area_or_quantity || '',
    village_or_city: body.village_or_city || 'Nashik',
    district: body.district || 'Nashik',
    state: body.state || 'Maharashtra',
    pincode: body.pincode || '422001',
    notes: body.notes || '',
    status: body.status || 'Confirmed',
    assigned_expert: body.assigned_expert || 'Dr. Virendra Patil (Senior Agronomist, MPKV)',
    created_at: new Date().toISOString(),
  };

  let savedToSupabase = false;
  let supabaseError = null;

  if (supabaseServer) {
    try {
      const { data, error } = await supabaseServer
        .from('appointments')
        .insert([newAppointment])
        .select();

      if (!error && data && data.length > 0) {
        savedToSupabase = true;
      } else if (error) {
        supabaseError = error.message;
        // Try fallback table 'appointment_bookings'
        const alt = await supabaseServer
          .from('appointment_bookings')
          .insert([newAppointment])
          .select();
        if (!alt.error) {
          savedToSupabase = true;
        }
      }
    } catch (err: any) {
      console.warn('Server Supabase insert error:', err?.message);
      supabaseError = err?.message;
    }
  }

  appointments.unshift(newAppointment);
  res.json({
    success: true,
    appointment: newAppointment,
    savedToSupabase,
    supabaseProjectId: SUPABASE_PROJECT_ID,
    supabaseError,
  });
});

app.get('/api/supabase-status', async (req, res) => {
  let connected = false;
  let errorMsg = null;
  if (supabaseServer) {
    try {
      const { data, error } = await supabaseServer
        .from('appointments')
        .select('count', { count: 'exact', head: true });
      if (!error) {
        connected = true;
      } else {
        errorMsg = error.message;
      }
    } catch (err: any) {
      errorMsg = err?.message;
    }
  }
  res.json({
    connected,
    projectId: SUPABASE_PROJECT_ID,
    url: SUPABASE_URL,
    hasAnonKey: Boolean(SUPABASE_ANON_KEY),
    error: errorMsg,
  });
});

// Admin Metrics
app.get('/api/admin/metrics', (req, res) => {
  const totalVolumeQuintals = orders.reduce((sum, o) => sum + o.quantity, 0) + 14820;
  const totalGMV = orders.reduce((sum, o) => sum + o.totalAmount, 0) + 48500000;
  const middlemenSavingsINR = Math.round(totalGMV * 0.18); // ~18% saved from standard APMC commission agents
  const farmerCount = users.filter((u) => u.role === 'farmer').length + 45200;
  const fpoCount = users.filter((u) => u.role === 'fpo').length + 1240;
  const buyerCount = users.filter((u) => u.role === 'buyer').length + 380;
  const activeOrdersCount = orders.filter((o) => o.status !== 'Delivered' && o.status !== 'Cancelled').length;

  res.json({
    totalGMV,
    totalVolumeQuintals,
    middlemenSavingsINR,
    farmerCount,
    fpoCount,
    buyerCount,
    activeOrdersCount,
    deliveredOrdersCount: orders.filter((o) => o.status === 'Delivered').length + 128,
    activeProduceListingsCount: produceListings.length,
    activeDemandsCount: cropDemands.length,
    averageRating: 4.9,
    onTimeDeliveryPercent: 98.6,
  });
});

// Gemini AI Chatbot (KrishiMitra / FasalMitra Agricultural Advisor)
app.post('/api/chat', async (req, res) => {
  const { message, userRole, language } = req.body;

  const systemInstruction = `You are "KrishiMitra" (कृषि मित्र), the expert Agricultural AI Advisor on the FasalCart platform (built for Smart India Hackathon).
Your role is to assist Indian Farmers, FPOs, Buyers, and Admins with:
1. Live Mandi price advice, APMC trend analysis, and fair price negotiation tips.
2. Crop preservation, moisture checking, and perishable cargo protection against route weather risks (rain, high humidity, temperature spikes).
3. Selling advice, best time to harvest, and matching with institutional buyers (e.g. BigBasket, Reliance Retail, ITC).
4. Agricultural guidance in simple, friendly, empathetic tone.
Respond in the language requested (English, Hindi हिन्दी, Marathi मराठी, Telugu తెలుగు, Tamil தமிழ்).
Keep answers concise, actionable, and encouraging with agricultural bullet points. Mention FasalCart features like 3-step listing, Smart Matching, Escrow payment security, and Delivery Route Weather Analysis when relevant.`;

  try {
    if (process.env.GEMINI_API_KEY) {
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: `[User Role: ${userRole || 'Farmer'}, Language: ${language || 'en'}] ${message}`,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      return res.json({ text: response.text || 'Namaste! KrishiMitra is here to assist with your crops and mandi sales.' });
    }
  } catch (err: any) {
    console.error('Gemini API call error (fallback enabled):', err?.message);
  }

  // Intelligent fallback responses if no API key or on transient error
  const fallbackAnswers: Record<string, string> = {
    default: `Namaste! I am KrishiMitra, your FasalCart AI Agri-Advisor. 
🌾 **Market Tip**: Current APMC mandi rates for Onion are ₹1,820/Qtl (Lasalgaon) and Wheat ₹2,620/Qtl (Sehore). On FasalCart, you get ~22% higher realization with zero middlemen commission!
🚚 **Logistics & Weather**: Always verify tarpaulin seals before dispatch if travelling through ghat corridors during monsoon showers.
✨ You can list your crop in 3 simple steps on your Farmer dashboard, or ask me any specific question about crop health, prices, or buyer matches!`,
  };

  res.json({ text: fallbackAnswers.default });
});

// ----------------- VITE MIDDLEWARE & STATIC SERVING -----------------

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FasalCart Server running on http://localhost:${PORT}`);
  });
}

startServer();
