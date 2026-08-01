/**
 * routes/authRoutes.js — Authentication Routes
 * POST /api/auth/register
 * POST /api/auth/login
 * GET  /api/auth/me
 * POST /api/auth/forgot-password
 * PUT  /api/auth/reset-password/:token
 * PUT  /api/auth/verify-email/:token
 * PUT  /api/auth/change-password
 */

const express  = require('express');
const { body } = require('express-validator');
const router   = express.Router();

const {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword,
  verifyEmail,
  changePassword,
} = require('../controllers/authController');

const { protect }  = require('../middlewares/auth');
const validate     = require('../middlewares/validate');

// ─── Validation rules ─────────────────────────────────────────────────────────
const registerRules = [
  body('name').trim().notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2–50 characters'),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

const loginRules = [
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

const changePasswordRules = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
];

// ─── Routes ───────────────────────────────────────────────────────────────────
router.post('/register',        registerRules,       validate, register);
router.post('/login',           loginRules,          validate, login);
router.get('/me',               protect,                       getMe);
router.post('/forgot-password', body('email').isEmail(),       validate, forgotPassword);
router.put('/reset-password/:resetToken',                      resetPassword);
router.put('/verify-email/:token',                             verifyEmail);
router.put('/change-password',  protect, changePasswordRules,  validate, changePassword);

module.exports = router;
