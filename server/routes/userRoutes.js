/**
 * routes/userRoutes.js — User Profile & Wishlist Routes
 * PUT    /api/users/profile
 * GET    /api/users/addresses
 * POST   /api/users/addresses
 * PUT    /api/users/addresses/:id
 * DELETE /api/users/addresses/:id
 * GET    /api/users/wishlist
 * POST   /api/users/wishlist/:productId
 */

const express = require('express');
const router  = express.Router();

const {
  updateProfile,
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  getWishlist,
  toggleWishlist,
} = require('../controllers/userController');

const { protect }         = require('../middlewares/auth');
const { uploadSingleAvatar } = require('../middlewares/upload');

// All user routes require authentication
router.use(protect);

router.put('/profile', uploadSingleAvatar, updateProfile);

router.route('/addresses')
  .get(getAddresses)
  .post(addAddress);

router.route('/addresses/:id')
  .put(updateAddress)
  .delete(deleteAddress);

router.get('/wishlist', getWishlist);
router.post('/wishlist/:productId', toggleWishlist);

module.exports = router;
