/**
 * Admin Authorization Middleware
 * ================================
 * This middleware verifies that the authenticated user is an admin
 * and has permission to access admin-only endpoints.
 * 
 * @requires User to be authenticated (via authMiddleware)
 * @requires User role to be 'admin'
 */

/**
 * Verify Admin Access
 * 
 * Checks if the current authenticated user has admin privileges.
 * Must be used after authMiddleware in the route chain.
 * 
 * @param {Object} req - Express request object
 * @param {Object} req.user - Authenticated user object (from authMiddleware)
 * @param {String} req.user.role - User role from database
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 * 
 * @returns {void} Calls next() if user is admin, sends error otherwise
 */
const verifyAdmin = (req, res, next) => {
  try {
    // Check if user is authenticated
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please login first."
      });
    }

    // Check if user has admin role
    const userRole = String(req.user?.role || "").toLowerCase();
    if (userRole !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Admin privileges required."
      });
    }

    // User is admin, proceed to next middleware/controller
    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error verifying admin access",
      error: error.message
    });
  }
};

module.exports = { verifyAdmin };
