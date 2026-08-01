/**
 * controllers/reviewController.js — Product Reviews
 */

const asyncHandler = require('express-async-handler');
const Review       = require('../models/Review');
const Order        = require('../models/Order');
const Product      = require('../models/Product');

// ─── @route   GET /api/reviews/product/:productId ─────────────────────────────
// ─── @access  Public
const getProductReviews = asyncHandler(async (req, res) => {
  const page  = Math.max(1, parseInt(req.query.page)  || 1);
  const limit = Math.min(20, parseInt(req.query.limit) || 5);
  const skip  = (page - 1) * limit;

  const [reviews, total] = await Promise.all([
    Review.find({ product: req.params.productId, isApproved: true })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Review.countDocuments({ product: req.params.productId, isApproved: true }),
  ]);

  res.json({ success: true, total, page, pages: Math.ceil(total / limit), reviews });
});

// ─── @route   POST /api/reviews/product/:productId ────────────────────────────
// ─── @access  Private
const createReview = asyncHandler(async (req, res) => {
  const { rating, title, comment } = req.body;
  const productId = req.params.productId;

  // Check product exists
  const product = await Product.findById(productId);
  if (!product) { res.status(404); throw new Error('Product not found'); }

  // Check for duplicate review
  const existing = await Review.findOne({ product: productId, user: req.user._id });
  if (existing) {
    res.status(400);
    throw new Error('You have already reviewed this product');
  }

  // Check verified purchase
  const hasPurchased = await Order.exists({
    user:   req.user._id,
    status: 'delivered',
    'items.product': productId,
  });

  const review = await Review.create({
    product:            productId,
    user:               req.user._id,
    rating,
    title:              title || '',
    comment,
    isVerifiedPurchase: !!hasPurchased,
  });

  await review.populate('user', 'name avatar');

  res.status(201).json({ success: true, review });
});

// ─── @route   PUT /api/reviews/:id ────────────────────────────────────────────
// ─── @access  Private (own review)
const updateReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) { res.status(404); throw new Error('Review not found'); }

  if (review.user.toString() !== req.user._id.toString()) {
    res.status(403); throw new Error('Not authorized to update this review');
  }

  const { rating, title, comment } = req.body;
  if (rating)  review.rating  = rating;
  if (title)   review.title   = title;
  if (comment) review.comment = comment;

  await review.save();
  await review.populate('user', 'name avatar');

  res.json({ success: true, review });
});

// ─── @route   DELETE /api/reviews/:id ─────────────────────────────────────────
// ─── @access  Private (own review) | Admin
const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) { res.status(404); throw new Error('Review not found'); }

  const isOwner = review.user.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'admin') {
    res.status(403); throw new Error('Not authorized to delete this review');
  }

  await review.deleteOne();

  res.json({ success: true, message: 'Review deleted' });
});

// ─── @route   POST /api/reviews/:id/helpful ───────────────────────────────────
// ─── @access  Private
const markHelpful = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) { res.status(404); throw new Error('Review not found'); }

  const idx = review.helpful.indexOf(req.user._id);
  if (idx === -1) {
    review.helpful.push(req.user._id);
  } else {
    review.helpful.splice(idx, 1);
  }

  await review.save();

  res.json({ success: true, helpfulCount: review.helpful.length });
});

module.exports = { getProductReviews, createReview, updateReview, deleteReview, markHelpful };
