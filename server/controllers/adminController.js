/**
 * controllers/adminController.js — Admin Panel Controller
 * Dashboard stats, user management, order management
 */

const asyncHandler = require('express-async-handler');
const User         = require('../models/User');
const Product      = require('../models/Product');
const Order        = require('../models/Order');
const Review       = require('../models/Review');

// ─── @route   GET /api/admin/dashboard ────────────────────────────────────────
// ─── @access  Admin
const getDashboard = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalProducts,
    totalOrders,
    totalRevenue,
    recentOrders,
    lowStockProducts,
    ordersByStatus,
    monthlySales,
    topProducts,
  ] = await Promise.all([
    // Counts
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments({ isActive: true }),
    Order.countDocuments(),
    Order.aggregate([
      { $match: { status: { $nin: ['cancelled', 'refunded'] } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]),

    // Recent orders (last 10)
    Order.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(10)
      .lean(),

    // Low stock (≤ 5)
    Product.find({ stock: { $lte: 5 }, isActive: true })
      .select('name stock images sku')
      .sort({ stock: 1 })
      .limit(10)
      .lean(),

    // Orders by status
    Order.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),

    // Monthly sales (last 6 months)
    Order.aggregate([
      {
        $match: {
          createdAt: { $gte: new Date(Date.now() - 6 * 30 * 24 * 60 * 60 * 1000) },
          status: { $nin: ['cancelled', 'refunded'] },
        },
      },
      {
        $group: {
          _id:      { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          revenue:  { $sum: '$totalPrice' },
          orders:   { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),

    // Top selling products
    Product.find({ isActive: true })
      .select('name soldCount images price')
      .sort({ soldCount: -1 })
      .limit(5)
      .lean(),
  ]);

  res.json({
    success: true,
    dashboard: {
      stats: {
        totalUsers,
        totalProducts,
        totalOrders,
        totalRevenue: totalRevenue[0]?.total || 0,
      },
      recentOrders,
      lowStockProducts,
      ordersByStatus: ordersByStatus.reduce((acc, s) => {
        acc[s._id] = s.count;
        return acc;
      }, {}),
      monthlySales,
      topProducts,
    },
  });
});

// ─── @route   GET /api/admin/users ────────────────────────────────────────────
// ─── @access  Admin
const getUsers = asyncHandler(async (req, res) => {
  const page    = Math.max(1, parseInt(req.query.page)  || 1);
  const limit   = Math.min(50, parseInt(req.query.limit) || 20);
  const skip    = (page - 1) * limit;
  const search  = req.query.search;

  const filter = {};
  if (search) {
    filter.$or = [
      { name:  { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }
  if (req.query.role)     filter.role     = req.query.role;
  if (req.query.isActive) filter.isActive = req.query.isActive === 'true';

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    User.countDocuments(filter),
  ]);

  res.json({ success: true, total, page, pages: Math.ceil(total / limit), users });
});

// ─── @route   GET /api/admin/users/:id ────────────────────────────────────────
// ─── @access  Admin
const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).lean();
  if (!user) { res.status(404); throw new Error('User not found'); }

  const orderCount = await Order.countDocuments({ user: user._id });
  res.json({ success: true, user: { ...user, orderCount } });
});

// ─── @route   PUT /api/admin/users/:id ────────────────────────────────────────
// ─── @access  Admin
const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) { res.status(404); throw new Error('User not found'); }

  const { name, email, role, isActive } = req.body;
  if (name     !== undefined) user.name     = name;
  if (email    !== undefined) user.email    = email;
  if (role     !== undefined) user.role     = role;
  if (isActive !== undefined) user.isActive = isActive;

  await user.save();
  res.json({ success: true, user });
});

// ─── @route   DELETE /api/admin/users/:id ─────────────────────────────────────
// ─── @access  Admin
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) { res.status(404); throw new Error('User not found'); }

  if (user.role === 'admin') {
    res.status(400); throw new Error('Cannot delete an admin account');
  }

  await user.deleteOne();
  res.json({ success: true, message: 'User deleted successfully' });
});

// ─── @route   GET /api/admin/orders ───────────────────────────────────────────
// ─── @access  Admin
const getAllOrders = asyncHandler(async (req, res) => {
  const page   = Math.max(1, parseInt(req.query.page)  || 1);
  const limit  = Math.min(50, parseInt(req.query.limit) || 20);
  const skip   = (page - 1) * limit;
  const filter = {};

  if (req.query.status)  filter.status  = req.query.status;
  if (req.query.isPaid)  filter.isPaid  = req.query.isPaid === 'true';
  if (req.query.search) {
    filter.$or = [
      { orderNumber: { $regex: req.query.search, $options: 'i' } },
    ];
  }

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Order.countDocuments(filter),
  ]);

  res.json({ success: true, total, page, pages: Math.ceil(total / limit), orders });
});

// ─── @route   PUT /api/admin/orders/:id/status ────────────────────────────────
// ─── @access  Admin
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, message, trackingNumber, carrier } = req.body;
  const order = await Order.findById(req.params.id);

  if (!order) { res.status(404); throw new Error('Order not found'); }

  const validStatuses = ['pending','confirmed','processing','shipped','delivered','cancelled','refunded'];
  if (!validStatuses.includes(status)) {
    res.status(400); throw new Error('Invalid status value');
  }

  order.status = status;

  if (trackingNumber) order.trackingNumber = trackingNumber;
  if (carrier)        order.carrier        = carrier;

  if (status === 'delivered') {
    order.isDelivered = true;
    order.deliveredAt = Date.now();
  }

  if (status === 'cancelled' || status === 'refunded') {
    // Restore stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity, soldCount: -item.quantity },
      });
    }
  }

  order.statusHistory.push({
    status,
    message: message || `Order ${status}`,
    updatedBy: req.user._id,
  });

  await order.save();

  res.json({ success: true, order });
});

// ─── @route   GET /api/admin/reviews ──────────────────────────────────────────
// ─── @access  Admin
const getReviews = asyncHandler(async (req, res) => {
  const page  = Math.max(1, parseInt(req.query.page)  || 1);
  const limit = Math.min(50, parseInt(req.query.limit) || 20);
  const skip  = (page - 1) * limit;

  const filter = {};
  if (req.query.isApproved !== undefined) {
    filter.isApproved = req.query.isApproved === 'true';
  }

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate('user', 'name email')
      .populate('product', 'name slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Review.countDocuments(filter),
  ]);

  res.json({ success: true, total, page, pages: Math.ceil(total / limit), reviews });
});

// ─── @route   PUT /api/admin/reviews/:id/approve ──────────────────────────────
// ─── @access  Admin
const toggleReviewApproval = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) { res.status(404); throw new Error('Review not found'); }

  review.isApproved = !review.isApproved;
  await review.save();

  res.json({ success: true, isApproved: review.isApproved });
});

module.exports = {
  getDashboard,
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  getAllOrders,
  updateOrderStatus,
  getReviews,
  toggleReviewApproval,
};
