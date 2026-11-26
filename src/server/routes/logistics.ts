import express from 'express';
import { memoryStore, isMongoConnected } from '../config/db';
import { Logistics } from '../models/Logistics';

const router = express.Router();

// =========================
// GET /api/v1/logistics
// =========================
router.get('/', (req, res) => {
  res.json(memoryStore.logistics);
});

// =========================
// GET /api/v1/logistics/:id
// =========================
router.get('/:id', (req, res) => {
  const { id } = req.params;
  const item = memoryStore.logistics.find((l) => l.id === id || l._id === id);
  if (!item) {
    return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Logistics tracking record not found' } });
  }
  res.json({ success: true, data: item });
});

// =========================
// GET /api/v1/logistics/order/:orderId
// =========================
router.get('/order/:orderId', (req, res) => {
  const { orderId } = req.params;
  const item = memoryStore.logistics.find((l) => l.orderId === orderId) || memoryStore.logistics[0];

  const deliveryFormatted = item ? {
    id: item.id || item._id,
    order_id: item.orderId,
    vehicle_number: item.vehicle?.number || 'MH-15-EG-8821',
    vehicle_type: item.vehicle?.type || 'Temperature Controlled Eicher 19ft',
    driver_name: item.driver?.name || 'Santosh Shinde',
    driver_phone: item.driverContact || item.driver?.contact || '+91 98224 55110',
    capacity: item.vehicle?.capacity || '10 MT',
    status: item.status || 'In Transit',
    current_location: item.currentLocation || 'Kasara Ghat Highway Toll Point, MH (GPS Active)',
    route: item.route,
  } : null;

  res.json({
    success: true,
    deliveries: deliveryFormatted ? [deliveryFormatted] : [],
    data: deliveryFormatted,
  });
});

// =========================
// POST /api/v1/logistics
// =========================
router.post('/', async (req, res) => {
  try {
    const { order_id, orderId, vehicle_id, pickup_location, delivery_location } = req.body;
    const finalOrderId = order_id || orderId || `ord_${Date.now()}`;

    const newLogistics = {
      _id: `log_${Date.now()}`,
      id: `log_${Date.now()}`,
      orderId: finalOrderId,
      pickupLocation: typeof pickup_location === 'object' ? pickup_location : { villageOrCity: pickup_location || 'Pimpalgaon Baswant, Nashik' },
      deliveryLocation: typeof delivery_location === 'object' ? delivery_location : { villageOrCity: delivery_location || 'Bhiwandi Hub, Mumbai' },
      vehicle: {
        number: 'MH-15-EG-8821',
        type: 'Temperature Controlled Eicher 19ft',
        capacity: '10 MT',
      },
      driver: {
        name: 'Santosh Shinde',
        contact: '+91 98224 55110',
      },
      driverContact: '+91 98224 55110',
      status: 'IN_TRANSIT',
      currentLocation: 'Kasara Ghat GPS Highway Node #4',
      estimatedDelivery: new Date(Date.now() + 2 * 86400000).toISOString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    memoryStore.logistics.unshift(newLogistics as any);

    res.status(201).json({
      success: true,
      message: 'Logistics shipment scheduled and vehicle assigned',
      data: newLogistics,
      delivery: newLogistics,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: { code: 'LOGISTICS_CREATION_FAILED', message: error.message },
    });
  }
});

// =========================
// PATCH / PUT /api/v1/logistics/:id/status
// =========================
router.all('/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const item = memoryStore.logistics.find((l) => l.id === id || l._id === id);
  if (item) {
    item.status = status;
  }
  res.json({ success: true, message: `Logistics status updated to ${status}` });
});

// =========================
// PATCH / PUT /api/v1/logistics/:id/location
// =========================
router.all('/:id/location', (req, res) => {
  const { id } = req.params;
  const { current_location, currentLocation } = req.body;
  const loc = current_location || currentLocation;
  const item = memoryStore.logistics.find((l) => l.id === id || l._id === id);
  if (item) {
    item.currentLocation = loc;
  }
  res.json({ success: true, message: 'GPS tracking coordinates updated', currentLocation: loc });
});

export default router;
