import express from 'express';
import { memoryStore } from '../config/db';

const router = express.Router();

// GET /api/v1/users
router.get('/', (req, res) => {
  try {
    const { role } = req.query;
    let list = memoryStore.users;

    if (role) {
      list = list.filter((u) => u.role?.toLowerCase() === String(role).toLowerCase());
    }

    const formatted = list.map((u) => ({
      id: u.id || u._id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      role: (u.role || 'farmer').toLowerCase(),
      location: u.location,
      verified: Boolean(u.verified),
      createdAt: u.createdAt,
    }));

    res.json({
      success: true,
      count: formatted.length,
      users: formatted,
      data: formatted,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: { code: 'FETCH_USERS_FAILED', message: error.message },
    });
  }
});

// GET /api/v1/users/:id
router.get('/:id', (req, res) => {
  const { id } = req.params;
  const user = memoryStore.users.find((u) => u.id === id || u._id === id);

  if (!user) {
    return res.status(404).json({
      success: false,
      error: { code: 'USER_NOT_FOUND', message: 'User not found' },
    });
  }

  res.json({
    success: true,
    data: {
      id: user.id || user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: (user.role || 'farmer').toLowerCase(),
      location: user.location,
      verified: Boolean(user.verified),
      landAreaAcres: user.landAreaAcres,
      primaryCrops: user.primaryCrops,
      companyName: user.companyName,
      buyerType: user.buyerType,
      fpoName: user.fpoName,
    },
  });
});

export default router;
