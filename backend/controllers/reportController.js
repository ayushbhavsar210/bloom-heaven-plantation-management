/**
 * Report Controller
 * =================
 * Handles admin report generation and analytics.
 * Requires admin authentication via middleware.
 */

const { getDB } = require("../config/db");

/**
 * Get Admin Summary Report
 * 
 * Generates a comprehensive admin summary with statistics about:
 * - Users (total, active, inactive)
 * - Staff members (total, active, inactive)
 * - Inventory (plants, packages, services)
 * - Orders and their statuses
 * - Subscriptions
 * - Revenue metrics
 * 
 * This is an optimized query using Promise.all() for parallel execution
 * of independent database operations, improving performance.
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object  
 * @param {Function} next - Express next function for error handling
 * 
 * @returns {Object} JSON response with success flag and dashboard data
 */
exports.getAdminSummary = async (req, res, next) => {
  try {
    const db = getDB();

    // Execute all count operations in parallel for better performance
    // This is much faster than executing them sequentially
    const [
      totalUsers,
      activeUsers,
      inactiveUsers,
      totalStaff,
      activeStaff,
      inactiveStaff,
      totalPlants,
      lowStockPlants,
      outOfStockPlants,
      totalPackages,
      activePackages,
      totalServices,
      activeServices,
      totalOrders,
      pendingOrders,
      inProgressOrders,
      completedOrders,
      cancelledOrders,
      totalSubscriptions,
      activeSubscriptions,
    ] = await Promise.all([
      // User counts (excluding staff)
      db.collection("users").countDocuments({ userType: { $ne: "staff" } }),
      db.collection("users").countDocuments({
        userType: { $ne: "staff" },
        status: { $ne: "Inactive" }
      }),
      db.collection("users").countDocuments({
        userType: { $ne: "staff" },
        status: "Inactive"
      }),

      // Staff counts
      db.collection("staff").countDocuments({}),
      db.collection("staff").countDocuments({ status: { $ne: "Inactive" } }),
      db.collection("staff").countDocuments({ status: "Inactive" }),

      // Plant inventory
      db.collection("plants").countDocuments({}),
      db.collection("plants").countDocuments({ stock: { $lte: 10, $gt: 0 } }),
      db.collection("plants").countDocuments({ stock: { $lte: 0 } }),

      // Packages
      db.collection("packages").countDocuments({}),
      db.collection("packages").countDocuments({ isActive: true }),

      // Services
      db.collection("services").countDocuments({}),
      db.collection("services").countDocuments({ isActive: true }),

      // Orders by status
      db.collection("orders").countDocuments({}),
      db.collection("orders").countDocuments({ status: "Pending" }),
      db.collection("orders").countDocuments({ status: "In Progress" }),
      db.collection("orders").countDocuments({ status: "Completed" }),
      db.collection("orders").countDocuments({ status: "Cancelled" }),

      // Subscriptions
      db.collection("subscriptions").countDocuments({}),
      db.collection("subscriptions").countDocuments({ status: "Active" })
    ]);

    // Calculate revenue from paid orders
    // Uses aggregation pipeline for server-side computation
    const paidOrderRevenue = await db
      .collection("orders")
      .aggregate([
        {
          // Match only completed and paid orders
          $match: {
            status: "Completed",
            paymentStatus: "Paid"
          }
        },
        {
          // Sum all order amounts
          $group: {
            _id: null,
            total: { $sum: { $ifNull: ["$amount", 0] } }
          }
        }
      ])
      .toArray();

    // Calculate revenue from subscriptions
    const subscriptionRevenue = await db
      .collection("subscriptions")
      .aggregate([
        {
          // Sum all subscription amounts
          $group: {
            _id: null,
            total: { $sum: { $ifNull: ["$amount", 0] } }
          }
        }
      ])
      .toArray();

    // Calculate total revenue
    const revenuePaid =
      Number(paidOrderRevenue?.[0]?.total || 0) +
      Number(subscriptionRevenue?.[0]?.total || 0);

    // Return formatted response
    res.json({
      success: true,
      data: {
        // User statistics
        totalUsers,
        activeUsers,
        inactiveUsers,

        // Staff statistics
        totalStaff,
        activeStaff,
        inactiveStaff,

        // Plant statistics
        totalPlants,
        lowStockPlants,
        outOfStockPlants,

        // Package statistics
        totalPackages,
        activePackages,

        // Service statistics
        totalServices,
        activeServices,

        // Order statistics
        totalOrders,
        pendingOrders,
        inProgressOrders,
        completedOrders,
        cancelledOrders,

        // Subscription statistics
        totalSubscriptions,
        activeSubscriptions,

        // Revenue statistics
        revenuePaid
      }
    });
  } catch (error) {
    // Pass error to error handling middleware
    next(error);
  }
};
