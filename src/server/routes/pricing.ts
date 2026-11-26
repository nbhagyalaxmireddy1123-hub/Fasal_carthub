import express from 'express';
import { calculateFarmerRealization } from '../services/pricingEngine';

const router = express.Router();

// POST /api/v1/pricing/calculate
router.post('/calculate', (req, res) => {
  try {
    const {
      cropName = 'Nashik Red Onion',
      modalMandiPrice = 2200,
      offeredBuyerPrice = 2450,
      quantityQuintals = 50,
      distanceKm = 120,
    } = req.body;

    const result = calculateFarmerRealization({
      cropName,
      modalMandiPrice: Number(modalMandiPrice),
      offeredBuyerPrice: Number(offeredBuyerPrice),
      quantityQuintals: Number(quantityQuintals),
      distanceKm: Number(distanceKm),
    });

    res.json({
      success: true,
      data: result,
      ...result,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: { code: 'PRICING_CALCULATION_ERROR', message: error.message },
    });
  }
});

export default router;
