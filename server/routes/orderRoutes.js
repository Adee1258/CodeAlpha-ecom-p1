/**
 * routes/orderRoutes.js — Order Routes
 * POST /api/orders             — place order
 * GET  /api/orders/my          — current user's orders
 * GET  /api/orders/:id         — single order (own or admin)
 * PUT  /api/orders/:id/cancel  — cancel order
 */

const express = require('express');
const router  = express.Router();

const {
  createOrder,
  getMyOrders,
  getOrder,
  cancelOrder,
} = require('../controllers/orderController');

const { protect } = require('../middlewares/auth');

router.use(protect); // all order routes require auth

router.post('/',           createOrder);
router.get('/my',          getMyOrders);
router.get('/:id',         getOrder);
router.put('/:id/cancel',  cancelOrder);

module.exports = router;
