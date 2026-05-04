/**
 * Admin Controller
 * ================
 * Handles all admin-level operations including dashboard stats,
 * user management, staff management, and system monitoring.
 * 
 * All functions require admin authentication via adminMiddleware.
 */

const { getDB } = require("../config/db");
const { ObjectId } = require("mongodb");

/**
 * Get Admin Dashboard Summary
 * 
 * Retrieves comprehensive statistics for the admin dashboard including:
 * - User counts (total, active, inactive)
 * - Staff statistics
 * - Inventory metrics (plants, packages, services)
 * - Order statistics
 * - Revenue data
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function for error handling
 * 
 * @returns {Object} Dashboard statistics with success flag
 */
exports.getDashboardSummary = async (req, res, next) => {
  try {
    const db = getDB();

    // Fetch all statistics in parallel for better performance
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
      // User Statistics
      db.collection("users").countDocuments({ userType: { $ne: "staff" } }),
      db.collection("users").countDocuments({
        userType: { $ne: "staff" },
        status: { $ne: "Inactive" }
      }),
      db.collection("users").countDocuments({
        userType: { $ne: "staff" },
        status: "Inactive"
      }),

      // Staff Statistics
      db.collection("staff").countDocuments({}),
      db.collection("staff").countDocuments({ status: { $ne: "Inactive" } }),
      db.collection("staff").countDocuments({ status: "Inactive" }),

      // Plant Statistics
      db.collection("plants").countDocuments({}),
      db.collection("plants").countDocuments({ stock: { $lte: 10, $gt: 0 } }),
      db.collection("plants").countDocuments({ stock: { $lte: 0 } }),

      // Package Statistics
      db.collection("packages").countDocuments({}),
      db.collection("packages").countDocuments({ isActive: true }),

      // Service Statistics
      db.collection("services").countDocuments({}),
      db.collection("services").countDocuments({ isActive: true }),

      // Order Statistics
      db.collection("orders").countDocuments({}),
      db.collection("orders").countDocuments({ status: "Pending" }),
      db.collection("orders").countDocuments({ status: "In Progress" }),
      db.collection("orders").countDocuments({ status: "Completed" }),
      db.collection("orders").countDocuments({ status: "Cancelled" }),

      // Subscription Statistics
      db.collection("subscriptions").countDocuments({}),
      db.collection("subscriptions").countDocuments({ status: "Active" })
    ]);

    // Calculate Revenue from Completed & Paid Orders
    const paidOrderRevenue = await db
      .collection("orders")
      .aggregate([
        {
          $match: {
            status: "Completed",
            paymentStatus: "Paid"
          }
        },
        {
          $group: {
            _id: null,
            total: { $sum: { $ifNull: ["$amount", 0] } }
          }
        }
      ])
      .toArray();

    // Calculate Revenue from Subscriptions
    const subscriptionRevenue = await db
      .collection("subscriptions")
      .aggregate([
        {
          $group: {
            _id: null,
            total: { $sum: { $ifNull: ["$amount", 0] } }
          }
        }
      ])
      .toArray();

    const orderRevenue = Number(paidOrderRevenue?.[0]?.total || 0);
    const subsRevenue = Number(subscriptionRevenue?.[0]?.total || 0);
    const totalRevenue = orderRevenue + subsRevenue;

    // Send response with all dashboard data
    res.json({
      success: true,
      data: {
        // User Statistics
        users: {
          total: totalUsers,
          active: activeUsers,
          inactive: inactiveUsers
        },

        // Staff Statistics
        staff: {
          total: totalStaff,
          active: activeStaff,
          inactive: inactiveStaff
        },

        // Inventory Statistics
        inventory: {
          plants: {
            total: totalPlants,
            lowStock: lowStockPlants,
            outOfStock: outOfStockPlants
          },
          packages: {
            total: totalPackages,
            active: activePackages
          },
          services: {
            total: totalServices,
            active: activeServices
          }
        },

        // Order Statistics
        orders: {
          total: totalOrders,
          pending: pendingOrders,
          inProgress: inProgressOrders,
          completed: completedOrders,
          cancelled: cancelledOrders
        },

        // Subscription Statistics
        subscriptions: {
          total: totalSubscriptions,
          active: activeSubscriptions
        },

        // Revenue Statistics
        revenue: {
          fromOrders: orderRevenue,
          fromSubscriptions: subsRevenue,
          total: totalRevenue
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get Analytics Data (Monthly/Period based)
 * 
 * Retrieves time-based analytics data for charts and reports.
 * Aggregates orders and revenue by month.
 * 
 * @param {Object} req - Express request object
 * @param {String} req.query.period - Time period ('month', 'year', etc.) - defaults to 'month'
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 * 
 * @returns {Object} Array of analytics data points with timestamps
 */
exports.getAnalytics = async (req, res, next) => {
  try {
    const db = getDB();
    const { period = "month" } = req.query;

    // Default to last 12 months of data
    const monthsBack = 12;
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - monthsBack);

    // Aggregate monthly order count and revenue
    const monthlyData = await db
      .collection("orders")
      .aggregate([
        {
          $match: {
            createdAt: { $gte: startDate }
          }
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" }
            },
            orderCount: { $sum: 1 },
            revenue: {
              $sum: {
                $cond: [
                  { $eq: ["$status", "Completed"] },
                  { $ifNull: ["$amount", 0] },
                  0
                ]
              }
            }
          }
        },
        {
          $sort: { "_id.year": 1, "_id.month": 1 }
        }
      ])
      .toArray();

    // Format months in response
    const formattedMonths = monthlyData.map((m) => ({
      month: `${m._id.month}/${m._id.year}`,
      orderCount: m.orderCount,
      revenue: m.revenue
    }));

    res.json({
      success: true,
      data: {
        period,
        months: formattedMonths
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get All Users with Filters
 * 
 * Retrieves user list with optional filtering by status, role, etc.
 * Excludes sensitive information like passwords.
 * 
 * @param {Object} req - Express request object
 * @param {String} req.query.status - Filter by status ('Active', 'Inactive')
 * @param {String} req.query.search - Search by name or email
 * @param {Number} req.query.limit - Limit number of results (default: 100)
 * @param {Number} req.query.skip - Skip number of records (for pagination)
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 * 
 * @returns {Object} Array of user objects without sensitive data
 */
exports.getAllUsers = async (req, res, next) => {
  try {
    const db = getDB();
    const { status, search, limit = 100, skip = 0 } = req.query;

    // Build filter object
    const filter = { userType: { $ne: "staff" } };
    
    if (status) {
      filter.status = status;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } }
      ];
    }

    // Fetch users with pagination
    const users = await db
      .collection("users")
      .find(filter)
      .project({ password: 0, refreshToken: 0 })
      .limit(Number(limit))
      .skip(Number(skip))
      .sort({ createdAt: -1 })
      .toArray();

    // Get total count for pagination info
    const total = await db.collection("users").countDocuments(filter);

    res.json({
      success: true,
      data: users,
      pagination: {
        total,
        limit: Number(limit),
        skip: Number(skip),
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update User Status or Details
 * 
 * Updates user status, role, or other admin-level properties.
 * Prevents modification of admin accounts by other admins.
 * 
 * @param {Object} req - Express request object
 * @param {String} req.params.id - User ID
 * @param {Object} req.body - Fields to update (status, role, etc.)
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 * 
 * @returns {Object} Success confirmation with updated user data
 */
exports.updateUser = async (req, res, next) => {
  try {
    const db = getDB();
    const { id } = req.params;
    const updateData = req.body;

    // Validate ObjectId
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID format"
      });
    }

    // Fetch the user first
    const user = await db.collection("users").findOne({
      _id: new ObjectId(id)
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Prevent modification of admin accounts
    if (String(user.role || "").toLowerCase() === "admin") {
      return res.status(403).json({
        success: false,
        message: "Cannot modify admin user accounts"
      });
    }

    // Prevent password modification through this endpoint
    if (updateData.password) {
      delete updateData.password;
    }

    // Update the user
    const result = await db.collection("users").findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updateData },
      { returnDocument: "after" }
    );

    res.json({
      success: true,
      message: "User updated successfully",
      data: result.value
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete User
 * 
 * Removes a user account from the system.
 * Cannot delete admin accounts.
 * 
 * @param {Object} req - Express request object
 * @param {String} req.params.id - User ID to delete
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 * 
 * @returns {Object} Success confirmation
 */
exports.deleteUser = async (req, res, next) => {
  try {
    const db = getDB();
    const { id } = req.params;

    // Validate ObjectId
    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID format"
      });
    }

    // Fetch user to check role
    const user = await db.collection("users").findOne({
      _id: new ObjectId(id)
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    if (String(user.role || "").toLowerCase() === "admin") {
      return res.status(403).json({
        success: false,
        message: "Cannot delete admin accounts"
      });
    }

    // Delete the user
    const result = await db.collection("users").deleteOne({
      _id: new ObjectId(id)
    });

    if (result.deletedCount === 0) {
      return res.status(500).json({
        success: false,
        message: "Failed to delete user"
      });
    }

    res.json({
      success: true,
      message: "User deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get System Health Status
 * 
 * Returns system health metrics including database connectivity,
 * active sessions, and potential issues.
 * 
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 * 
 * @returns {Object} Health status and metrics
 */
exports.getSystemHealth = async (req, res, next) => {
  try {
    const db = getDB();

    // Test database connection
    const collections = await db.listCollections().toArray();
    const dbHealthy = collections.length > 0;

    // Get approximate document counts for major collections
    const stats = {
      collections: collections.map((c) => c.name),
      timestamp: new Date(),
      databaseStatus: dbHealthy ? "Connected" : "Disconnected"
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.json({
      success: false,
      message: "System health check failed",
      error: error.message
    });
  }
};
