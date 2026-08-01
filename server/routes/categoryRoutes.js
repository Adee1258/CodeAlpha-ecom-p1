/**
 * routes/categoryRoutes.js — Category Routes
 * GET    /api/categories        — all categories (public)
 * GET    /api/categories/:id    — single category (public)
 * POST   /api/categories        — create (admin)
 * PUT    /api/categories/:id    — update (admin)
 * DELETE /api/categories/:id    — delete (admin)
 */

const express = require('express');
const router  = express.Router();

const {
  getCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');

const { protect }            = require('../middlewares/auth');
const { isAdmin }            = require('../middlewares/admin');
const { uploadSingleProduct } = require('../middlewares/upload');

router.get('/',    getCategories);
router.get('/:id', getCategory);

router.post('/',   protect, isAdmin, uploadSingleProduct, createCategory);
router.put('/:id', protect, isAdmin, uploadSingleProduct, updateCategory);
router.delete('/:id', protect, isAdmin, deleteCategory);

module.exports = router;
