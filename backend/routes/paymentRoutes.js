const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const auth = require('../middleware/authMiddleware');

// Require authentication for all payment endpoints.
router.use(auth);

/**
 * @swagger
 * tags:
 *   - name: Payments
 *     description: Payment APIs with Razorpay integration
 */

// ===================== RAZORPAY ENDPOINTS =====================

/**
 * @swagger
 * /api/payments/razorpay/create-order:
 *   post:
 *     summary: Create Razorpay order for Buy Now or Cart Checkout
 *     tags: [Payments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               amount:
 *                 type: number
 *               description:
 *                 type: string
 *               username:
 *                 type: string
 *               orderId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Order created successfully
 */
router.post('/razorpay/create-order', paymentController.createRazorpayOrder);

/**
 * @swagger
 * /api/payments/razorpay/verify:
 *   post:
 *     summary: Verify Razorpay payment signature
 *     tags: [Payments]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               razorpayOrderId:
 *                 type: string
 *               razorpayPaymentId:
 *                 type: string
 *               razorpaySignature:
 *                 type: string
 *               username:
 *                 type: string
 *               amount:
 *                 type: number
 *               paymentType:
 *                 type: string
 *     responses:
 *       200:
 *         description: Payment verified successfully
 */
router.post('/razorpay/verify', paymentController.verifyPayment);

/**
 * @swagger
 * /api/payments/razorpay/status/{orderId}:
 *   get:
 *     summary: Get payment status by Razorpay order ID
 *     tags: [Payments]
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Payment status retrieved
 */
router.get('/razorpay/status/:razorpayOrderId', paymentController.getPaymentStatus);
router.post('/razorpay/sync-methods', paymentController.syncRazorpayMethods);

// ===================== LEGACY ENDPOINTS =====================

router.get('/', paymentController.getPayments);
router.get('/:id', paymentController.getPaymentById);
router.post('/', paymentController.createPayment);

module.exports = router;