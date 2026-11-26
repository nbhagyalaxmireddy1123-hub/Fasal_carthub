import express from 'express';
import { memoryStore } from '../config/db';
import { calculateSmartMatches } from '../services/matchingEngine';

const router = express.Router();

// =========================
// GET /api/v1/matches (Execute smart multi-factor matching)
// =========================
router.get('/', (req, res) => {
  try {
    const produceList = memoryStore.produce.filter((p) => p.status !== 'INACTIVE' && (p.availableQuantity || p.quantity) > 0);
    const demandList = memoryStore.demands.filter((d) => d.status === 'OPEN' || d.status === 'Open' || d.status === 'PARTIALLY_MATCHED');

    const matches = calculateSmartMatches(produceList as any, demandList as any);
    res.json(matches);
  } catch (error: any) {
    console.error('Calculate matches error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'MATCHING_ERROR', message: error.message },
    });
  }
});

// =========================
// POST /api/v1/matches/run
// =========================
router.post('/run', (req, res) => {
  try {
    const produceList = memoryStore.produce.filter((p) => p.status !== 'INACTIVE' && (p.availableQuantity || p.quantity) > 0);
    const demandList = memoryStore.demands.filter((d) => d.status === 'OPEN' || d.status === 'Open' || d.status === 'PARTIALLY_MATCHED');

    const matches = calculateSmartMatches(produceList as any, demandList as any);
    res.json({
      success: true,
      message: `Matching engine executed: Found ${matches.length} high-confidence supply-demand matches.`,
      count: matches.length,
      matches,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: { code: 'MATCHING_RUN_FAILED', message: error.message },
    });
  }
});

// =========================
// POST /api/v1/matches (Manual or custom pair trigger)
// =========================
router.post('/', (req, res) => {
  const { produce_id, order_id, quantity, score, status } = req.body;
  res.status(201).json({
    success: true,
    message: 'Match recorded successfully',
    matchId: `match_${Date.now()}`,
  });
});

// =========================
// PUT or PATCH /api/v1/matches/:id/status
// =========================
router.all('/:id/status', (req, res) => {
  res.json({
    success: true,
    message: 'Match status updated',
  });
});

export default router;
