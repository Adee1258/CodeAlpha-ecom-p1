/**
 * routes/adminRoutes.js — Admin Panel Routes
 * All routes require: protect + isAdmin
 *
 * GET  /api/admin/dashboard
 * GET  /api/admin/users
 * GET  /api/admin/users/:id
 * PUT  /api/admin/users/:id
 * DEL  /api/admin/users/:id
 * GET  /api/admin/orders
 * PUT  /api/admin/orders/:id/status
 * GET  /api/admin/reviews
 * PUT  /api/admin/reviews/:id/approve
 */

const express = require('express');
const router  = express.Router();

const {
  getDashboard,
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  getAllOrders,
  updateOrderStatus,
  getReviews,
  toggleReviewApproval,
} = require('../controllers/adminController');

const { protect }  = require('../middlewares/auth');
const { isAdmin }  = require('../middlewares/admin');

// Apply protect + isAdmin to every admin route
router.use(protect, isAdmin);

// Dashboard
router.get('/dashboard', getDashboard);

// User management
router.get('/users',      getUsers);
router.route('/users/:id')
  .get(getUser)
  .put(updateUser)
  .delete(deleteUser);

// Order management
router.get('/orders',              getAllOrders);
router.put('/orders/:id/status',   updateOrderStatus);

// Review management
router.get('/reviews',             getReviews);
router.put('/reviews/:id/approve', toggleReviewApproval);

module.exports = router;
