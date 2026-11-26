import express from 'express';
import { z } from 'zod';
import { memoryStore, isMongoConnected } from '../config/db';
import { FPOMember } from '../models/FPOMember';
import { FPOInventory } from '../models/FPOInventory';
import { Produce } from '../models/Produce';
import { Demand } from '../models/Demand';
import { Order } from '../models/Order';

const router = express.Router();

// Schema Validators
const addMemberSchema = z.object({
  fpoId: z.string().optional().default('fpo_1'),
  name: z.string().min(2),
  village: z.string().min(2),
  district: z.string().optional().default('Nashik'),
  state: z.string().optional().default('Maharashtra'),
  phone: z.string().min(8),
  landAcres: z.number().optional().default(5.0),
  khasraNo: z.string().optional().default('KH-101/A'),
  crops: z.string().optional().default('Onion, Wheat'),
  aggregatedQtyQtl: z.number().optional().default(0),
  siloChamber: z.string().optional().default('Silo Chamber 1'),
  payoutStatus: z.enum(['Paid', 'Processing', 'Pending Sale']).optional().default('Pending Sale'),
  payoutAmount: z.number().optional().default(0),
  kycVerified: z.boolean().optional().default(true),
});

const addInventorySchema = z.object({
  fpoId: z.string().optional().default('fpo_1'),
  name: z.string().min(2),
  type: z.enum(['Cold Silo', 'Grain Aerated Silo', 'Ventilated Shed', 'Grading Station']).optional().default('Grain Aerated Silo'),
  crop: z.string().min(2),
  variety: z.string().optional().default('Standard'),
  currentOccupancyMT: z.number().min(0),
  totalCapacityMT: z.number().min(1),
  temperatureC: z.number().optional().default(22.0),
  humidityPercent: z.number().optional().default(55),
  qualityGrade: z.string().optional().default('Grade A (Export/Premium)'),
  moisturePercent: z.number().optional().default(10.0),
  status: z.enum(['Optimal', 'Ready for Dispatch', 'Inspection Due']).optional().default('Optimal'),
  batchNumber: z.string().optional(),
});

// ==========================================
// 1. STATS & OVERVIEW
// ==========================================
router.get('/stats', async (req, res) => {
  try {
    const fpoId = (req.query.fpoId as string) || 'fpo_1';

    let membersCount = 0;
    let totalAggregatedMT = 0;
    let totalCapacityMT = 3200;
    let totalDisbursedINR = 0;
    let escrowPendingINR = 0;
    let activeDealsCount = 0;

    if (isMongoConnected) {
      membersCount = await (FPOMember as any).countDocuments({ fpoId });
      const inventories = await (FPOInventory as any).find({ fpoId });
      totalAggregatedMT = inventories.reduce((sum: number, inv: any) => sum + (inv.currentOccupancyMT || 0), 0);
      const capSum = inventories.reduce((sum: number, inv: any) => sum + (inv.totalCapacityMT || 0), 0);
      if (capSum > 0) totalCapacityMT = capSum;

      const paidMembers = await (FPOMember as any).find({ fpoId, payoutStatus: 'Paid' });
      totalDisbursedINR = paidMembers.reduce((sum: number, m: any) => sum + (m.payoutAmount || m.aggregatedQtyQtl * 2850 * 0.985), 0);

      const processingMembers = await (FPOMember as any).find({ fpoId, payoutStatus: { $in: ['Processing', 'Pending Sale'] } });
      escrowPendingINR = processingMembers.reduce((sum: number, m: any) => sum + (m.payoutAmount || m.aggregatedQtyQtl * 2850 * 0.985), 0);

      activeDealsCount = await (Demand as any).countDocuments({ status: 'OPEN' });
    } else {
      const members = memoryStore.fpoMembers.filter((m) => m.fpoId === fpoId || !m.fpoId);
      membersCount = members.length;
      const inventories = memoryStore.fpoInventories.filter((i) => i.fpoId === fpoId || !i.fpoId);
      totalAggregatedMT = inventories.reduce((sum, inv) => sum + (inv.currentOccupancyMT || 0), 0);
      const capSum = inventories.reduce((sum, inv) => sum + (inv.totalCapacityMT || 0), 0);
      if (capSum > 0) totalCapacityMT = capSum;

      totalDisbursedINR = members
        .filter((m) => m.payoutStatus === 'Paid')
        .reduce((sum, m) => sum + (m.payoutAmount || m.aggregatedQtyQtl * 2850 * 0.985), 0);

      escrowPendingINR = members
        .filter((m) => m.payoutStatus !== 'Paid')
        .reduce((sum, m) => sum + (m.payoutAmount || m.aggregatedQtyQtl * 2850 * 0.985), 0);

      activeDealsCount = memoryStore.demands.length;
    }

    res.json({
      success: true,
      data: {
        membersCount: membersCount || 5,
        totalAggregatedMT: totalAggregatedMT || 1500,
        totalCapacityMT: totalCapacityMT || 2200,
        occupancyRate: totalCapacityMT > 0 ? ((totalAggregatedMT / totalCapacityMT) * 100).toFixed(1) : '68.2',
        totalDisbursedINR: Math.round(totalDisbursedINR) || 741000,
        escrowPendingINR: Math.round(escrowPendingINR) || 1752750,
        activeDealsCount: activeDealsCount || 3,
        realizationLiftPercent: 24.2,
      },
    });
  } catch (error: any) {
    console.error('FPO stats error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch FPO statistics', error: error.message });
  }
});

// ==========================================
// 2. MEMBER FARMERS MANAGEMENT
// ==========================================

// GET members (with search and status filters)
router.get('/members', async (req, res) => {
  try {
    const fpoId = (req.query.fpoId as string) || 'fpo_1';
    const search = (req.query.search as string || '').toLowerCase();
    const payoutStatus = req.query.payoutStatus as string;

    if (isMongoConnected) {
      let query: any = {};
      if (fpoId) query.fpoId = fpoId;
      if (payoutStatus && payoutStatus !== 'All') query.payoutStatus = payoutStatus;
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { village: { $regex: search, $options: 'i' } },
          { crops: { $regex: search, $options: 'i' } },
          { khasraNo: { $regex: search, $options: 'i' } },
        ];
      }

      const members = await (FPOMember as any).find(query).sort({ createdAt: -1 });
      if (members.length > 0) {
        return res.json({ success: true, count: members.length, data: members });
      }
    }

    // Fallback to memoryStore
    let list = memoryStore.fpoMembers;
    if (search) {
      list = list.filter(
        (m) =>
          m.name.toLowerCase().includes(search) ||
          m.village.toLowerCase().includes(search) ||
          m.crops.toLowerCase().includes(search) ||
          m.khasraNo.toLowerCase().includes(search)
      );
    }
    if (payoutStatus && payoutStatus !== 'All') {
      list = list.filter((m) => m.payoutStatus === payoutStatus);
    }

    res.json({ success: true, count: list.length, data: list });
  } catch (error: any) {
    console.error('Get FPO members error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch FPO members', error: error.message });
  }
});

// GET members by fpoId parameter
router.get('/:fpoId/members', async (req, res) => {
  try {
    const { fpoId } = req.params;
    if (isMongoConnected) {
      const members = await (FPOMember as any).find({ fpoId }).sort({ createdAt: -1 });
      if (members.length > 0) {
        return res.json({ success: true, count: members.length, data: members });
      }
    }
    const members = memoryStore.fpoMembers.filter((m) => m.fpoId === fpoId || !m.fpoId);
    res.json({ success: true, count: members.length, data: members });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch FPO members', error: error.message });
  }
});

// POST - Register new member farmer
router.post('/members', async (req, res) => {
  try {
    const parsed = addMemberSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors: parsed.error.issues });
    }

    const data = parsed.data;
    const rate = 2850;
    const gross = (data.aggregatedQtyQtl || 0) * rate;
    const payoutAmount = Math.round(gross * 0.985);

    const memberPayload = {
      ...data,
      payoutAmount: data.payoutAmount || payoutAmount,
      bankAccount: {
        accountNumber: '918822001192',
        ifscCode: 'HDFC0001824',
        bankName: 'HDFC Bank Ltd',
        upiId: 'kisan@upi',
      },
      lastDepositDate: new Date().toISOString().split('T')[0],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (isMongoConnected) {
      const newMember = await (FPOMember as any).create(memberPayload);
      const item = newMember.toObject ? newMember.toObject() : newMember;
      (memoryStore.fpoMembers as any).unshift({ ...item, id: String(item._id || item.id) });
      return res.status(201).json({ success: true, message: 'Member farmer onboarded successfully', data: item });
    }

    const id = `mf_${Date.now()}`;
    const memoryItem = {
      _id: id,
      id,
      ...memberPayload,
    };
    (memoryStore.fpoMembers as any).unshift(memoryItem);

    res.status(201).json({ success: true, message: 'Member farmer onboarded successfully', data: memoryItem });
  } catch (error: any) {
    console.error('Create member error:', error);
    res.status(500).json({ success: false, message: 'Failed to create member', error: error.message });
  }
});

// PUT - Update member farmer details / KYC / Payout status
router.put('/members/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (isMongoConnected) {
      const updated = await (FPOMember as any).findOneAndUpdate(
        { $or: [{ _id: id }, { id }] },
        { ...updates, updatedAt: new Date() },
        { new: true }
      );
      if (updated) {
        const idx = memoryStore.fpoMembers.findIndex((m) => m._id === id || m.id === id);
        if (idx !== -1) memoryStore.fpoMembers[idx] = { ...memoryStore.fpoMembers[idx], ...updated.toObject() };
        return res.json({ success: true, message: 'Member farmer updated successfully', data: updated });
      }
    }

    const idx = memoryStore.fpoMembers.findIndex((m) => m._id === id || m.id === id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Member farmer not found' });
    }

    memoryStore.fpoMembers[idx] = {
      ...memoryStore.fpoMembers[idx],
      ...updates,
      updatedAt: new Date(),
    };

    res.json({ success: true, message: 'Member farmer updated successfully', data: memoryStore.fpoMembers[idx] });
  } catch (error: any) {
    console.error('Update member error:', error);
    res.status(500).json({ success: false, message: 'Failed to update member', error: error.message });
  }
});

// DELETE - Remove member farmer
router.delete('/members/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (isMongoConnected) {
      await (FPOMember as any).findOneAndDelete({ $or: [{ _id: id }, { id }] });
    }

    const idx = memoryStore.fpoMembers.findIndex((m) => m._id === id || m.id === id);
    if (idx !== -1) {
      memoryStore.fpoMembers.splice(idx, 1);
    }

    res.json({ success: true, message: 'Member farmer removed successfully' });
  } catch (error: any) {
    console.error('Delete member error:', error);
    res.status(500).json({ success: false, message: 'Failed to remove member', error: error.message });
  }
});

// ==========================================
// 3. WAREHOUSE & SILO INVENTORY MANAGEMENT
// ==========================================

// GET all inventory / silo chambers
router.get('/inventory', async (req, res) => {
  try {
    const fpoId = (req.query.fpoId as string) || 'fpo_1';

    if (isMongoConnected) {
      const silos = await (FPOInventory as any).find({ fpoId }).sort({ createdAt: -1 });
      if (silos.length > 0) {
        return res.json({ success: true, count: silos.length, data: silos });
      }
    }

    const list = memoryStore.fpoInventories.filter((i) => i.fpoId === fpoId || !i.fpoId);
    res.json({ success: true, count: list.length, data: list });
  } catch (error: any) {
    console.error('Get inventory error:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch silo inventory', error: error.message });
  }
});

// POST - Add new silo chamber or storage room
router.post('/inventory', async (req, res) => {
  try {
    const parsed = addInventorySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ success: false, message: 'Validation failed', errors: parsed.error.issues });
    }

    const data = parsed.data;
    const inventoryPayload = {
      ...data,
      batchNumber: data.batchNumber || `BATCH-${Date.now().toString().slice(-6)}`,
      lastInspectionDate: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (isMongoConnected) {
      const newSilo = await (FPOInventory as any).create(inventoryPayload);
      const item = newSilo.toObject ? newSilo.toObject() : newSilo;
      (memoryStore.fpoInventories as any).unshift({ ...item, id: String(item._id || item.id) });
      return res.status(201).json({ success: true, message: 'Silo chamber registered successfully', data: item });
    }

    const id = `silo_${Date.now()}`;
    const memoryItem = {
      _id: id,
      id,
      ...inventoryPayload,
    };
    (memoryStore.fpoInventories as any).unshift(memoryItem);

    res.status(201).json({ success: true, message: 'Silo chamber registered successfully', data: memoryItem });
  } catch (error: any) {
    console.error('Create silo error:', error);
    res.status(500).json({ success: false, message: 'Failed to register silo chamber', error: error.message });
  }
});

// PUT - Update silo chamber status / IoT readings / dispatch
router.put('/inventory/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (isMongoConnected) {
      const updated = await (FPOInventory as any).findOneAndUpdate(
        { $or: [{ _id: id }, { id }] },
        { ...updates, updatedAt: new Date() },
        { new: true }
      );
      if (updated) {
        const idx = memoryStore.fpoInventories.findIndex((s) => s._id === id || s.id === id);
        if (idx !== -1) memoryStore.fpoInventories[idx] = { ...memoryStore.fpoInventories[idx], ...updated.toObject() };
        return res.json({ success: true, message: 'Silo chamber updated successfully', data: updated });
      }
    }

    const idx = memoryStore.fpoInventories.findIndex((s) => s._id === id || s.id === id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Silo chamber not found' });
    }

    memoryStore.fpoInventories[idx] = {
      ...memoryStore.fpoInventories[idx],
      ...updates,
      updatedAt: new Date(),
    };

    res.json({ success: true, message: 'Silo chamber updated successfully', data: memoryStore.fpoInventories[idx] });
  } catch (error: any) {
    console.error('Update silo error:', error);
    res.status(500).json({ success: false, message: 'Failed to update silo chamber', error: error.message });
  }
});

// DELETE - Remove silo chamber
router.delete('/inventory/:id', async (req, res) => {
  try {
    const { id } = req.params;

    if (isMongoConnected) {
      await (FPOInventory as any).findOneAndDelete({ $or: [{ _id: id }, { id }] });
    }

    const idx = memoryStore.fpoInventories.findIndex((s) => s._id === id || s.id === id);
    if (idx !== -1) {
      memoryStore.fpoInventories.splice(idx, 1);
    }

    res.json({ success: true, message: 'Silo chamber removed successfully' });
  } catch (error: any) {
    console.error('Delete silo error:', error);
    res.status(500).json({ success: false, message: 'Failed to delete silo chamber', error: error.message });
  }
});

// ==========================================
// 4. COLLECTIVE PRODUCE LOTS
// ==========================================

// GET FPO Produce listings
router.get('/produce', async (req, res) => {
  try {
    const fpoId = (req.query.fpoId as string) || 'fpo_1';

    if (isMongoConnected) {
      const lots = await (Produce as any).find({
        $or: [{ fpoId }, { sellerRole: 'fpo' }],
      }).sort({ createdAt: -1 });

      if (lots.length > 0) {
        return res.json({ success: true, count: lots.length, data: lots });
      }
    }

    const lots = memoryStore.produce.filter(
      (p) => p.fpoId === fpoId || (p as any).sellerRole === 'fpo' || (p as any).farmerName?.includes('FPO')
    );
    res.json({ success: true, count: lots.length, data: lots });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch FPO produce', error: error.message });
  }
});

// POST - Create collective FPO produce lot
router.post('/produce', async (req, res) => {
  try {
    const lot = req.body;
    const askingPrice = Number(lot.pricePerUnit || lot.askingPrice || 2500);
    const quantity = Number(lot.quantityAvailable || lot.quantity || 100);

    const payload = {
      farmerId: lot.sellerId || 'usr-fpo-01',
      farmerName: lot.sellerName || 'Godavari Valley Kisan Producer Co.',
      sellerId: lot.sellerId || 'usr-fpo-01',
      sellerName: lot.sellerName || 'Godavari Valley Kisan Producer Co.',
      sellerRole: 'fpo',
      fpoId: lot.fpoId || 'fpo_1',
      crop: lot.cropName || lot.crop,
      cropName: lot.cropName || lot.crop,
      cropCategory: lot.cropCategory || 'Grains & Cereals',
      variety: lot.variety || 'Standard',
      quantity,
      availableQuantity: quantity,
      quantityAvailable: quantity,
      minOrderQuantity: Number(lot.minOrderQuantity || 10),
      minimumOrderQuantity: Number(lot.minOrderQuantity || 10),
      unit: lot.unit || 'Quintal',
      quality: lot.qualityGrade || 'Grade A (Export/Premium)',
      qualityGrade: lot.qualityGrade || 'Grade A (Export/Premium)',
      moistureContentPercent: Number(lot.moistureContentPercent || 10.0),
      harvestDate: lot.harvestDate || new Date().toISOString().split('T')[0],
      askingPrice,
      pricePerUnit: askingPrice,
      marketReferencePrice: Math.round(askingPrice * 0.91),
      location: lot.location || {
        villageOrCity: 'Lasalgaon Central Silo Hub',
        district: 'Nashik',
        state: 'Maharashtra',
        pincode: '422306',
        mandiNearby: 'Lasalgaon APMC',
      },
      status: 'AVAILABLE',
      description: lot.description || 'Collective pooled harvest aggregated by FPO.',
      images: lot.imageUrl ? [lot.imageUrl] : ['https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=800&q=80'],
      imageUrl: lot.imageUrl || 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=800&q=80',
      isOrganicCertified: Boolean(lot.organicCertified || lot.isOrganicCertified),
      organicCertified: Boolean(lot.organicCertified || lot.isOrganicCertified),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (isMongoConnected) {
      const created = await (Produce as any).create(payload);
      const item = created.toObject ? created.toObject() : created;
      (memoryStore.produce as any).unshift({ ...item, id: String(item._id || item.id) });
      return res.status(201).json({ success: true, message: 'Collective lot published to Marketplace', data: item });
    }

    const id = `prod_${Date.now()}`;
    const memoryItem = {
      _id: id,
      id,
      ...payload,
    };
    (memoryStore.produce as any).unshift(memoryItem);

    res.status(201).json({ success: true, message: 'Collective lot published to Marketplace', data: memoryItem });
  } catch (error: any) {
    console.error('Create FPO produce error:', error);
    res.status(500).json({ success: false, message: 'Failed to create collective produce', error: error.message });
  }
});

// ==========================================
// 5. DEMANDS & INSTITUTIONAL ALLOCATION
// ==========================================

// Allocate pooled lot to an institutional demand
router.post('/demands/:id/allocate', async (req, res) => {
  try {
    const { id } = req.params;
    const { fpoId = 'fpo_1', fpoName = 'Godavari Valley Kisan Producer Co.', siloId } = req.body;

    let demand: any = null;
    if (isMongoConnected) {
      demand = await (Demand as any).findOne({ $or: [{ _id: id }, { id }] });
    }
    if (!demand) {
      demand = memoryStore.demands.find((d) => d._id === id || d.id === id);
    }

    if (!demand) {
      return res.status(404).json({ success: false, message: 'Demand not found' });
    }

    // Create an Order fulfilling this institutional demand
    const orderPayload = {
      orderNumber: `FC-FPO-${Date.now().toString().slice(-6)}`,
      buyerId: demand.buyerId || 'usr-buyer-01',
      buyerName: demand.buyerCompany || demand.buyerName || 'BigBasket Wholesale Sourcing',
      farmerId: fpoId,
      farmerName: fpoName,
      sellerRole: 'fpo',
      fpoId,
      produceId: demand.crop || 'FPO-POOL-01',
      demandId: id,
      crop: demand.cropName || demand.crop,
      cropName: demand.cropName || demand.crop,
      quantity: demand.quantityRequired || demand.quantity || 100,
      unit: demand.unit || 'Quintal',
      pricePerUnit: demand.targetPricePerUnit || demand.targetPrice || 2850,
      totalAmount: (demand.quantityRequired || demand.quantity || 100) * (demand.targetPricePerUnit || demand.targetPrice || 2850),
      status: 'CONFIRMED',
      paymentStatus: 'ESCROW_FUNDED',
      escrowStatus: 'Funded',
      deliveryStatus: 'ASSIGNED',
      deliveryLocation: demand.deliveryLocation || { cityOrDistrict: 'Bhiwandi Hub', state: 'Maharashtra' },
      transportVehicleAssigned: true,
      vehicleNumber: 'MH-15-EG-9944',
      driverName: 'Santosh Shinde',
      driverPhone: '+91 98224 55110',
      orderDate: new Date().toISOString().split('T')[0],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    let createdOrder: any = null;
    if (isMongoConnected) {
      createdOrder = await (Order as any).create(orderPayload);
      if (siloId) {
        await (FPOInventory as any).findOneAndUpdate(
          { $or: [{ _id: siloId }, { id: siloId }] },
          { $inc: { currentOccupancyMT: -Math.round((demand.quantityRequired || 100) / 10) } }
        );
      }
    }

    const orderId = `ord_fpo_${Date.now()}`;
    const memoryOrder = createdOrder ? createdOrder.toObject() : { _id: orderId, id: orderId, ...orderPayload };
    (memoryStore.orders as any).unshift(memoryOrder);

    // Update demand status
    if (isMongoConnected) {
      await (Demand as any).findOneAndUpdate({ $or: [{ _id: id }, { id }] }, { status: 'MATCHED' });
    }
    const dIdx = memoryStore.demands.findIndex((d) => d._id === id || d.id === id);
    if (dIdx !== -1) memoryStore.demands[dIdx].status = 'MATCHED';

    res.json({
      success: true,
      message: `Successfully allocated pooled lot to ${demand.buyerCompany || 'Institutional Buyer'}. Escrow contract created.`,
      data: { order: memoryOrder, demandId: id },
    });
  } catch (error: any) {
    console.error('Allocate demand error:', error);
    res.status(500).json({ success: false, message: 'Failed to allocate demand', error: error.message });
  }
});

// ==========================================
// 6. FPO ORDERS MANAGEMENT
// ==========================================

// GET FPO Orders
router.get('/orders', async (req, res) => {
  try {
    const fpoId = (req.query.fpoId as string) || 'fpo_1';

    if (isMongoConnected) {
      const orders = await (Order as any).find({
        $or: [{ fpoId }, { farmerId: fpoId }, { sellerRole: 'fpo' }],
      }).sort({ createdAt: -1 });

      if (orders.length > 0) {
        return res.json({ success: true, count: orders.length, data: orders });
      }
    }

    const orders = memoryStore.orders.filter(
      (o) => o.fpoId === fpoId || (o as any).farmerId === fpoId || (o as any).sellerRole === 'fpo'
    );
    res.json({ success: true, count: orders.length, data: orders });
  } catch (error: any) {
    res.status(500).json({ success: false, message: 'Failed to fetch FPO orders', error: error.message });
  }
});

// PUT - Update order status (Dispatch, In Transit, Delivered, Escrow Released)
router.put('/orders/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, note, paymentStatus, vehicleNumber, driverName, driverPhone } = req.body;

    const updates: any = { updatedAt: new Date() };
    if (status) updates.status = status;
    if (paymentStatus) updates.paymentStatus = paymentStatus;
    if (vehicleNumber) updates.vehicleNumber = vehicleNumber;
    if (driverName) updates.driverName = driverName;
    if (driverPhone) updates.driverPhone = driverPhone;

    if (isMongoConnected) {
      const updated = await (Order as any).findOneAndUpdate(
        { $or: [{ _id: id }, { id }] },
        updates,
        { new: true }
      );
      if (updated) {
        const idx = memoryStore.orders.findIndex((o) => o._id === id || o.id === id);
        if (idx !== -1) memoryStore.orders[idx] = { ...memoryStore.orders[idx], ...updated.toObject() };
        return res.json({ success: true, message: 'Order status updated successfully', data: updated });
      }
    }

    const idx = memoryStore.orders.findIndex((o) => o._id === id || o.id === id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    memoryStore.orders[idx] = {
      ...memoryStore.orders[idx],
      ...updates,
    };

    res.json({ success: true, message: 'Order status updated successfully', data: memoryStore.orders[idx] });
  } catch (error: any) {
    console.error('Update order status error:', error);
    res.status(500).json({ success: false, message: 'Failed to update order status', error: error.message });
  }
});

export default router;
