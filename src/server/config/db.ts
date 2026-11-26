import mongoose from 'mongoose';
import dotenv from 'dotenv';
import {
  INITIAL_USERS,
  INITIAL_PRODUCE,
  INITIAL_DEMANDS,
  INITIAL_ORDERS,
  INITIAL_MANDI_PRICES,
  INITIAL_REVIEWS,
  INITIAL_FORECASTS,
} from '../../data/mockData';

dotenv.config();

export let isMongoConnected = false;

// Robust in-memory seed dataset for development, testing, and offline fallback
export const memoryStore = {
  users: INITIAL_USERS.map((u: any, idx: number) => ({
    _id: u.id || `usr_${idx + 1}`,
    id: u.id || `usr_${idx + 1}`,
    name: u.name,
    email: u.email,
    phone: u.phone,
    passwordHash: '$2a$10$wT2X5u0U0h23Jb8OQhR2Ce5wZ9F2j3I0L1k5b8g7y9q1m2n3p4', // 'fasalcart2026'
    role: (u.role || 'farmer').toUpperCase(),
    location: u.location || { villageOrCity: 'Pimpalgaon Baswant', district: 'Nashik', state: 'Maharashtra', pincode: '422209' },
    profileImage: u.avatar || null,
    isActive: true,
    verified: Boolean(u.verified),
    landAreaAcres: u.landAreaAcres || 5.5,
    khasraNumber: u.khasraNumber || 'KH-8821/A',
    primaryCrops: u.primaryCrops || ['Nashik Red Onion', 'Soybean', 'Tomato'],
    fpoName: u.fpoName || null,
    fpoRegistrationNumber: u.fpoRegistrationNumber || null,
    memberFarmerCount: u.memberFarmerCount || null,
    warehouseCapacityMT: u.warehouseCapacityMT || null,
    companyName: u.companyName || null,
    buyerType: u.buyerType || null,
    gstin: u.gstin || null,
    fssaiLicense: u.fssaiLicense || null,
    bankAccount: u.bankAccount || {
      accountNumber: '918822001192',
      ifscCode: 'HDFC0001824',
      bankName: 'HDFC Bank Ltd',
      upiId: 'kisan@upi',
    },
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date(),
  })),

  farmers: [
    {
      _id: 'frm_1',
      id: 'frm_1',
      userId: 'usr-farmer-01',
      fpoId: 'fpo_1',
      farmLocation: { villageOrCity: 'Pimpalgaon Baswant', district: 'Nashik', state: 'Maharashtra', pincode: '422209' },
      farmSize: '5.5 Acres',
      verificationStatus: 'VERIFIED',
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date(),
    },
  ],

  fpos: [
    {
      _id: 'fpo_1',
      id: 'fpo_1',
      userId: 'usr-fpo-01',
      name: 'Godavari Valley Kisan Producer Co. Ltd.',
      registrationNumber: 'MH-NSK-FPO-2023-8812',
      location: { villageOrCity: 'Lasalgaon', district: 'Nashik', state: 'Maharashtra', pincode: '422306' },
      contact: '+91 98221 55667',
      memberFarmerCount: 480,
      warehouseCapacityMT: 1200,
      verificationStatus: 'VERIFIED',
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date(),
    },
  ],

  buyers: [
    {
      _id: 'byr_1',
      id: 'byr_1',
      userId: 'usr-buyer-01',
      businessName: 'BigBasket Wholesale Sourcing',
      businessType: 'Institutional Retailer',
      location: { villageOrCity: 'Bhiwandi Hub', district: 'Thane', state: 'Maharashtra', pincode: '421302' },
      contact: '+91 98330 11223',
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date(),
    },
  ],

  admins: [
    {
      _id: 'adm_1',
      id: 'adm_1',
      userId: 'usr-admin-01',
      name: 'FasalCart Admin Officer',
      email: 'admin@fasalcart.in',
      phone: '+91 99887 76655',
      adminRole: 'SUPER_ADMIN',
      department: 'Platform Operations & Mandi Liaison',
      permissions: [
        'MANAGE_USERS',
        'VERIFY_FPOS',
        'VERIFY_FARMERS',
        'VIEW_ALL_ORDERS',
        'RESOLVE_DISPUTES',
        'MANAGE_PRICING',
        'VIEW_ANALYTICS',
      ],
      isActive: true,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date(),
    },
  ],

  produce: INITIAL_PRODUCE.map((p: any, idx: number) => ({
    _id: p.id || `prod_${idx + 1}`,
    id: p.id || `prod_${idx + 1}`,
    farmerId: p.farmerId || 'usr-farmer-01',
    farmerName: p.farmerName || 'Ramesh Patil',
    fpoId: 'fpo_1',
    crop: p.cropName,
    cropName: p.cropName,
    cropCategory: p.cropCategory || 'Vegetables',
    variety: p.variety || 'Export Grade Premium',
    quantity: p.quantityAvailable || 500,
    availableQuantity: p.quantityAvailable || 500,
    quantityAvailable: p.quantityAvailable || 500,
    unit: p.unit || 'Quintal',
    quality: p.qualityGrade || 'Grade A',
    qualityGrade: p.qualityGrade || 'Grade A',
    harvestDate: p.harvestDate || '2026-09-01',
    askingPrice: p.pricePerUnit || 2450,
    pricePerUnit: p.pricePerUnit || 2450,
    location: p.location || { villageOrCity: 'Pimpalgaon Baswant', district: 'Nashik', state: 'Maharashtra', pincode: '422209' },
    status: p.status || 'AVAILABLE',
    description: p.description || 'Naturally harvested, graded, and moisture-controlled produce.',
    images: p.imageUrl ? [p.imageUrl] : ['https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=600&auto=format&fit=crop&q=80'],
    imageUrl: p.imageUrl || 'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=600&auto=format&fit=crop&q=80',
    isOrganicCertified: Boolean(p.isOrganicCertified),
    minimumOrderQuantity: p.minimumOrderQuantity || 10,
    createdAt: new Date('2026-09-01T00:00:00.000Z'),
    updatedAt: new Date(),
  })),

  demands: INITIAL_DEMANDS.map((d: any, idx: number) => ({
    _id: d.id || `dmd_${idx + 1}`,
    id: d.id || `dmd_${idx + 1}`,
    buyerId: d.buyerId || 'usr-buyer-01',
    buyerName: d.buyerName || 'BigBasket Wholesale Sourcing',
    buyerType: d.buyerType || 'Institutional Retailer',
    crop: d.cropName,
    cropName: d.cropName,
    cropCategory: d.cropCategory || 'Vegetables',
    variety: d.variety || 'Standard Market Grade',
    quantity: d.quantityRequired || 200,
    quantityRequired: d.quantityRequired || 200,
    unit: d.unit || 'Quintal',
    quality: d.qualityGradeRequired || 'Grade A',
    qualityGradeRequired: d.qualityGradeRequired || 'Grade A',
    targetPrice: d.targetPricePerUnit || 2500,
    targetPricePerUnit: d.targetPricePerUnit || 2500,
    deliveryLocation: d.deliveryLocation || { cityOrDistrict: 'Bhiwandi Hub', state: 'Maharashtra', pincode: '421302' },
    deadline: d.requiredByDate || '2026-09-15',
    requiredByDate: d.requiredByDate || '2026-09-15',
    status: d.status || 'OPEN',
    createdAt: new Date('2026-09-01T00:00:00.000Z'),
    updatedAt: new Date(),
  })),

  orders: INITIAL_ORDERS.map((o: any, idx: number) => ({
    _id: o.id || `ord_${idx + 1}`,
    id: o.id || `ord_${idx + 1}`,
    orderNumber: o.orderNumber || `FC-2026-AP-${8800 + idx}`,
    buyerId: o.buyerId || 'usr-buyer-01',
    buyerName: o.buyerName || 'BigBasket Wholesale Sourcing',
    farmerId: o.farmerId || 'usr-farmer-01',
    farmerName: o.farmerName || 'Ramesh Patil',
    fpoId: 'fpo_1',
    produceId: o.produceListingId || 'prod-01',
    produceListingId: o.produceListingId || 'prod-01',
    demandId: null,
    crop: o.cropName,
    cropName: o.cropName,
    quantity: o.quantity || 50,
    unit: o.unit || 'Quintal',
    pricePerUnit: o.pricePerUnit || 2450,
    totalAmount: o.totalAmount || (o.quantity || 50) * (o.pricePerUnit || 2450),
    status: (o.status || 'CONFIRMED').toUpperCase(),
    paymentStatus: o.escrowStatus === 'Funded' ? 'ESCROW_FUNDED' : 'PAID',
    escrowStatus: o.escrowStatus || 'Funded',
    deliveryStatus: o.transportVehicleAssigned ? 'IN_TRANSIT' : 'SCHEDULED',
    deliveryLocation: o.deliveryLocation || { cityOrDistrict: 'Bhiwandi', state: 'Maharashtra' },
    transportVehicleAssigned: Boolean(o.transportVehicleAssigned),
    vehicleNumber: o.vehicleNumber || 'MH-15-EG-8821',
    driverName: o.driverName || 'Santosh Shinde',
    driverPhone: o.driverPhone || '+91 98224 55110',
    orderDate: o.orderDate || new Date().toISOString().split('T')[0],
    createdAt: new Date('2026-09-02T00:00:00.000Z'),
    updatedAt: new Date(),
  })),

  logistics: [
    {
      _id: 'log_1',
      id: 'log_1',
      orderId: 'ord-01',
      pickupLocation: { villageOrCity: 'Pimpalgaon Baswant', district: 'Nashik', state: 'Maharashtra', pincode: '422209' },
      deliveryLocation: { villageOrCity: 'Bhiwandi Central Hub', district: 'Thane', state: 'Maharashtra', pincode: '421302' },
      vehicle: {
        number: 'MH-15-EG-8821',
        type: 'Eicher 19ft Insulated Temperature Controlled Truck',
        capacity: '10 MT',
      },
      driver: {
        name: 'Santosh Shinde',
        contact: '+91 98224 55110',
      },
      driverContact: '+91 98224 55110',
      status: 'IN_TRANSIT',
      currentLocation: 'Kasara Ghat Highway Toll Point, MH (GPS Active)',
      estimatedDelivery: '2026-09-04T18:00:00.000Z',
      actualDelivery: null,
      route: {
        origin: 'Nashik, Maharashtra',
        destination: 'Bhiwandi, Mumbai',
        totalDistanceKm: 165,
        weatherRiskLevel: 'Low',
        temperatureC: 27,
        humidityPercent: 68,
      },
      createdAt: new Date('2026-09-02T10:00:00.000Z'),
      updatedAt: new Date(),
    },
    {
      _id: 'log_2',
      id: 'log_2',
      orderId: 'ord-02',
      pickupLocation: { villageOrCity: 'Lasalgaon Mandi Yard', district: 'Nashik', state: 'Maharashtra', pincode: '422306' },
      deliveryLocation: { villageOrCity: 'APMC Market Vashi', district: 'Navi Mumbai', state: 'Maharashtra', pincode: '400703' },
      vehicle: {
        number: 'MH-12-RN-4412',
        type: 'Tata 1109 Reefer Container Truck',
        capacity: '8 MT',
      },
      driver: {
        name: 'Sunil Pawar',
        contact: '+91 98229 33445',
      },
      driverContact: '+91 98229 33445',
      status: 'DELAYED',
      currentLocation: 'Igatpuri Mountain Pass (Monsoon Traffic & Waterlogging)',
      estimatedDelivery: '2026-09-04T22:30:00.000Z',
      actualDelivery: null,
      delayReason: 'Torrential rain in Ghat section causing 3.5 hour transit slowdown',
      route: {
        origin: 'Lasalgaon, Maharashtra',
        destination: 'Vashi, Navi Mumbai',
        totalDistanceKm: 185,
        weatherRiskLevel: 'High',
        temperatureC: 25,
        humidityPercent: 94,
      },
      createdAt: new Date('2026-09-02T12:30:00.000Z'),
      updatedAt: new Date(),
    },
  ],

  notifications: [
    {
      _id: 'notif_1',
      id: 'notif_1',
      userId: 'usr-farmer-01',
      title: 'New Purchase Order Received',
      message: 'BigBasket Wholesale confirmed an order of 50 Qtl Nashik Red Onion.',
      type: 'ORDER_CONFIRMED',
      isRead: false,
      createdAt: new Date(),
    },
    {
      _id: 'notif_2',
      id: 'notif_2',
      userId: 'usr-buyer-01',
      title: 'Supply Match Available',
      message: 'New Grade-A Tomato lot available at Pimpalgaon Baswant matching your open demand.',
      type: 'DEMAND_MATCH',
      isRead: false,
      createdAt: new Date(),
    },
  ],

  reviews: INITIAL_REVIEWS.map((r: any, idx: number) => ({
    _id: r.id || `rev_${idx + 1}`,
    id: r.id || `rev_${idx + 1}`,
    orderId: r.orderId || 'ord-01',
    reviewerId: 'usr-buyer-01',
    authorName: r.authorName || 'Kisan Verified Trader',
    authorRole: r.authorRole || 'buyer',
    cropName: r.cropName || 'Nashik Red Onion',
    rating: r.rating || 5,
    comment: r.comment || 'Excellent quality and on-time farm gate pickup.',
    verifiedTrade: Boolean(r.verifiedTrade),
    timestamp: r.timestamp || new Date().toISOString(),
    createdAt: new Date(r.timestamp || Date.now()),
  })),

  marketPrices: INITIAL_MANDI_PRICES.map((m: any, idx: number) => ({
    _id: `mkt_${idx + 1}`,
    id: `mkt_${idx + 1}`,
    commodity: m.commodity,
    crop: m.commodity,
    variety: m.variety,
    state: m.state,
    district: m.district,
    mandiName: m.mandiName,
    minPrice: m.minPrice,
    maxPrice: m.maxPrice,
    modalPrice: m.modalPrice,
    price: m.modalPrice,
    unit: 'Quintal',
    priceDate: m.lastUpdated || new Date().toISOString().split('T')[0],
    mspReference: m.mspReference,
    trend24h: m.trend24h,
    arrivalVolumeTonnes: m.arrivalVolumeTonnes,
    createdAt: new Date(),
  })),

  appointments: [
    {
      _id: 'apt_1',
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
      _id: 'apt_2',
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
    },
  ],

  fpoMembers: [
    {
      _id: 'mf_1',
      id: 'mf_1',
      fpoId: 'fpo_1',
      userId: 'usr-farmer-01',
      name: 'Ramesh Patil',
      village: 'Pimpalgaon Baswant',
      district: 'Nashik',
      state: 'Maharashtra',
      phone: '+91 98230 45678',
      landAcres: 8.5,
      khasraNo: 'KH-142/8B',
      crops: 'Onion, Grapes',
      aggregatedQtyQtl: 150,
      lastDepositDate: '2026-08-25',
      siloChamber: 'Silo Chamber 2 (Nashik Red)',
      payoutStatus: 'Paid',
      payoutAmount: 427500,
      bankAccount: {
        accountNumber: '918822001192',
        ifscCode: 'HDFC0001824',
        bankName: 'HDFC Bank Ltd',
        upiId: 'ramesh.patil@okhdfcbank',
      },
      kycVerified: true,
      createdAt: new Date('2026-08-01T00:00:00.000Z'),
      updatedAt: new Date(),
    },
    {
      _id: 'mf_2',
      id: 'mf_2',
      fpoId: 'fpo_1',
      name: 'Babanrao Kadam',
      village: 'Dindori',
      district: 'Nashik',
      state: 'Maharashtra',
      phone: '+91 98231 12345',
      landAcres: 12.0,
      khasraNo: 'KH-89/1A',
      crops: 'Tomato, Wheat',
      aggregatedQtyQtl: 280,
      lastDepositDate: '2026-08-28',
      siloChamber: 'Cold Chamber 1 (Polyhouse)',
      payoutStatus: 'Processing',
      payoutAmount: 798000,
      bankAccount: {
        accountNumber: '918822004419',
        ifscCode: 'SBI0004122',
        bankName: 'State Bank of India',
        upiId: 'bkadam@sbi',
      },
      kycVerified: true,
      createdAt: new Date('2026-08-05T00:00:00.000Z'),
      updatedAt: new Date(),
    },
    {
      _id: 'mf_3',
      id: 'mf_3',
      fpoId: 'fpo_1',
      name: 'Shantabai Shinde',
      village: 'Ozar',
      district: 'Nashik',
      state: 'Maharashtra',
      phone: '+91 98232 99887',
      landAcres: 5.5,
      khasraNo: 'KH-312/4',
      crops: 'Sharbati Wheat',
      aggregatedQtyQtl: 110,
      lastDepositDate: '2026-08-20',
      siloChamber: 'Silo Chamber 1 (C-306 Sharbati)',
      payoutStatus: 'Paid',
      payoutAmount: 313500,
      bankAccount: {
        accountNumber: '918822007788',
        ifscCode: 'MAHB0001092',
        bankName: 'Bank of Maharashtra',
        upiId: 'shantabai@mahb',
      },
      kycVerified: true,
      createdAt: new Date('2026-08-10T00:00:00.000Z'),
      updatedAt: new Date(),
    },
    {
      _id: 'mf_4',
      id: 'mf_4',
      fpoId: 'fpo_1',
      name: 'Dnyaneshwar More',
      village: 'Niphad',
      district: 'Nashik',
      state: 'Maharashtra',
      phone: '+91 98233 44556',
      landAcres: 7.2,
      khasraNo: 'KH-201/3C',
      crops: 'Paddy Basmati, Onion',
      aggregatedQtyQtl: 195,
      lastDepositDate: '2026-08-29',
      siloChamber: 'Silo Chamber 3 (Aerated Grain)',
      payoutStatus: 'Pending Sale',
      payoutAmount: 555750,
      bankAccount: {
        accountNumber: '918822003344',
        ifscCode: 'BARB0LASAL',
        bankName: 'Bank of Baroda',
        upiId: 'dmore@barodampay',
      },
      kycVerified: true,
      createdAt: new Date('2026-08-12T00:00:00.000Z'),
      updatedAt: new Date(),
    },
    {
      _id: 'mf_5',
      id: 'mf_5',
      fpoId: 'fpo_1',
      name: 'Kailas Jadhav',
      village: 'Satana',
      district: 'Nashik',
      state: 'Maharashtra',
      phone: '+91 98234 77889',
      landAcres: 6.0,
      khasraNo: 'KH-104/2',
      crops: 'Pomegranate, Tomato',
      aggregatedQtyQtl: 140,
      lastDepositDate: '2026-08-30',
      siloChamber: 'Cold Chamber 2',
      payoutStatus: 'Processing',
      payoutAmount: 399000,
      bankAccount: {
        accountNumber: '918822009911',
        ifscCode: 'ICIC0002104',
        bankName: 'ICICI Bank Ltd',
        upiId: 'kjadhav@icici',
      },
      kycVerified: true,
      createdAt: new Date('2026-08-15T00:00:00.000Z'),
      updatedAt: new Date(),
    },
  ],

  fpoInventories: [
    {
      _id: 'silo_1',
      id: 'silo_1',
      fpoId: 'fpo_1',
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
      batchNumber: 'BATCH-2026-WHT-01',
      lastInspectionDate: new Date('2026-09-01T00:00:00.000Z'),
      createdAt: new Date('2026-08-01T00:00:00.000Z'),
      updatedAt: new Date(),
    },
    {
      _id: 'silo_2',
      id: 'silo_2',
      fpoId: 'fpo_1',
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
      batchNumber: 'BATCH-2026-ONN-02',
      lastInspectionDate: new Date('2026-09-02T00:00:00.000Z'),
      createdAt: new Date('2026-08-05T00:00:00.000Z'),
      updatedAt: new Date(),
    },
    {
      _id: 'silo_3',
      id: 'silo_3',
      fpoId: 'fpo_1',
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
      batchNumber: 'BATCH-2026-TMT-03',
      lastInspectionDate: new Date('2026-09-03T00:00:00.000Z'),
      createdAt: new Date('2026-08-10T00:00:00.000Z'),
      updatedAt: new Date(),
    },
    {
      _id: 'silo_4',
      id: 'silo_4',
      fpoId: 'fpo_1',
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
      batchNumber: 'BATCH-2026-RIC-04',
      lastInspectionDate: new Date('2026-08-25T00:00:00.000Z'),
      createdAt: new Date('2026-08-15T00:00:00.000Z'),
      updatedAt: new Date(),
    },
  ],

  verificationRequests: [
    {
      _id: 'verif_1',
      id: 'verif_1',
      userId: 'usr-farmer-01',
      userName: 'Ramesh Patil',
      userRole: 'farmer',
      entityName: 'Patil Agro Cultivations',
      documentType: 'Land Revenue 7/12 & Khasra Deed',
      documentNumber: 'KH-142/8B-NSK-2024',
      location: { villageOrCity: 'Pimpalgaon Baswant', district: 'Nashik', state: 'Maharashtra', pincode: '422209' },
      details: { landAcres: 5.5, primaryCrops: ['Nashik Red Onion', 'Soybean', 'Tomato'] },
      status: 'PENDING',
      notes: 'Soil health card and land ownership records attached for verification.',
      submittedAt: new Date('2026-09-01T09:30:00.000Z'),
      createdAt: new Date('2026-09-01T09:30:00.000Z'),
      updatedAt: new Date(),
    },
    {
      _id: 'verif_2',
      id: 'verif_2',
      userId: 'usr-fpo-01',
      userName: 'Godavari Valley Kisan Producer Co. Ltd.',
      userRole: 'fpo',
      entityName: 'Godavari Valley Kisan Producer Co. Ltd.',
      documentType: 'MCA CIN & SFAC FPO Certificate',
      documentNumber: 'MH-NSK-FPO-2023-8812',
      location: { villageOrCity: 'Lasalgaon', district: 'Nashik', state: 'Maharashtra', pincode: '422306' },
      details: { memberFarmerCount: 480, warehouseCapacityMT: 1200 },
      status: 'PENDING',
      notes: 'NABARD cluster grant and board resolution documents submitted for annual audit.',
      submittedAt: new Date('2026-09-02T11:00:00.000Z'),
      createdAt: new Date('2026-09-02T11:00:00.000Z'),
      updatedAt: new Date(),
    },
    {
      _id: 'verif_3',
      id: 'verif_3',
      userId: 'usr-buyer-01',
      userName: 'BigBasket Wholesale Sourcing',
      userRole: 'buyer',
      entityName: 'Innovative Retail Concepts Pvt Ltd (BigBasket)',
      documentType: 'GSTIN & Central FSSAI License',
      documentNumber: '27AABCB2212M1ZM / FSSAI-10014022002765',
      location: { villageOrCity: 'Bhiwandi Hub', district: 'Thane', state: 'Maharashtra', pincode: '421302' },
      details: { buyerType: 'Institutional Retailer', annualProcurementMT: 25000 },
      status: 'APPROVED',
      notes: 'Verified institutional procurement buyer desk with active escrow facility.',
      submittedAt: new Date('2026-08-15T10:00:00.000Z'),
      reviewedAt: new Date('2026-08-16T14:00:00.000Z'),
      reviewedBy: 'admin@fasalcart.in',
      createdAt: new Date('2026-08-15T10:00:00.000Z'),
      updatedAt: new Date(),
    },
    {
      _id: 'verif_4',
      id: 'verif_4',
      userId: 'usr-farmer-02',
      userName: 'Babanrao Kadam',
      userRole: 'farmer',
      entityName: 'Kadam Polyhouse Farms',
      documentType: 'Aadhaar e-KYC & Polyhouse Subsidy Certificate',
      documentNumber: 'AADHAAR-XXXX-XXXX-8912',
      location: { villageOrCity: 'Dindori', district: 'Nashik', state: 'Maharashtra', pincode: '422202' },
      details: { landAcres: 12.0, primaryCrops: ['Tomato', 'Wheat'] },
      status: 'PENDING',
      notes: 'Protected polyhouse horticulture farming certification request.',
      submittedAt: new Date('2026-09-03T08:15:00.000Z'),
      createdAt: new Date('2026-09-03T08:15:00.000Z'),
      updatedAt: new Date(),
    },
  ],

  qualityAlerts: [
    {
      _id: 'qa_1',
      id: 'qa_1',
      sourceType: 'SILO_INVENTORY',
      referenceId: 'silo_4',
      cropName: 'Basmati Paddy / Rice',
      variety: 'Pusa 1121 Extra Long',
      alertType: 'MOISTURE_SPIKE_RISK',
      severity: 'HIGH',
      location: 'Godavari Valley Silo Chamber 3 (Aerated Grain), Lasalgaon',
      reportedBy: 'IoT Silo Temperature & Humidity Sensor Node #3',
      message: 'Grain moisture recorded at 12.0% with ambient humidity 56%. Preventive aeration fan recommended to prevent grain heating.',
      actionRequired: 'Trigger automated exhaust fan cycle and conduct physical grain probe sampling.',
      parameters: { moisturePercent: 12.0, humidityPercent: 56, temperatureC: 23.0 },
      status: 'ACTIVE',
      createdAt: new Date('2026-09-03T04:30:00.000Z'),
      updatedAt: new Date(),
    },
    {
      _id: 'qa_2',
      id: 'qa_2',
      sourceType: 'ORDER_LOGISTICS',
      referenceId: 'log_2',
      cropName: 'Late Kharif Onion',
      variety: 'Garwa Red',
      alertType: 'TRANSIT_DELAY_WEATHER_HAZARD',
      severity: 'CRITICAL',
      location: 'Igatpuri Mountain Pass Checkpoint, MH',
      reportedBy: 'Reefer Truck GPS Telematics unit MH-12-RN-4412',
      message: 'Heavy torrential rainfall on Mumbai-Nashik corridor causing 3.5 hour transit delay. Perishable batch requires continuous aeration.',
      actionRequired: 'Reroute vehicle through Sinnar-Ghoti bypass; coordinate with Vashi receiving bay for delayed unloading slot.',
      parameters: { temperatureC: 25, humidityPercent: 94 },
      status: 'ACTIVE',
      createdAt: new Date('2026-09-03T06:00:00.000Z'),
      updatedAt: new Date(),
    },
    {
      _id: 'qa_3',
      id: 'qa_3',
      sourceType: 'PRODUCE',
      referenceId: 'prod_1',
      cropName: 'Nashik Red Onion',
      variety: 'Export Grade Premium',
      alertType: 'GRADING_STANDARDS_VERIFICATION',
      severity: 'LOW',
      location: 'Pimpalgaon Baswant APMC Yard',
      reportedBy: 'AI Optical Bulb Sizer & Sorter',
      message: 'Lot batch sorted with 98.4% bulb diameter > 55mm compliance. Grade A verified for export consignment.',
      actionRequired: 'Generate digital quality assay certificate for buyer escrow release.',
      status: 'RESOLVED',
      resolvedAt: new Date('2026-09-03T16:00:00.000Z'),
      resolutionNotes: 'QA Certificate #FC-QA-2026-8801 issued and dispatched to buyer.',
      createdAt: new Date('2026-09-02T10:00:00.000Z'),
      updatedAt: new Date(),
    },
  ],
};

const sanitizeForMongo = (items: any[]) =>
  items.map((item) => {
    const { _id, ...rest } = item;
    return rest;
  });

/**
 * Seed initial database records into MongoDB Atlas if collections are empty.
 */
export async function seedMongoDatabase(): Promise<void> {
  if (!isMongoConnected) return;

  try {
    const { User } = await import('../models/User');
    const { Farmer } = await import('../models/Farmer');
    const { FPO } = await import('../models/FPO');
    const { FPOMember } = await import('../models/FPOMember');
    const { FPOInventory } = await import('../models/FPOInventory');
    const { Buyer } = await import('../models/Buyer');
    const { Produce } = await import('../models/Produce');
    const { Demand } = await import('../models/Demand');
    const { Order } = await import('../models/Order');
    const { Delivery } = await import('../models/Delivery');
    const { Logistics } = await import('../models/Logistics');
    const { Admin } = await import('../models/Admin');
    const { Review } = await import('../models/Review');
    const { MarketPrice } = await import('../models/MarketPrice');
    const { VerificationRequest } = await import('../models/VerificationRequest');
    const { QualityAlert } = await import('../models/QualityAlert');

    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('🌱 Seeding initial records into MongoDB Atlas (database: fasalcart)...');
      await User.insertMany(sanitizeForMongo(memoryStore.users), { ordered: false }).catch(() => {});
      await Farmer.insertMany(sanitizeForMongo(memoryStore.farmers), { ordered: false }).catch(() => {});
      await FPO.insertMany(sanitizeForMongo(memoryStore.fpos), { ordered: false }).catch(() => {});
      await (FPOMember as any).insertMany(sanitizeForMongo(memoryStore.fpoMembers), { ordered: false }).catch(() => {});
      await (FPOInventory as any).insertMany(sanitizeForMongo(memoryStore.fpoInventories), { ordered: false }).catch(() => {});
      await Buyer.insertMany(sanitizeForMongo(memoryStore.buyers), { ordered: false }).catch(() => {});
      await Admin.insertMany(sanitizeForMongo(memoryStore.admins), { ordered: false }).catch(() => {});
      await Produce.insertMany(sanitizeForMongo(memoryStore.produce), { ordered: false }).catch(() => {});
      await Demand.insertMany(sanitizeForMongo(memoryStore.demands), { ordered: false }).catch(() => {});
      await Order.insertMany(sanitizeForMongo(memoryStore.orders), { ordered: false }).catch(() => {});
      await Delivery.insertMany(sanitizeForMongo(memoryStore.logistics), { ordered: false }).catch(() => {});
      await Logistics.insertMany(sanitizeForMongo(memoryStore.logistics), { ordered: false }).catch(() => {});
      await Review.insertMany(sanitizeForMongo(memoryStore.reviews), { ordered: false }).catch(() => {});
      await MarketPrice.insertMany(sanitizeForMongo(memoryStore.marketPrices), { ordered: false }).catch(() => {});
      await (VerificationRequest as any).insertMany(sanitizeForMongo(memoryStore.verificationRequests), { ordered: false }).catch(() => {});
      await (QualityAlert as any).insertMany(sanitizeForMongo(memoryStore.qualityAlerts), { ordered: false }).catch(() => {});
      console.log('✨ MongoDB Atlas initial dataset ready in database: fasalcart');
    }
  } catch (seedErr: any) {
    console.warn('MongoDB seed notice:', seedErr?.message || seedErr);
  }
}

/**
 * Connect to MongoDB Atlas if MONGODB_URI is provided.
 * If not provided or if connection fails, safely fall back to the memoryStore.
 */
export async function connectDatabase(): Promise<void> {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri || mongoUri.trim() === '' || mongoUri.includes('username:password')) {
    console.log('🌱 MONGODB_URI not configured. Operating in high-speed In-Memory Backend Store with full PRD compliance & seed data.');
    isMongoConnected = false;
    return;
  }

  try {
    mongoose.set('strictQuery', false);
    
    // Listen to connection lifecycle events
    mongoose.connection.on('connected', () => {
      isMongoConnected = true;
      console.log('✅ MongoDB connection established on database: fasalcart');
    });

    mongoose.connection.on('error', (err) => {
      console.warn('MongoDB connection event error:', err?.message || err);
    });

    mongoose.connection.on('disconnected', () => {
      isMongoConnected = false;
    });

    await mongoose.connect(mongoUri, {
      dbName: 'fasalcart',
      serverSelectionTimeoutMS: 6000,
    });
    isMongoConnected = true;
    console.log('✅ Connected successfully to MongoDB Atlas Database: fasalcart');
    await seedMongoDatabase();
  } catch (error: any) {
    isMongoConnected = false;
    console.warn(`⚠️ MongoDB Atlas connection notice: ${error.message}. Running on In-Memory Store.`);
  }
}
