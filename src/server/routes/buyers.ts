import express from 'express';
import { memoryStore } from '../config/db';

const router = express.Router();

// GET /api/v1/buyers
router.get('/', (req, res) => {
  const buyers = memoryStore.users
    .filter((u) => u.role === 'BUYER' || u.role === 'buyer')
    .map((u) => ({
      id: u.id || u._id,
      name: u.name,
      businessName: u.companyName || u.name,
      buyerType: u.buyerType || 'Wholesale Buyer',
      phone: u.phone,
      email: u.email,
      location: u.location,
      gstin: u.gstin,
      verified: Boolean(u.verified),
    }));

  res.json({ success: true, count: buyers.length, buyers, data: buyers });
});

export default router;
