/**
 * middlewares/admin.js — Role-based Access Control
 * Must be used AFTER the protect middleware
 */

/**
 * authorizeRoles — restrict access to specific roles
 * Usage: router.get('/admin-only', protect, authorizeRoles('admin'), handler)
 */
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      res.status(401);
      return next(new Error('Not authenticated'));
    }

    if (!roles.includes(req.user.role)) {
      res.status(403);
      return next(
        new Error(
          `Role '${req.user.role}' is not authorized to access this resource`
        )
      );
    }

    next();
  };
};

/**
 * isAdmin — shorthand for authorizeRoles('admin')
 */
const isAdmin = authorizeRoles('admin');

module.exports = { authorizeRoles, isAdmin };
