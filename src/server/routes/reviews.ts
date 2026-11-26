import express from 'express';
import db from '../db';
import { INITIAL_REVIEWS } from '../../data/mockData';

const router = express.Router();

// Create a review
router.post('/', async (req, res) => {
  try {
    const { order_id, orderId, reviewer_id, reviewerId, rating, comment, authorName, authorRole, cropName } = req.body;

    const oId = order_id || orderId || 1;
    const rId = reviewer_id || reviewerId || 1;
    const reviewRating = Number(rating) || 5;

    if (reviewRating < 1 || reviewRating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be an integer between 1 and 5',
      });
    }

    const [result] = await db.query(
      `INSERT INTO reviews
       (order_id, reviewer_id, rating, comment)
       VALUES (?, ?, ?, ?)`,
      [oId, rId, reviewRating, comment || null]
    );

    const newReview = {
      id: `rev_${result.insertId || Date.now()}`,
      orderId: String(oId),
      authorName: authorName || 'Kisan Reviewer',
      authorRole: authorRole || 'buyer',
      targetName: 'FasalCart Direct Market',
      cropName: cropName || 'Agricultural Produce',
      rating: reviewRating,
      comment: comment || 'Smooth pickup, prompt quality grading, and fast escrow payment settlement.',
      timestamp: new Date().toISOString(),
      verifiedTrade: true,
      helpfulVotes: 0,
    };

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      review: newReview,
    });
  } catch (error: any) {
    console.error('Create review error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit review',
      error: error.message,
    });
  }
});

// Get reviews for an order
router.get('/order/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    const [rows] = await db.query(
      `SELECT * FROM reviews WHERE order_id = ? ORDER BY id DESC`,
      [orderId]
    );
    res.json({
      success: true,
      reviews: rows,
    });
  } catch (error: any) {
    console.error('Get order reviews error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reviews',
      error: error.message,
    });
  }
});

// Get all reviews
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(`SELECT * FROM reviews ORDER BY id DESC`);
    res.json(rows.length > 0 ? rows : INITIAL_REVIEWS);
  } catch (error: any) {
    console.error('Get all reviews error:', error);
    res.json(INITIAL_REVIEWS);
  }
});

export default router;
