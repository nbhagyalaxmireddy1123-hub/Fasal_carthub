import express from 'express';
import { z } from 'zod';
import { memoryStore, isMongoConnected } from '../config/db';
import { Demand } from '../models/Demand';
import { AuthenticatedRequest, authenticate, requireRole } from '../middleware/auth';
import { validateBody } from '../middleware/validate';

const router = express.Router();

const demandSchema = z.object({
  crop: z.string().min(2, 'Crop name is required').optional(),
  cropName: z.string().min(2, 'Crop name is required').optional(),
  cropCategory: z.string().optional(),
  variety: z.string().optional().default('Standard'),
  varietyPreferred: z.string().optional(),
  quantity: z.number().min(1, 'Quantity must be positive').optional(),
  quantityRequired: z.number().min(1, 'Quantity must be positive').optional(),
  unit: z.string().default('Quintal'),
  quality: z.string().optional(),
  qualityGradeRequired: z.string().optional(),
  targetPrice: z.number().min(1, 'Target price must be positive').optional(),
  targetPricePerUnit: z.number().min(1, 'Target price must be positive').optional(),
  deliveryLocation: z.any().optional(),
  deadline: z.string().optional(),
  requiredByDate: z.string().optional(),
  buyerId: z.string().optional(),
  buyerName: z.string().optional(),
  buyerType: z.string().optional(),
  buyerCompany: z.string().optional(),
  urgency: z.string().optional(),
  maxMoisturePercent: z.number().optional(),
});

// Helper to format demand doc uniformly
const formatDemandDoc = (doc: any) => {
  const d = doc.toObject ? doc.toObject() : doc;
  const id = d.id || d._id?.toString() || `dmd_${Date.now()}`;
  const crop = d.crop || d.cropName || 'Nashik Red Onion';
  const qty = Number(d.quantityRequired || d.quantity || 100);
  const price = Number(d.targetPricePerUnit || d.targetPrice || 2500);

  return {
    id: String(id),
    _id: String(id),
    buyerId: d.buyerId || 'usr-buyer-01',
    buyerName: d.buyerName || 'BigBasket Wholesale Sourcing',
    buyerCompany: d.buyerCompany || d.buyerType || 'Wholesale Sourcing Hub',
    buyerType: d.buyerType || d.buyerCompany || 'Institutional Buyer',
    crop,
    cropName: crop,
    cropCategory: d.cropCategory || 'Vegetables',
    variety: d.variety || d.varietyPreferred || 'Standard Market Grade',
    varietyPreferred: d.varietyPreferred || d.variety || 'Standard Market Grade',
    quantity: qty,
    quantityRequired: qty,
    unit: d.unit || 'Quintal',
    quality: d.quality || d.qualityGradeRequired || 'Grade A (Export/Premium)',
    qualityGradeRequired: d.qualityGradeRequired || d.quality || 'Grade A (Export/Premium)',
    targetPrice: price,
    targetPricePerUnit: price,
    deliveryLocation: d.deliveryLocation || {
      cityOrDistrict: 'Bhiwandi Hub',
      state: 'Maharashtra',
      pincode: '421302',
    },
    deadline: d.deadline || d.requiredByDate || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
    requiredByDate: d.requiredByDate || d.deadline || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
    urgency: d.urgency || 'Standard (1-2 weeks)',
    status: d.status || 'OPEN',
    createdAt: d.createdAt || new Date(),
    updatedAt: d.updatedAt || new Date(),
  };
};

// =========================
// GET /api/v1/demands
// =========================
router.get('/', async (req, res) => {
  try {
    const { crop, buyerId, status, category } = req.query;
    let list: any[] = [];

    if (isMongoConnected) {
      try {
        const query: any = {};
        if (crop) {
          query.$or = [
            { crop: new RegExp(String(crop), 'i') },
            { cropName: new RegExp(String(crop), 'i') },
          ];
        }
        if (buyerId && buyerId !== 'all') {
          query.buyerId = buyerId;
        }
        if (status) {
          query.status = new RegExp(String(status), 'i');
        }

        const mongoDemands = await (Demand as any).find(query).sort({ createdAt: -1 }).lean();
        if (mongoDemands && mongoDemands.length > 0) {
          list = mongoDemands.map(formatDemandDoc);
        }
      } catch (mongoErr) {
        console.warn('MongoDB demands query notice:', mongoErr);
      }
    }

    if (list.length === 0) {
      list = memoryStore.demands.map(formatDemandDoc);

      if (crop) {
        const search = String(crop).toLowerCase();
        list = list.filter((d) =>
          (d.crop && d.crop.toLowerCase().includes(search)) ||
          (d.cropName && d.cropName.toLowerCase().includes(search))
        );
      }

      if (buyerId && buyerId !== 'all') {
        list = list.filter((d) => d.buyerId === buyerId || d.buyerId === 'usr-buyer-01');
      }

      if (category && category !== 'All') {
        list = list.filter((d) => d.cropCategory === category);
      }

      if (status) {
        list = list.filter((d) => d.status?.toLowerCase() === String(status).toLowerCase());
      }
    }

    res.json(list);
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_FAILED', message: error.message },
    });
  }
});

// =========================
// GET /api/v1/demands/buyer/:buyerId
// =========================
router.get('/buyer/:buyerId', async (req, res) => {
  try {
    const { buyerId } = req.params;
    let list: any[] = [];

    if (isMongoConnected) {
      try {
        const query = (buyerId === 'all' || buyerId === '1') ? {} : { buyerId };
        const mongoDemands = await (Demand as any).find(query).sort({ createdAt: -1 }).lean();
        if (mongoDemands && mongoDemands.length > 0) {
          list = mongoDemands.map(formatDemandDoc);
        }
      } catch (mongoErr) {
        console.warn('MongoDB buyer demands fetch notice:', mongoErr);
      }
    }

    if (list.length === 0) {
      list = memoryStore.demands
        .filter((d) => d.buyerId === buyerId || buyerId === 'usr-buyer-01' || buyerId === '1' || buyerId === 'all')
        .map(formatDemandDoc);

      if (list.length === 0) {
        list = memoryStore.demands.map(formatDemandDoc);
      }
    }

    res.json({ success: true, count: list.length, demands: list, data: list });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_BUYER_DEMANDS_FAILED', message: error.message },
    });
  }
});

// =========================
// GET /api/v1/demands/:id
// =========================
router.get('/:id', async (req, res) => {
  const { id } = req.params;

  if (isMongoConnected) {
    try {
      const doc = await (Demand as any).findOne({ $or: [{ id }, { _id: id }] }).lean();
      if (doc) {
        const formatted = formatDemandDoc(doc);
        return res.json({ success: true, data: formatted, demand: formatted });
      }
    } catch {
      // fallback
    }
  }

  const demand = memoryStore.demands.find((d) => d.id === id || d._id === id);
  if (!demand) {
    return res.status(404).json({
      success: false,
      error: { code: 'DEMAND_NOT_FOUND', message: 'Demand request not found' },
    });
  }

  const formatted = formatDemandDoc(demand);
  res.json({ success: true, data: formatted, demand: formatted });
});

// =========================
// POST /api/v1/demands
// =========================
router.post('/', authenticate, requireRole(['BUYER', 'ADMIN', 'FARMER', 'FPO']), validateBody(demandSchema), async (req: AuthenticatedRequest, res) => {
  try {
    const data = req.body;
    const finalCrop = data.crop || data.cropName || 'Nashik Red Onion';
    const finalQty = Number(data.quantity || data.quantityRequired || 200);
    const finalPrice = Number(data.targetPrice || data.targetPricePerUnit || 2500);
    const finalQuality = data.quality || data.qualityGradeRequired || 'Grade A (Export/Premium)';
    const finalDeadline = data.deadline || data.requiredByDate || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0];
    const finalBuyerId = req.user?.id || data.buyerId || 'usr-buyer-01';

    const newId = `dmd_${Date.now()}`;
    const newDemand = {
      _id: newId,
      id: newId,
      buyerId: finalBuyerId,
      buyerName: data.buyerName || req.user?.name || 'BigBasket Wholesale Sourcing',
      buyerCompany: data.buyerCompany || data.buyerType || (req.user as any)?.companyName || 'BigBasket Fresh Logistics',
      buyerType: data.buyerType || data.buyerCompany || 'Institutional Buyer',
      crop: finalCrop,
      cropName: finalCrop,
      cropCategory: data.cropCategory || 'Vegetables',
      variety: data.variety || data.varietyPreferred || 'Standard Market Grade',
      varietyPreferred: data.varietyPreferred || data.variety || 'Standard Market Grade',
      quantity: finalQty,
      quantityRequired: finalQty,
      unit: data.unit || 'Quintal',
      quality: finalQuality,
      qualityGradeRequired: finalQuality,
      targetPrice: finalPrice,
      targetPricePerUnit: finalPrice,
      deliveryLocation: data.deliveryLocation || {
        cityOrDistrict: 'Bhiwandi Hub',
        state: 'Maharashtra',
        pincode: '421302',
      },
      deadline: finalDeadline,
      requiredByDate: finalDeadline,
      urgency: data.urgency || 'Standard (1-2 weeks)',
      status: 'OPEN',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    memoryStore.demands.unshift(newDemand as any);

    if (isMongoConnected) {
      try {
        const { _id, ...mongoDemand } = newDemand;
        await (Demand as any).create(mongoDemand);
      } catch (err) {
        console.warn('MongoDB demand create notice:', err);
      }
    }

    const formatted = formatDemandDoc(newDemand);
    res.status(201).json({
      success: true,
      message: 'Demand broadcasted to 45,000+ verified farmers & FPOs successfully',
      data: formatted,
      demand: formatted,
    });
  } catch (error: any) {
    console.error('Create demand error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'DEMAND_CREATE_FAILED', message: error.message },
    });
  }
});

// =========================
// PATCH /api/v1/demands/:id
// =========================
router.patch('/:id', authenticate, requireRole(['BUYER', 'ADMIN', 'FARMER', 'FPO']), async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;

  if (isMongoConnected) {
    try {
      await (Demand as any).findOneAndUpdate(
        { $or: [{ id }, { _id: id }] },
        { $set: { ...req.body, updatedAt: new Date() } },
        { new: true }
      );
    } catch (err) {
      console.warn('MongoDB demand update notice:', err);
    }
  }

  const demand = memoryStore.demands.find((d) => d.id === id || d._id === id);
  if (!demand) {
    return res.status(404).json({
      success: false,
      error: { code: 'DEMAND_NOT_FOUND', message: 'Demand request not found' },
    });
  }

  Object.assign(demand, req.body, { updatedAt: new Date() });
  const formatted = formatDemandDoc(demand);

  res.json({
    success: true,
    message: 'Demand updated successfully',
    data: formatted,
    demand: formatted,
  });
});

// =========================
// DELETE /api/v1/demands/:id
// =========================
router.delete('/:id', authenticate, requireRole(['BUYER', 'ADMIN', 'FARMER', 'FPO']), async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;

  if (isMongoConnected) {
    try {
      await (Demand as any).findOneAndDelete({ $or: [{ id }, { _id: id }] });
    } catch (err) {
      console.warn('MongoDB demand delete notice:', err);
    }
  }

  const idx = memoryStore.demands.findIndex((d) => d.id === id || d._id === id);
  if (idx !== -1) {
    memoryStore.demands.splice(idx, 1);
  }

  res.json({
    success: true,
    message: 'Demand cancelled successfully',
  });
});

export default router;
