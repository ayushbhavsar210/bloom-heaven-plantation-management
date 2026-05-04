const express = require("express");
const { body } = require("express-validator");

const router = express.Router();
const staffController = require("../controllers/staffController");
const validate = require("../middleware/validationMiddleware");
const auth = require("../middleware/authMiddleware");

/**
 * @swagger
 * tags:
 *   name: Staff
 *   description: Staff API
 */

/**
 * @swagger
 * /staff:
 *   get:
 *     summary: Get all staff
 *     tags: [Staff]
 *     responses:
 *       200:
 *         description: List of staff
 */
router.get("/staff", staffController.getStaff);

/**
 * @swagger
 * /staff/{id}:
 *   get:
 *     summary: Get single staff
 *     tags: [Staff]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Staff ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Staff found
 *       404:
 *         description: Staff not found
 */
/**
 * @swagger
 * /staff:
 *   post:
 *     summary: Create staff
 *     tags: [Staff]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               phoneNumber:
 *                 type: string
 *               role:
 *                 type: string
 *               city:
 *                 type: string
 *               status:
 *                 type: string
 *     responses:
 *       201:
 *         description: Staff created successfully
 */
router.post(
  "/staff",
  body("name").notEmpty(),
  body("role").notEmpty(),
  body("password").isLength({ min: 6 }),
  body("salary").isNumeric(),
  validate,
  staffController.createStaff
);

/**
 * @swagger
 * /staff/{id}:
 *   put:
 *     summary: Update staff
 *     tags: [Staff]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Staff ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               phoneNumber:
 *                 type: string
 *               role:
 *                 type: string
 *               city:
 *                 type: string
 *               status:
 *                 type: string
 *     responses:
 *       200:
 *         description: Staff updated successfully
 */
/**
 * @swagger
 * /staff/{id}:
 *   delete:
 *     summary: Delete staff
 *     tags: [Staff]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Staff ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Staff deleted successfully
 */
/**
 * ========================================
 * IMPROVED CHAT ROUTES (Admin <-> Staff)
 * ========================================
 */

/**
 * @swagger
 * /staff/chat/list:
 *   get:
 *     summary: Get all staff for chat (Admin view)
 *     tags: [Chat]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of staff with last message info
 */
router.get("/chat/list", auth, staffController.getChatStaffList);

/**
 * @swagger
 * /staff/chat/unread:
 *   get:
 *     summary: Get unread message counts
 *     tags: [Chat]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Unread counts for each staff
 */
router.get("/chat/unread", auth, staffController.getUnreadCounts);

/**
 * @swagger
 * /staff/chat:
 *   get:
 *     summary: Get chat messages with a specific staff
 *     tags: [Chat]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: staffId
 *         required: true
 *         description: Staff ID to fetch chat with
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Chat messages retrieved
 */
router.get("/staff/chat", auth, staffController.getChatMessages);

/**
 * @swagger
 * /staff/chat:
 *   post:
 *     summary: Send a chat message
 *     tags: [Chat]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               senderType:
 *                 type: string
 *                 enum: [admin, staff]
 *               senderName:
 *                 type: string
 *               senderUsername:
 *                 type: string
 *               text:
 *                 type: string
 *               staffId:
 *                 type: string
 *     responses:
 *       201:
 *         description: Message sent successfully
 */
router.post("/staff/chat", auth, staffController.postChatMessage);

/**
 * @swagger
 * /staff/chat/mark-read:
 *   put:
 *     summary: Mark messages as read
 *     tags: [Chat]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               staffId:
 *                 type: string
 */
router.put("/staff/chat/mark-read", auth, staffController.markMessagesAsRead);

/**
 * @swagger
 * /staff/{id}:
 *   get:
 *     summary: Get single staff
 *     tags: [Staff]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Staff ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Staff found
 *       404:
 *         description: Staff not found
 */
router.get("/staff/:id", staffController.getStaffById);

/**
 * @swagger
 * /staff/{id}:
 *   put:
 *     summary: Update staff
 *     tags: [Staff]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Staff ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName:
 *                 type: string
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *               phoneNumber:
 *                 type: string
 *               role:
 *                 type: string
 *               city:
 *                 type: string
 *               status:
 *                 type: string
 *     responses:
 *       200:
 *         description: Staff updated successfully
 */
router.put("/staff/:id", validate, staffController.updateStaff);

/**
 * @swagger
 * /staff/{id}:
 *   delete:
 *     summary: Delete staff
 *     tags: [Staff]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Staff ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Staff deleted successfully
 */
router.delete("/staff/:id", staffController.deleteStaff);

module.exports = router;