import express from 'express';
import { memoryStore } from '../config/db';

const router = express.Router();

// GET /api/appointments
router.get('/', (req, res) => {
  res.json({
    success: true,
    count: memoryStore.appointments.length,
    appointments: memoryStore.appointments,
  });
});

// POST /api/appointments
router.post('/', (req, res) => {
  try {
    const {
      name,
      phone,
      email,
      role,
      appointmentType,
      preferredDate,
      preferredTimeSlot,
      cropType,
      landAreaOrQuantity,
      villageOrCity,
      district,
      state,
      pincode,
      notes,
    } = req.body;

    if (!name || !phone || !appointmentType || !preferredDate || !preferredTimeSlot) {
      return res.status(400).json({
        success: false,
        message: 'Name, phone, appointment type, date and time slot are required.',
      });
    }

    const refNumber = `APT-2026-${Math.floor(10000 + Math.random() * 90000)}`;
    const newAppointment = {
      _id: `apt_${Date.now()}`,
      id: `apt_${Date.now()}`,
      reference_number: refNumber,
      name,
      phone,
      email: email || '',
      role: role || 'farmer',
      appointment_type: appointmentType,
      preferred_date: preferredDate,
      preferred_time_slot: preferredTimeSlot,
      crop_type: cropType || 'General Agriculture',
      land_area_or_quantity: landAreaOrQuantity || '',
      village_or_city: villageOrCity || 'Nashik District',
      district: district || 'Nashik',
      state: state || 'Maharashtra',
      pincode: pincode || '422001',
      notes: notes || '',
      status: 'Confirmed',
      assigned_expert: 'Dr. Virendra Patil (Krishi Vigyan Kendra / MPKV)',
      created_at: new Date().toISOString(),
    };

    memoryStore.appointments.unshift(newAppointment as any);

    res.status(201).json({
      success: true,
      message: 'Agricultural Advisory & Inspection appointment scheduled successfully!',
      reference_number: refNumber,
      appointment: newAppointment,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      message: 'Failed to schedule appointment',
      error: error.message,
    });
  }
});

export default router;
