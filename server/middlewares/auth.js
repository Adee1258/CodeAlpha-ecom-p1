/**
 * middlewares/auth.js — JWT Authentication Middleware
 * Verifies Bearer token and attaches user to req.user
 */

const jwt          = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const User         = require('../models/User');

/**
 * protect — requires a valid JWT in Authorization header
 * Usage: router.get('/route', protect, handler)
 */
const protect = asyncHandler(async (req, res, next) => {
  let token;

  // Accept token from Authorization header (Bearer <token>)
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    res.status(401);
    throw new Error('Not authorized — no token provided');
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user to request (exclude password)
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      res.status(401);
      throw new Error('User belonging to this token no longer exists');
    }

    if (!req.user.isActive) {
      res.status(403);
      throw new Error('Your account has been deactivated. Contact support.');
    }

    next();
  } catch (err) {
    res.status(401);
    throw new Error('Not authorized — token invalid or expired');
  }
});

/**
 * optionalAuth — attaches user if token present; does NOT block unauthenticated requests
 * Useful for public routes that show extra info when logged in
 */
const optionalAuth = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
    } catch (_) {
      req.user = null;
    }
  }

  next();
});

module.exports = { protect, optionalAuth };
