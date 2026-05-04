const express = require("express");
const { body } = require("express-validator");

const router = express.Router();
const servicesController = require("../controllers/servicesController");
const validate = require("../middleware/validationMiddleware");

/**
 * @swagger
 * tags:
 *   name: Services
 *   description: Services API
 */

/**
 * @swagger
 * /services:
 *   get:
 *     summary: Get all services
 *     tags: [Services]
 *     responses:
 *       200:
 *         description: List of services
 */
router.get("/services", servicesController.getServices);

/**
 * @swagger
 * /services/{id}:
 *   get:
 *     summary: Get single service
 *     tags: [Services]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Service ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Service found
 *       404:
 *         description: Service not found
 */
router.get("/services/:id", servicesController.getServiceById);

/**
 * @swagger
 * /services:
 *   post:
 *     summary: Create service
 *     tags: [Services]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               serviceName:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *               duration:
 *                 type: string
 *               status:
 *                 type: string
 *     responses:
 *       201:
 *         description: Service created successfully
 */
router.post(
  "/services",
  body("title").optional().isString(),
  body("serviceName").optional().isString(),
  body("price").notEmpty().isFloat({ gt: 0 }),
  body("steps").optional().isArray(),
  body("stepsText").optional().isString(),
  body("description").optional().isString(),
  body("img").optional().isString(),
  body("durationDays").optional().isInt({ gt: 0 }),
  body("isActive").optional().isBoolean(),
  validate,
  servicesController.createService
);

/**
 * @swagger
 * /services/{id}:
 *   put:
 *     summary: Update service
 *     tags: [Services]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Service ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               serviceName:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *               duration:
 *                 type: string
 *               status:
 *                 type: string
 *     responses:
 *       200:
 *         description: Service updated successfully
 */
router.put(
  "/services/:id",
  body("title").optional().isString(),
  body("serviceName").optional().isString(),
  body("price").optional().isFloat({ gt: 0 }),
  body("steps").optional().isArray(),
  body("stepsText").optional().isString(),
  body("description").optional().isString(),
  body("img").optional().isString(),
  body("durationDays").optional().isInt({ gt: 0 }),
  body("isActive").optional().isBoolean(),
  validate,
  servicesController.updateService
);

/**
 * @swagger
 * /services/{id}:
 *   delete:
 *     summary: Delete service
 *     tags: [Services]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Service ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Service deleted successfully
 */
router.delete("/services/:id", servicesController.deleteService);

module.exports = router;