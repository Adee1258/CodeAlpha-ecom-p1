/**
 * controllers/userController.js — User Profile Controller
 * Profile update, addresses, wishlist management
 */

const asyncHandler = require('express-async-handler');
const User         = require('../models/User');
const { cloudinary } = require('../config/cloudinary');

// ─── @route   PUT /api/users/profile ──────────────────────────────────────────
// ─── @access  Private
const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;

  const user = await User.findById(req.user._id);

  if (name)  user.name  = name;
  if (phone) user.phone = phone;

  // Handle avatar upload
  if (req.file) {
    // Delete old cloudinary image if present
    if (user.avatar?.publicId) {
      await cloudinary.uploader.destroy(user.avatar.publicId).catch(() => {});
    }
    user.avatar = {
      url:      req.file.path || `/uploads/${req.file.filename}`,
      publicId: req.file.filename || '',
    };
  }

  await user.save();

  res.json({
    success: true,
    message: 'Profile updated successfully',
    user: {
      _id:    user._id,
      name:   user.name,
      email:  user.email,
      phone:  user.phone,
      avatar: user.avatar,
      role:   user.role,
    },
  });
});

// ─── @route   GET /api/users/addresses ────────────────────────────────────────
// ─── @access  Private
const getAddresses = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('addresses');
  res.json({ success: true, addresses: user.addresses });
});

// ─── @route   POST /api/users/addresses ───────────────────────────────────────
// ─── @access  Private
const addAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const { label, street, city, state, country, zipCode, isDefault } = req.body;

  // If setting as default, unset all others
  if (isDefault) {
    user.addresses.forEach((addr) => (addr.isDefault = false));
  }

  user.addresses.push({ label, street, city, state, country, zipCode, isDefault: !!isDefault });
  await user.save();

  res.status(201).json({ success: true, addresses: user.addresses });
});

// ─── @route   PUT /api/users/addresses/:id ────────────────────────────────────
// ─── @access  Private
const updateAddress = asyncHandler(async (req, res) => {
  const user    = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.id);

  if (!address) {
    res.status(404);
    throw new Error('Address not found');
  }

  const { label, street, city, state, country, zipCode, isDefault } = req.body;

  if (isDefault) {
    user.addresses.forEach((addr) => (addr.isDefault = false));
  }

  Object.assign(address, { label, street, city, state, country, zipCode, isDefault: !!isDefault });
  await user.save();

  res.json({ success: true, addresses: user.addresses });
});

// ─── @route   DELETE /api/users/addresses/:id ─────────────────────────────────
// ─── @access  Private
const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.addresses = user.addresses.filter(
    (addr) => addr._id.toString() !== req.params.id
  );
  await user.save();

  res.json({ success: true, message: 'Address removed', addresses: user.addresses });
});

// ─── @route   GET /api/users/wishlist ─────────────────────────────────────────
// ─── @access  Private
const getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path:   'wishlist',
    select: 'name images price discountPrice ratings slug isActive',
    match:  { isActive: true },
  });

  res.json({ success: true, wishlist: user.wishlist });
});

// ─── @route   POST /api/users/wishlist/:productId ─────────────────────────────
// ─── @access  Private
const toggleWishlist = asyncHandler(async (req, res) => {
  const user      = await User.findById(req.user._id);
  const productId = req.params.productId;

  const index = user.wishlist.indexOf(productId);
  let action;

  if (index === -1) {
    user.wishlist.push(productId);
    action = 'added';
  } else {
    user.wishlist.splice(index, 1);
    action = 'removed';
  }

  await user.save();

  res.json({
    success: true,
    message: `Product ${action} ${action === 'added' ? 'to' : 'from'} wishlist`,
    wishlist: user.wishlist,
  });
});

module.exports = {
  updateProfile,
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  getWishlist,
  toggleWishlist,
};
