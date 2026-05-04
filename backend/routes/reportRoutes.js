/**
 * Report Routes
 * ==============
 * Routes for admin reports and analytics.
 * All routes in this file require admin authentication.
 */

const express = require("express");
const router = express.Router();
const reportController = require("../controllers/reportController");
const auth = require("../middleware/authMiddleware");
const { verifyAdmin } = require("../middleware/adminMiddleware");

/**
 * @swagger
 * tags:
 *   name: Reports
 *   description: Admin reports and analytics APIs
 */

/**
 * @swagger
 * /reports/admin-summary:
 *   get:
 *     summary: Get admin summary report
 *     tags: [Reports]
 *     description: Returns comprehensive summary of all admin dashboard metrics
 *     responses:
 *       200:
 *         description: Admin summary retrieved successfully
 *       401:
 *         description: User not authenticated
 *       403:
 *         description: User is not an admin
 */
router.get(
  "/reports/admin-summary",
  auth,
  verifyAdmin,
  reportController.getAdminSummary
);

module.exports = router;
