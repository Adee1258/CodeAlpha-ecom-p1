/**
 * controllers/uploadController.js — Image Upload Controller
 * Returns URL(s) of uploaded files for use in forms
 */

const asyncHandler = require('express-async-handler');

// ─── @route   POST /api/upload/image ──────────────────────────────────────────
// ─── @access  Admin
const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('No file uploaded');
  }

  const url      = req.file.path || `/uploads/${req.file.filename}`;
  const publicId = req.file.filename || '';

  res.json({ success: true, url, publicId });
});

// ─── @route   POST /api/upload/images ─────────────────────────────────────────
// ─── @access  Admin
const uploadImages = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    res.status(400);
    throw new Error('No files uploaded');
  }

  const files = req.files.map((file) => ({
    url:      file.path || `/uploads/${file.filename}`,
    publicId: file.filename || '',
  }));

  res.json({ success: true, files });
});

module.exports = { uploadImage, uploadImages };
