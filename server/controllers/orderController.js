/**
 * controllers/orderController.js — Order Processing
 */

const asyncHandler = require('express-async-handler');
const Order        = require('../models/Order');
const Product      = require('../models/Product');
const sendEmail    = require('../utils/sendEmail');

// ─── @route   POST /api/orders ────────────────────────────────────────────────
// ─── @access  Private
const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod, notes, couponCode } = req.body;

  if (!items || items.length === 0) {
    res.status(400);
    throw new Error('No order items provided');
  }

  // Validate stock and compute prices
  const orderItems   = [];
  let   itemsPrice   = 0;

  for (const item of items) {
    const product = await Product.findById(item.product);

    if (!product || !product.isActive) {
      res.status(404);
      throw new Error(`Product not found: ${item.product}`);
    }

    if (product.stock < item.quantity) {
      res.status(400);
      throw new Error(`Insufficient stock for "${product.name}". Available: ${product.stock}`);
    }

    const unitPrice = product.discountPrice > 0 && product.discountPrice < product.price
      ? product.discountPrice
      : product.price;

    orderItems.push({
      product:  product._id,
      name:     product.name,
      image:    product.images[0]?.url || '',
      price:    unitPrice,
      quantity: item.quantity,
      variant:  item.variant || '',
    });

    itemsPrice += unitPrice * item.quantity;
  }

  // Shipping: free over $50
  const shippingPrice  = itemsPrice >= 50 ? 0 : 9.99;
  // Tax: 8%
  const taxPrice       = Math.round(itemsPrice * 0.08 * 100) / 100;
  const totalPrice     = Math.round((itemsPrice + shippingPrice + taxPrice) * 100) / 100;

  const order = await Order.create({
    user:            req.user._id,
    items:           orderItems,
    shippingAddress,
    paymentMethod:   paymentMethod || 'cod',
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice,
    couponCode:      couponCode || '',
    notes:           notes || '',
    statusHistory: [{ status: 'pending', message: 'Order placed', updatedBy: req.user._id }],
  });

  // Decrement product stock
  for (const item of orderItems) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: -item.quantity, soldCount: item.quantity },
    });
  }

  // Send confirmation email (non-blocking)
  try {
    await sendEmail({
      to:      req.user.email,
      subject: `Order Confirmed — ${order.orderNumber}`,
      html: `
        <h2>Your order has been placed!</h2>
        <p>Order Number: <strong>${order.orderNumber}</strong></p>
        <p>Total: <strong>$${totalPrice}</strong></p>
        <p>We will notify you once it ships.</p>
      `,
    });
  } catch (_) { /* email failure is non-fatal */ }

  res.status(201).json({ success: true, order });
});

// ─── @route   GET /api/orders/my ──────────────────────────────────────────────
// ─── @access  Private
const getMyOrders = asyncHandler(async (req, res) => {
  const page  = Math.max(1, parseInt(req.query.page)  || 1);
  const limit = Math.min(20, parseInt(req.query.limit) || 10);
  const skip  = (page - 1) * limit;

  const [orders, total] = await Promise.all([
    Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Order.countDocuments({ user: req.user._id }),
  ]);

  res.json({ success: true, total, page, pages: Math.ceil(total / limit), orders });
});

// ─── @route   GET /api/orders/:id ─────────────────────────────────────────────
// ─── @access  Private (own order) | Admin (any)
const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('user', 'name email')
    .populate('items.product', 'name images slug');

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  // Customers can only see their own orders
  if (req.user.role !== 'admin' && order.user._id.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to view this order');
  }

  res.json({ success: true, order });
});

// ─── @route   PUT /api/orders/:id/cancel ──────────────────────────────────────
// ─── @access  Private
const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) { res.status(404); throw new Error('Order not found'); }

  if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403); throw new Error('Not authorized');
  }

  const cancellable = ['pending', 'confirmed'];
  if (!cancellable.includes(order.status)) {
    res.status(400);
    throw new Error(`Order cannot be cancelled at status: ${order.status}`);
  }

  order.status       = 'cancelled';
  order.cancelReason = req.body.reason || 'Cancelled by customer';
  order.statusHistory.push({
    status:    'cancelled',
    message:   req.body.reason || 'Cancelled by customer',
    updatedBy: req.user._id,
  });

  // Restore stock
  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: item.quantity, soldCount: -item.quantity },
    });
  }

  await order.save();

  res.json({ success: true, message: 'Order cancelled successfully', order });
});

module.exports = { createOrder, getMyOrders, getOrder, cancelOrder };
