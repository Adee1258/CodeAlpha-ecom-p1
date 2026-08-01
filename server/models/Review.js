/**
 * models/Review.js — Product Review Schema
 * One review per user per product; updates product rating on save/delete
 */

const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    product: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Product',
      required: true,
    },
    user: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },
    rating: {
      type:     Number,
      required: [true, 'Rating is required'],
      min:      [1, 'Rating must be at least 1'],
      max:      [5, 'Rating cannot exceed 5'],
    },
    title: {
      type:      String,
      trim:      true,
      maxlength: [100, 'Review title cannot exceed 100 characters'],
      default:   '',
    },
    comment: {
      type:      String,
      required:  [true, 'Review comment is required'],
      trim:      true,
      maxlength: [1000, 'Review cannot exceed 1000 characters'],
    },
    images: [
      {
        url:      { type: String },
        publicId: { type: String },
      },
    ],
    isVerifiedPurchase: {
      type:    Boolean,
      default: false,
    },
    helpful: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref:  'User',
      },
    ],
    isApproved: {
      type:    Boolean,
      default: true, // auto-approve; set false to require moderation
    },
  },
  {
    timestamps: true,
    toJSON:     { virtuals: true },
    toObject:   { virtuals: true },
  }
);

// ─── Compound index: one review per user per product ──────────────────────────
reviewSchema.index({ product: 1, user: 1 }, { unique: true });

// ─── Static method: recalculate product average rating ────────────────────────
reviewSchema.statics.calcAverageRatings = async function (productId) {
  const stats = await this.aggregate([
    { $match: { product: productId, isApproved: true } },
    {
      $group: {
        _id:     '$product',
        count:   { $sum: 1 },
        average: { $avg: '$rating' },
      },
    },
  ]);

  const Product = mongoose.model('Product');
  if (stats.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      'ratings.average': Math.round(stats[0].average * 10) / 10,
      'ratings.count':   stats[0].count,
    });
  } else {
    await Product.findByIdAndUpdate(productId, {
      'ratings.average': 0,
      'ratings.count':   0,
    });
  }
};

// ─── Hooks: recalculate after save and after remove ───────────────────────────
reviewSchema.post('save', function () {
  this.constructor.calcAverageRatings(this.product);
});

reviewSchema.post('findOneAndDelete', function (doc) {
  if (doc) doc.constructor.calcAverageRatings(doc.product);
});

// ─── Virtual: helpful count ────────────────────────────────────────────────────
reviewSchema.virtual('helpfulCount').get(function () {
  return this.helpful?.length || 0;
});

module.exports = mongoose.model('Review', reviewSchema);
