/**
 * routes/reviewRoutes.js — Review Routes
 * GET    /api/reviews/product/:productId   — get product reviews (public)
 * POST   /api/reviews/product/:productId   — write review (auth)
 * PUT    /api/reviews/:id                  — edit own review (auth)
 * DELETE /api/reviews/:id                  — delete review (owner or admin)
 * POST   /api/reviews/:id/helpful          — mark helpful toggle (auth)
 */

const express = require('express');
const router  = express.Router();

const {
  getProductReviews,
  createReview,
  updateReview,
  deleteReview,
  markHelpful,
} = require('../controllers/reviewController');

const { protect }     = require('../middlewares/auth');
const { isAdmin }     = require('../middlewares/admin');

router.get('/product/:productId',  getProductReviews);
router.post('/product/:productId', protect, createReview);
router.put('/:id',                 protect, updateReview);
router.delete('/:id',              protect, deleteReview);
router.post('/:id/helpful',        protect, markHelpful);

module.exports = router;
