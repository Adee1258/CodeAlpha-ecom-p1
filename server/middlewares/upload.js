/**
 * middlewares/upload.js — Multer Upload Middleware Exports
 * Re-exports the pre-configured multer instances from config/cloudinary.js
 * so routes can import a single, consistent upload middleware
 */

const { uploadProduct, uploadAvatar } = require('../config/cloudinary');
const path = require('path');
const fs   = require('fs');

// Ensure local uploads directory exists (used when Cloudinary is not configured)
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

/**
 * uploadSingleProduct  — single image field named "image"
 * uploadMultipleProducts — up to 5 images, field named "images"
 * uploadSingleAvatar   — single image field named "avatar"
 */
const uploadSingleProduct   = uploadProduct.single('image');
const uploadMultipleProducts = uploadProduct.array('images', 5);
const uploadSingleAvatar    = uploadAvatar.single('avatar');

/**
 * Wrapper that converts Multer callback errors into Express next(err) errors
 * so the global error handler can format them correctly
 */
const handleUpload = (multerFn) => (req, res, next) => {
  multerFn(req, res, (err) => {
    if (err) {
      res.status(400);
      return next(err);
    }
    next();
  });
};

module.exports = {
  uploadSingleProduct:    handleUpload(uploadSingleProduct),
  uploadMultipleProducts: handleUpload(uploadMultipleProducts),
  uploadSingleAvatar:     handleUpload(uploadSingleAvatar),
};
