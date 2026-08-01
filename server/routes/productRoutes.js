/**
 * routes/productRoutes.js — Product Routes
 * GET    /api/products              — list with filter/sort/paginate
 * GET    /api/products/featured     — featured products
 * GET    /api/products/search       — full-text search
 * GET    /api/products/:id          — single product (id or slug)
 * POST   /api/products              — create (admin)
 * PUT    /api/products/:id          — update (admin)
 * DELETE /api/products/:id          — delete (admin)
 * DELETE /api/products/:id/images/:imageId — remove one image (admin)
 */

const express = require('express');
const router  = express.Router();

const {
  getProducts,
  getFeaturedProducts,
  searchProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProductImage,
  deleteProduct,
} = require('../controllers/productController');

const { protect }                  = require('../middlewares/auth');
const { isAdmin }                  = require('../middlewares/admin');
const { uploadMultipleProducts }   = require('../middlewares/upload');

// Public routes
router.get('/featured', getFeaturedProducts);
router.get('/search',   searchProducts);
router.get('/',         getProducts);
router.get('/:id',      getProduct);

// Admin-protected routes
router.post('/',   protect, isAdmin, uploadMultipleProducts, createProduct);
router.put('/:id', protect, isAdmin, uploadMultipleProducts, updateProduct);
router.delete('/:id/images/:imageId', protect, isAdmin, deleteProductImage);
router.delete('/:id', protect, isAdmin, deleteProduct);

module.exports = router;
