/**
 * Admin Routes
 * =============
 * All routes in this file require admin authentication.
 * Routes are protected with adminMiddleware which verifies:
 * 1. User is authenticated (via authMiddleware)
 * 2. User role is 'admin'
 */

const express = require("express");
const router = express.Router();
const adminController = require("../controllers/adminController");
const { verifyAdmin } = require("../middleware/adminMiddleware");
const auth = require("../middleware/authMiddleware");

/**
 * =========================
 * Dashboard & Analytics
 * =========================
 */

/**
 * @swagger
 * /admin/dashboard:
 *   get:
 *     summary: Get admin dashboard summary
 *     tags: [Admin]
 *     description: Returns comprehensive dashboard statistics including user count, orders, revenue, etc.
 *     responses:
 *       200:
 *         description: Dashboard data loaded successfully
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Not authorized (not an admin)
 */
router.get(
  "/dashboard",
  auth,
  verifyAdmin,
  adminController.getDashboardSummary
);

/**
 * @swagger
 * /admin/analytics:
 *   get:
 *     summary: Get system analytics
 *     tags: [Admin]
 *     description: Returns monthly analytics data including order count and revenue trends
 *     parameters:
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *         description: Time period (e.g., 'month', 'year')
 *     responses:
 *       200:
 *         description: Analytics data retrieved successfully
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Not authorized
 */
router.get(
  "/analytics",
  auth,
  verifyAdmin,
  adminController.getAnalytics
);

/**
 * =========================
 * System & Health Check
 * =========================
 */

/**
 * @swagger
 * /admin/system-health:
 *   get:
 *     summary: Get system health status
 *     tags: [Admin]
 *     description: Returns system health metrics and database connectivity status
 *     responses:
 *       200:
 *         description: System health data retrieved
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Not authorized
 */
router.get(
  "/system-health",
  auth,
  verifyAdmin,
  adminController.getSystemHealth
);

/**
 * =========================
 * User Management
 * =========================
 */

/**
 * @swagger
 * /admin/users:
 *   get:
 *     summary: Get all users with filters
 *     tags: [Admin - Users]
 *     description: Retrieves list of users with optional filtering and pagination
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *         description: Filter by status (Active/Inactive)
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by name or email
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Results limit (default 100)
 *       - in: query
 *         name: skip
 *         schema:
 *           type: integer
 *         description: Number of records to skip for pagination
 *     responses:
 *       200:
 *         description: Users list retrieved successfully
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Not authorized
 */
router.get(
  "/users",
  auth,
  verifyAdmin,
  adminController.getAllUsers
);

/**
 * @swagger
 * /admin/users/{id}:
 *   put:
 *     summary: Update user details
 *     tags: [Admin - Users]
 *     description: Updates user status, role, and other admin-controlled properties
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *               role:
 *                 type: string
 *     responses:
 *       200:
 *         description: User updated successfully
 *       404:
 *         description: User not found
 *       403:
 *         description: Cannot modify this user
 */
router.put(
  "/users/:id",
  auth,
  verifyAdmin,
  adminController.updateUser
);

/**
 * @swagger
 * /admin/users/{id}:
 *   delete:
 *     summary: Delete user account
 *     tags: [Admin - Users]
 *     description: Removes a user account from the system
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: User ID
 *     responses:
 *       200:
 *         description: User deleted successfully
 *       404:
 *         description: User not found
 *       403:
 *         description: Cannot delete admin accounts
 */
router.delete(
  "/users/:id",
  auth,
  verifyAdmin,
  adminController.deleteUser
);

module.exports = router;
