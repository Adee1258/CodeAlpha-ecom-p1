/**
 * routes/uploadRoutes.js — File Upload Routes
 * POST /api/upload/image   — single image (admin)
 * POST /api/upload/images  — multiple images (admin)
 */

const express = require('express');
const router  = express.Router();

const { uploadImage, uploadImages } = require('../controllers/uploadController');
const { protect }                   = require('../middlewares/auth');
const { isAdmin }                   = require('../middlewares/admin');
const { uploadSingleProduct, uploadMultipleProducts } = require('../middlewares/upload');

router.post('/image',  protect, isAdmin, uploadSingleProduct,    uploadImage);
router.post('/images', protect, isAdmin, uploadMultipleProducts, uploadImages);

module.exports = router;
