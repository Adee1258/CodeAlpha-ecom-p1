/**
 * middlewares/errorHandler.js — Global Error Handler
 * Catches all errors thrown/passed via next(err) and formats a JSON response
 */

const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode !== 200 ? res.statusCode : 500;
  let message    = err.message || 'Internal Server Error';

  // ── Mongoose: Bad ObjectId ──────────────────────────────────────────────────
  if (err.name === 'CastError') {
    statusCode = 404;
    message    = `Resource not found with id: ${err.value}`;
  }

  // ── Mongoose: Duplicate key ─────────────────────────────────────────────────
  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    message    = `Duplicate value for field '${field}'. Please use a different value.`;
  }

  // ── Mongoose: Validation errors ─────────────────────────────────────────────
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message    = Object.values(err.errors)
      .map((e) => e.message)
      .join('. ');
  }

  // ── JWT: Invalid token ───────────────────────────────────────────────────────
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message    = 'Invalid token. Please log in again.';
  }

  // ── JWT: Expired token ───────────────────────────────────────────────────────
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message    = 'Token has expired. Please log in again.';
  }

  // ── Multer: File too large ───────────────────────────────────────────────────
  if (err.code === 'LIMIT_FILE_SIZE') {
    statusCode = 400;
    message    = 'File size too large. Maximum allowed size exceeded.';
  }

  res.status(statusCode).json({
    success: false,
    message,
    // Include stack trace in development only
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
