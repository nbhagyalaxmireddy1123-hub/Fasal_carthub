import express from 'express';
import { z } from 'zod';
import { memoryStore, isMongoConnected } from '../config/db';
import { Produce } from '../models/Produce';
import { AuthenticatedRequest, authenticate, requireRole } from '../middleware/auth';
import { validateBody } from '../middleware/validate';

const router = express.Router();

const produceSchema = z.object({
  crop: z.string().min(2, 'Crop name is required').optional(),
  cropName: z.string().min(2, 'Crop name is required').optional(),
  cropCategory: z.string().optional(),
  variety: z.string().optional().default('Export Grade Premium'),
  quantity: z.number().min(1, 'Quantity must be greater than 0').optional(),
  quantityAvailable: z.number().min(1, 'Quantity must be greater than 0').optional(),
  availableQuantity: z.number().optional(),
  unit: z.string().default('Quintal'),
  quality: z.string().optional(),
  qualityGrade: z.string().optional(),
  harvestDate: z.string().optional(),
  harvest_date: z.string().optional(),
  askingPrice: z.number().min(1, 'Price must be positive').optional(),
  asking_price: z.number().min(1, 'Price must be positive').optional(),
  pricePerUnit: z.number().min(1, 'Price must be positive').optional(),
  marketReferencePrice: z.number().optional(),
  moistureContentPercent: z.number().optional(),
  farmerId: z.string().optional(),
  farmer_id: z.string().optional(),
  farmerName: z.string().optional(),
  sellerId: z.string().optional(),
  sellerName: z.string().optional(),
  sellerRole: z.string().optional(),
  fpoId: z.string().optional(),
  location: z.any().optional(),
  district: z.string().optional(),
  state: z.string().optional(),
  pincode: z.string().optional(),
  mandiNearby: z.string().optional(),
  description: z.string().optional(),
  imageUrl: z.string().optional(),
  images: z.array(z.string()).optional(),
  isOrganicCertified: z.boolean().optional(),
  organicCertified: z.boolean().optional(),
  minimumOrderQuantity: z.number().optional(),
  minOrderQuantity: z.number().optional(),
});

// Helper to format Mongo / memory produce into uniform shape
const formatProduceDoc = (doc: any) => {
  const p = doc.toObject ? doc.toObject() : doc;
  const id = p.id || p._id?.toString() || `prod_${Date.now()}`;
  const cropName = p.cropName || p.crop || 'Agricultural Produce';
  const qty = Number(p.quantityAvailable !== undefined ? p.quantityAvailable : (p.availableQuantity !== undefined ? p.availableQuantity : p.quantity || 100));
  const price = Number(p.pricePerUnit || p.askingPrice || 2400);

  return {
    id: String(id),
    _id: String(id),
    farmerId: p.farmerId || (p as any).sellerId || 'usr-farmer-01',
    farmerName: p.farmerName || (p as any).sellerName || 'Ramesh Patil',
    sellerId: (p as any).sellerId || p.farmerId || 'usr-farmer-01',
    sellerName: (p as any).sellerName || p.farmerName || 'Ramesh Patil',
    sellerRole: (p as any).sellerRole || 'farmer',
    fpoId: p.fpoId || 'fpo_1',
    crop: cropName,
    cropName: cropName,
    cropCategory: p.cropCategory || 'Vegetables',
    variety: p.variety || 'Standard Quality',
    quantity: Number(p.quantity || qty),
    availableQuantity: qty,
    quantityAvailable: qty,
    minOrderQuantity: Number(p.minOrderQuantity || p.minimumOrderQuantity || 10),
    minimumOrderQuantity: Number(p.minimumOrderQuantity || p.minOrderQuantity || 10),
    unit: p.unit || 'Quintal',
    quality: p.quality || p.qualityGrade || 'Grade A',
    qualityGrade: p.qualityGrade || p.quality || 'Grade A',
    moistureContentPercent: Number(p.moistureContentPercent || 12),
    harvestDate: p.harvestDate || new Date().toISOString().split('T')[0],
    askingPrice: price,
    pricePerUnit: price,
    marketReferencePrice: Number(p.marketReferencePrice || Math.round(price * 0.91)),
    isOrganicCertified: Boolean(p.isOrganicCertified || p.organicCertified),
    organicCertified: Boolean(p.organicCertified || p.isOrganicCertified),
    location: p.location || {
      villageOrCity: 'Pimpalgaon Baswant',
      district: p.district || 'Nashik',
      state: p.state || 'Maharashtra',
      pincode: p.pincode || '422209',
      mandiNearby: p.mandiNearby || 'Lasalgaon APMC',
    },
    status: p.status || (qty <= 0 ? 'SOLD' : 'AVAILABLE'),
    description: p.description || 'Naturally harvested and farm-gate ready agricultural lot.',
    images: Array.isArray(p.images) && p.images.length > 0 ? p.images : (p.imageUrl ? [p.imageUrl] : ['https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=600&auto=format&fit=crop&q=80']),
    imageUrl: p.imageUrl || (Array.isArray(p.images) && p.images[0]) || 'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=600&auto=format&fit=crop&q=80',
    createdAt: p.createdAt || new Date(),
    updatedAt: p.updatedAt || new Date(),
  };
};

// =========================
// GET /api/v1/produce (Marketplace Listings)
// =========================
router.get('/', async (req, res) => {
  try {
    const { crop, category, state, status, minPrice, maxPrice, farmerId } = req.query;

    let items: any[] = [];

    if (isMongoConnected) {
      try {
        const query: any = {};
        if (crop) query.$or = [{ crop: new RegExp(String(crop), 'i') }, { cropName: new RegExp(String(crop), 'i') }];
        if (category && category !== 'All') query.cropCategory = category;
        if (state && state !== 'All') query['location.state'] = new RegExp(String(state), 'i');
        if (status) query.status = status;
        if (farmerId) query.$or = [{ farmerId }, { sellerId: farmerId }];

        const mongoItems = await (Produce as any).find(query).sort({ createdAt: -1 }).lean();
        if (mongoItems && mongoItems.length > 0) {
          items = mongoItems.map(formatProduceDoc);
        }
      } catch (dbErr) {
        console.warn('MongoDB query notice, falling back to memoryStore:', dbErr);
      }
    }

    if (items.length === 0) {
      items = memoryStore.produce.map(formatProduceDoc);
    }

    let list = items.filter((p) => p.status !== 'INACTIVE');

    if (crop) {
      const searchStr = String(crop).toLowerCase();
      list = list.filter(
        (p) => (p.crop && p.crop.toLowerCase().includes(searchStr)) || (p.cropName && p.cropName.toLowerCase().includes(searchStr))
      );
    }

    if (category && category !== 'All') {
      list = list.filter((p) => p.cropCategory === category);
    }

    if (state && state !== 'All') {
      list = list.filter((p) => p.location?.state?.toLowerCase() === String(state).toLowerCase());
    }

    if (status) {
      list = list.filter((p) => p.status?.toLowerCase() === String(status).toLowerCase());
    }

    if (minPrice) {
      list = list.filter((p) => (p.askingPrice || p.pricePerUnit || 0) >= Number(minPrice));
    }

    if (maxPrice) {
      list = list.filter((p) => (p.askingPrice || p.pricePerUnit || 0) <= Number(maxPrice));
    }

    if (farmerId) {
      list = list.filter((p) => p.farmerId === farmerId || (p as any).sellerId === farmerId);
    }

    res.json(list);
  } catch (error: any) {
    console.error('Fetch produce error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_FAILED', message: error.message },
    });
  }
});

// =========================
// GET /api/v1/produce/farmer/:farmerId (Farmer Inventory)
// =========================
router.get('/farmer/:farmerId', async (req, res) => {
  try {
    const { farmerId } = req.params;
    let farmerLots: any[] = [];

    if (isMongoConnected) {
      try {
        const query: any = (farmerId === '1' || farmerId === 'all')
          ? {}
          : { $or: [{ farmerId }, { sellerId: farmerId }, { farmerId: `usr_${farmerId}` }] };
        const mongoLots = await (Produce as any).find(query).sort({ createdAt: -1 }).lean();
        if (mongoLots && mongoLots.length > 0) {
          farmerLots = mongoLots.map(formatProduceDoc);
        }
      } catch (mongoErr) {
        console.warn('MongoDB farmer produce fetch error:', mongoErr);
      }
    }

    if (farmerLots.length === 0) {
      farmerLots = memoryStore.produce
        .filter((p) => p.farmerId === farmerId || (p as any).sellerId === farmerId || farmerId === '1' || farmerId === 'usr-farmer-01' || farmerId === 'all')
        .map(formatProduceDoc);

      if (farmerLots.length === 0) {
        farmerLots = memoryStore.produce.map(formatProduceDoc);
      }
    }

    res.json({
      success: true,
      count: farmerLots.length,
      inventory: farmerLots,
      produce: farmerLots,
      data: farmerLots,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: { code: 'INVENTORY_FETCH_FAILED', message: error.message },
    });
  }
});

// =========================
// GET /api/v1/produce/:id
// =========================
router.get('/:id', async (req, res) => {
  const { id } = req.params;

  if (isMongoConnected) {
    try {
      const doc = await (Produce as any).findOne({ $or: [{ id }, { _id: id }] }).lean();
      if (doc) {
        const formatted = formatProduceDoc(doc);
        return res.json({ success: true, data: formatted, produce: formatted });
      }
    } catch {
      // Fall through to memoryStore
    }
  }

  const item = memoryStore.produce.find((p) => p.id === id || p._id === id);
  if (!item) {
    return res.status(404).json({
      success: false,
      error: { code: 'PRODUCE_NOT_FOUND', message: 'Produce listing not found' },
    });
  }

  const formatted = formatProduceDoc(item);
  res.json({
    success: true,
    data: formatted,
    produce: formatted,
  });
});

// =========================
// POST /api/v1/produce (Add New Produce Listing)
// =========================
router.post('/', authenticate, requireRole(['FARMER', 'FPO', 'ADMIN']), validateBody(produceSchema), async (req: AuthenticatedRequest, res) => {
  try {
    const data = req.body;
    const finalFarmerId = req.user?.id || data.farmerId || (data as any).farmer_id || (data as any).sellerId || 'usr-farmer-01';
    const finalFarmerName = req.user?.name || data.farmerName || (data as any).sellerName || 'Ramesh Patil';
    const finalCrop = data.crop || data.cropName || 'Agricultural Produce';
    const finalQty = Number(data.quantityAvailable !== undefined ? data.quantityAvailable : (data.availableQuantity !== undefined ? data.availableQuantity : data.quantity || 100));
    const finalPrice = Number(data.pricePerUnit || data.askingPrice || (data as any).asking_price || 2400);

    const newId = `prod_${Date.now()}`;
    const newProduce = {
      _id: newId,
      id: newId,
      farmerId: finalFarmerId,
      farmerName: finalFarmerName,
      sellerId: finalFarmerId,
      sellerName: finalFarmerName,
      sellerRole: req.user?.role || 'FARMER',
      fpoId: data.fpoId || 'fpo_1',
      crop: finalCrop,
      cropName: finalCrop,
      cropCategory: data.cropCategory || 'Vegetables',
      variety: data.variety || 'Export Grade Premium',
      quantity: finalQty,
      quantityAvailable: finalQty,
      availableQuantity: finalQty,
      minOrderQuantity: Number(data.minOrderQuantity || data.minimumOrderQuantity || 10),
      minimumOrderQuantity: Number(data.minimumOrderQuantity || data.minOrderQuantity || 10),
      unit: data.unit || 'Quintal',
      quality: data.quality || data.qualityGrade || 'Grade A',
      qualityGrade: data.qualityGrade || data.quality || 'Grade A',
      moistureContentPercent: Number(data.moistureContentPercent || 12),
      harvestDate: data.harvestDate || (data as any).harvest_date || new Date().toISOString().split('T')[0],
      askingPrice: finalPrice,
      pricePerUnit: finalPrice,
      marketReferencePrice: Number(data.marketReferencePrice || Math.round(finalPrice * 0.91)),
      isOrganicCertified: Boolean(data.isOrganicCertified || data.organicCertified),
      organicCertified: Boolean(data.organicCertified || data.isOrganicCertified),
      location: data.location || {
        villageOrCity: 'Pimpalgaon Baswant',
        district: data.district || 'Nashik',
        state: data.state || 'Maharashtra',
        pincode: data.pincode || '422209',
        mandiNearby: data.mandiNearby || 'Lasalgaon APMC',
      },
      status: 'AVAILABLE',
      description: data.description || 'Farm-gate ready harvest batch.',
      images: Array.isArray(data.images) && data.images.length > 0 ? data.images : (data.imageUrl ? [data.imageUrl] : ['https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=600&auto=format&fit=crop&q=80']),
      imageUrl: data.imageUrl || (Array.isArray(data.images) && data.images[0]) || 'https://images.unsplash.com/photo-1618160702438-9b02ab6515c9?w=600&auto=format&fit=crop&q=80',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    memoryStore.produce.unshift(newProduce as any);

    if (isMongoConnected) {
      try {
        const { _id, ...mongoProduce } = newProduce;
        await (Produce as any).create(mongoProduce);
      } catch (mongoErr) {
        console.warn('MongoDB produce creation notice:', mongoErr);
      }
    }

    const formatted = formatProduceDoc(newProduce);
    res.status(201).json({
      success: true,
      message: 'Produce listed successfully in live marketplace',
      data: formatted,
      produce: formatted,
    });
  } catch (error: any) {
    console.error('Create produce error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'PRODUCE_CREATION_FAILED', message: error.message },
    });
  }
});

// =========================
// PUT & PATCH /api/v1/produce/:id/quantity (Update Stock Quantity)
// =========================
router.all('/:id/quantity', authenticate, requireRole(['FARMER', 'FPO', 'ADMIN']), async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;
    const { quantity, availableQuantity, quantityAvailable } = req.body;

    const newQty = Number(quantityAvailable !== undefined ? quantityAvailable : (availableQuantity !== undefined ? availableQuantity : quantity));
    if (isNaN(newQty) || newQty < 0) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_QUANTITY', message: 'Quantity must be a non-negative number' },
      });
    }

    const status = newQty === 0 ? 'SOLD' : 'AVAILABLE';

    // 1. Update in memoryStore
    const item = memoryStore.produce.find((p) => p.id === id || p._id === id);
    if (item) {
      item.quantityAvailable = newQty;
      item.availableQuantity = newQty;
      item.quantity = Math.max(item.quantity || 0, newQty);
      item.status = status;
      item.updatedAt = new Date();
    }

    // 2. Update in MongoDB
    if (isMongoConnected) {
      try {
        await (Produce as any).findOneAndUpdate(
          { $or: [{ id }, { _id: id }] },
          {
            $set: {
              quantityAvailable: newQty,
              availableQuantity: newQty,
              status,
              updatedAt: new Date(),
            },
          },
          { new: true }
        );
      } catch (err) {
        console.warn('MongoDB quantity update notice:', err);
      }
    }

    const updated = item ? formatProduceDoc(item) : { id, quantityAvailable: newQty, status };
    res.json({
      success: true,
      message: `Produce inventory quantity updated to ${newQty} Quintals`,
      data: updated,
      produce: updated,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: { code: 'QUANTITY_UPDATE_FAILED', message: error.message },
    });
  }
});

// =========================
// PATCH /api/v1/produce/:id (General Update Produce Listing)
// =========================
router.patch('/:id', authenticate, requireRole(['FARMER', 'FPO', 'ADMIN']), async (req: AuthenticatedRequest, res) => {
  try {
    const { id } = req.params;
    const item = memoryStore.produce.find((p) => p.id === id || p._id === id);

    if (!item && !isMongoConnected) {
      return res.status(404).json({
        success: false,
        error: { code: 'PRODUCE_NOT_FOUND', message: 'Produce listing not found' },
      });
    }

    const updates = { ...req.body, updatedAt: new Date() };

    if (updates.quantityAvailable !== undefined) {
      updates.availableQuantity = updates.quantityAvailable;
      if (updates.quantityAvailable <= 0) updates.status = 'SOLD';
    } else if (updates.availableQuantity !== undefined) {
      updates.quantityAvailable = updates.availableQuantity;
    }

    if (item) {
      Object.assign(item, updates);
    }

    if (isMongoConnected) {
      try {
        await (Produce as any).findOneAndUpdate(
          { $or: [{ id }, { _id: id }] },
          { $set: updates },
          { new: true }
        );
      } catch (err) {
        console.warn('MongoDB update produce notice:', err);
      }
    }

    const result = item ? formatProduceDoc(item) : { id, ...updates };
    res.json({
      success: true,
      message: 'Produce listing updated successfully',
      data: result,
      produce: result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: { code: 'UPDATE_FAILED', message: error.message },
    });
  }
});

// =========================
// DELETE /api/v1/produce/:id
// =========================
router.delete('/:id', authenticate, requireRole(['FARMER', 'FPO', 'ADMIN']), async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const index = memoryStore.produce.findIndex((p) => p.id === id || p._id === id);

  if (index !== -1) {
    memoryStore.produce.splice(index, 1);
  }

  if (isMongoConnected) {
    try {
      await (Produce as any).findOneAndDelete({ $or: [{ id }, { _id: id }] });
    } catch (err) {
      console.warn('MongoDB delete produce notice:', err);
    }
  }

  res.json({
    success: true,
    message: 'Produce listing deleted successfully',
  });
});

export default router;
