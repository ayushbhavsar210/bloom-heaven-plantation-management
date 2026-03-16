const express = require("express");
const { body } = require("express-validator");

const router = express.Router();
const staffController = require("../controllers/staffController");
const validate = require("../middleware/validationMiddleware");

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
router.get("/staff/:id", staffController.getStaffById);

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
  body("fullName").notEmpty(),
  body("email").isEmail(),
  body("password").isLength({ min: 6 }),
  body("phoneNumber").notEmpty(),
  body("role").notEmpty(),
  body("city").notEmpty(),
  body("status").notEmpty(),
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