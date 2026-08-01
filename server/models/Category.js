/**
 * models/Category.js — Product Category Schema
 */

const mongoose = require('mongoose');
const slugify  = require('slugify');

const categorySchema = new mongoose.Schema(
  {
    name: {
      type:      String,
      required:  [true, 'Category name is required'],
      unique:    true,
      trim:      true,
      maxlength: [50, 'Category name cannot exceed 50 characters'],
    },
    slug: {
      type:   String,
      unique: true,
      lowercase: true,
    },
    description: {
      type:      String,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default:   '',
    },
    image: {
      url:      { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    parent: {
      type: mongoose.Schema.Types.ObjectId,
      ref:  'Category',
      default: null,
    },
    isActive: {
      type:    Boolean,
      default: true,
    },
    sortOrder: {
      type:    Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON:     { virtuals: true },
    toObject:   { virtuals: true },
  }
);

// ─── Auto-generate slug from name ─────────────────────────────────────────────
categorySchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

// ─── Virtual: product count (populated via aggregation elsewhere) ──────────────
categorySchema.virtual('products', {
  ref:          'Product',
  localField:   '_id',
  foreignField: 'category',
  justOne:      false,
});

module.exports = mongoose.model('Category', categorySchema);
