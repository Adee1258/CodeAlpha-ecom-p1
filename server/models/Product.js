/**
 * models/Product.js — Product Schema
 * Full-featured with images, variants, ratings
 */

const mongoose = require('mongoose');
const slugify  = require('slugify');

const productSchema = new mongoose.Schema(
  {
    name: {
      type:      String,
      required:  [true, 'Product name is required'],
      trim:      true,
      maxlength: [200, 'Product name cannot exceed 200 characters'],
    },
    slug: {
      type:      String,
      unique:    true,
      lowercase: true,
    },
    description: {
      type:     String,
      required: [true, 'Product description is required'],
    },
    shortDescription: {
      type:      String,
      maxlength: [300, 'Short description cannot exceed 300 characters'],
      default:   '',
    },
    price: {
      type:     Number,
      required: [true, 'Product price is required'],
      min:      [0, 'Price cannot be negative'],
    },
    discountPrice: {
      type:    Number,
      default: 0,
      min:     [0, 'Discount price cannot be negative'],
    },
    category: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Category',
      required: [true, 'Product category is required'],
    },
    brand: {
      type:    String,
      trim:    true,
      default: '',
    },
    images: [
      {
        url:      { type: String, required: true },
        publicId: { type: String, default: '' },
        alt:      { type: String, default: '' },
      },
    ],
    stock: {
      type:    Number,
      default: 0,
      min:     [0, 'Stock cannot be negative'],
    },
    sku: {
      type:   String,
      unique: true,
      sparse: true,
      trim:   true,
    },
    tags: [{ type: String, lowercase: true, trim: true }],
    // Colour / size variants
    variants: [
      {
        name:  { type: String }, // e.g. "Color", "Size"
        value: { type: String }, // e.g. "Red", "XL"
        stock: { type: Number, default: 0 },
        price: { type: Number, default: 0 }, // extra charge for variant
      },
    ],
    // Computed rating fields (updated via Review hooks)
    ratings: {
      average: { type: Number, default: 0, min: 0, max: 5 },
      count:   { type: Number, default: 0 },
    },
    isFeatured: {
      type:    Boolean,
      default: false,
    },
    isActive: {
      type:    Boolean,
      default: true,
    },
    weight:     { type: Number, default: 0 }, // in grams
    dimensions: {
      length: { type: Number, default: 0 },
      width:  { type: Number, default: 0 },
      height: { type: Number, default: 0 },
    },
    soldCount: { type: Number, default: 0 },
  },
  {
    timestamps: true,
    toJSON:     { virtuals: true },
    toObject:   { virtuals: true },
  }
);

// ─── Indexes for fast search & filter ─────────────────────────────────────────
productSchema.index({ name: 'text', description: 'text', brand: 'text', tags: 'text' });
productSchema.index({ category: 1, price: 1 });
// slug already has unique:true in schema definition — no duplicate index needed
productSchema.index({ isFeatured: 1, isActive: 1 });

// ─── Auto-generate slug ────────────────────────────────────────────────────────
productSchema.pre('save', async function (next) {
  if (!this.isModified('name')) return next();

  let slug = slugify(this.name, { lower: true, strict: true });

  // Ensure uniqueness by appending a counter if slug already exists
  const existing = await mongoose.models.Product.findOne({ slug, _id: { $ne: this._id } });
  if (existing) {
    slug = `${slug}-${Date.now()}`;
  }
  this.slug = slug;
  next();
});

// ─── Virtual: effective selling price ─────────────────────────────────────────
productSchema.virtual('sellingPrice').get(function () {
  return this.discountPrice > 0 && this.discountPrice < this.price
    ? this.discountPrice
    : this.price;
});

// ─── Virtual: discount percentage ─────────────────────────────────────────────
productSchema.virtual('discountPercent').get(function () {
  if (this.discountPrice > 0 && this.discountPrice < this.price) {
    return Math.round(((this.price - this.discountPrice) / this.price) * 100);
  }
  return 0;
});

// ─── Virtual: in-stock flag ────────────────────────────────────────────────────
productSchema.virtual('inStock').get(function () {
  return this.stock > 0;
});

module.exports = mongoose.model('Product', productSchema);
