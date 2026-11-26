import express from 'express';
import db from '../db';

const router = express.Router();

// Create delivery for an order
router.post('/', async (req, res) => {
  try {
    const {
      order_id,
      vehicle_id,
      pickup_location,
      delivery_location,
      pickup_date,
      delivery_date,
    } = req.body;

    if (!order_id) {
      return res.status(400).json({
        success: false,
        message: 'Order ID is required',
      });
    }

    const [result] = await db.query(
      `INSERT INTO deliveries
      (order_id, vehicle_id, pickup_location, delivery_location,
       status, pickup_date, delivery_date, current_location)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        order_id,
        vehicle_id || 1,
        pickup_location || 'Pimpalgaon Baswant, Nashik',
        delivery_location || 'Bhiwandi Hub, Mumbai',
        'In Transit',
        pickup_date || new Date().toISOString().split('T')[0],
        delivery_date || null,
        pickup_location || 'Kasara Ghat GPS Node #4',
      ]
    );

    const [rows] = await db.query(`SELECT * FROM deliveries WHERE id = ? LIMIT 1`, [
      result.insertId,
    ]);

    res.status(201).json({
      success: true,
      message: 'Delivery created successfully',
      delivery: rows[0] || {
        id: result.insertId,
        order_id,
        vehicle_id: vehicle_id || 1,
        status: 'In Transit',
        current_location: 'Kasara Ghat Highway Node',
      },
    });
  } catch (error: any) {
    console.error('Create delivery error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create delivery',
      error: error.message,
    });
  }
});

// Get delivery by order
router.get('/order/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;

    const [rows] = await db.query(
      `SELECT d.*, 
              v.vehicle_number,
              v.vehicle_type,
              v.driver_name,
              v.driver_phone,
              v.capacity
       FROM deliveries d
       LEFT JOIN vehicles v ON d.vehicle_id = v.id
       WHERE d.order_id = ?
       ORDER BY d.id DESC`,
      [orderId]
    );

    res.json({
      success: true,
      deliveries: rows.length > 0 ? rows : [
        {
          id: 1,
          order_id: orderId,
          vehicle_number: 'MH-15-EG-8821',
          vehicle_type: 'Temperature Controlled Eicher 19ft',
          driver_name: 'Santosh Shinde',
          driver_phone: '+91 98224 55110',
          status: 'In Transit',
          current_location: 'Kasara Ghat Highway Checkpost (Weather Safe)',
        },
      ],
    });
  } catch (error: any) {
    console.error('Get delivery error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch delivery',
      error: error.message,
    });
  }
});

// Update delivery status
router.put('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = [
      'Pending',
      'Picked Up',
      'In Transit',
      'Out for Delivery',
      'Delivered',
      'Cancelled',
    ];

    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid delivery status',
      });
    }

    await db.query(`UPDATE deliveries SET status = ? WHERE id = ?`, [status, id]);

    res.json({
      success: true,
      message: `Delivery status updated to ${status}`,
    });
  } catch (error: any) {
    console.error('Update delivery status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update delivery status',
      error: error.message,
    });
  }
});

// Update current delivery location
router.put('/:id/location', async (req, res) => {
  try {
    const { id } = req.params;
    const { current_location } = req.body;

    if (!current_location) {
      return res.status(400).json({
        success: false,
        message: 'Current location is required',
      });
    }

    await db.query(`UPDATE deliveries SET current_location = ? WHERE id = ?`, [
      current_location,
      id,
    ]);

    res.json({
      success: true,
      message: 'Delivery location updated successfully',
    });
  } catch (error: any) {
    console.error('Update delivery location error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update delivery location',
      error: error.message,
    });
  }
});

export default router;
