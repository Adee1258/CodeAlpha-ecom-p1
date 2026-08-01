/**
 * models/Order.js — Order Schema
 * Tracks items, shipping, payment and lifecycle status
 */

const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Product',
      required: true,
    },
    name:       { type: String, required: true },
    image:      { type: String, required: true },
    price:      { type: Number, required: true },
    quantity:   { type: Number, required: true, min: 1 },
    variant:    { type: String, default: '' }, // e.g. "Color: Red / Size: M"
  },
  { _id: true }
);

const shippingAddressSchema = new mongoose.Schema(
  {
    fullName:  { type: String, required: true },
    street:    { type: String, required: true },
    city:      { type: String, required: true },
    state:     { type: String, required: true },
    country:   { type: String, required: true },
    zipCode:   { type: String, required: true },
    phone:     { type: String, required: true },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type:   String,
      unique: true,
    },
    user: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },
    items: {
      type:     [orderItemSchema],
      required: true,
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0,
        message:   'Order must have at least one item',
      },
    },
    shippingAddress: {
      type:     shippingAddressSchema,
      required: true,
    },
    // Pricing breakdown
    itemsPrice:    { type: Number, required: true, default: 0 },
    shippingPrice: { type: Number, required: true, default: 0 },
    taxPrice:      { type: Number, required: true, default: 0 },
    totalPrice:    { type: Number, required: true, default: 0 },
    discountAmount:{ type: Number, default: 0 },
    couponCode:    { type: String, default: '' },

    // Payment
    paymentMethod: {
      type:    String,
      enum:    ['stripe', 'paypal', 'cod'], // cash on delivery
      default: 'cod',
    },
    paymentResult: {
      id:         String,
      status:     String,
      updateTime: String,
      email:      String,
    },
    isPaid:   { type: Boolean, default: false },
    paidAt:   Date,

    // Fulfillment status lifecycle
    status: {
      type:    String,
      enum:    ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'],
      default: 'pending',
    },
    statusHistory: [
      {
        status:    { type: String },
        message:   { type: String, default: '' },
        updatedAt: { type: Date, default: Date.now },
        updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      },
    ],
    trackingNumber: { type: String, default: '' },
    carrier:        { type: String, default: '' },
    isDelivered:    { type: Boolean, default: false },
    deliveredAt:    Date,

    // Cancellation / refund
    cancelReason:  { type: String, default: '' },
    refundAmount:  { type: Number, default: 0 },

    notes: { type: String, default: '' }, // customer notes
  },
  {
    timestamps: true,
  }
);

// ─── Auto-generate order number before save ────────────────────────────────────
orderSchema.pre('save', async function (next) {
  if (!this.orderNumber) {
    const count = await mongoose.models.Order.countDocuments();
    this.orderNumber = `ORD-${Date.now()}-${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

// ─── Index for fast lookups ────────────────────────────────────────────────────
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1 });
// orderNumber already has unique:true in schema definition — no duplicate index needed

module.exports = mongoose.model('Order', orderSchema);
