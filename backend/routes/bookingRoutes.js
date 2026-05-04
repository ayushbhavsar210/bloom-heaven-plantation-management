const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');

/**
 * @swagger
 * tags:
 *   - name: Bookings
 *     description: Booking APIs
 */

/**
 * @swagger
 * /bookings:
 *   get:
 *     summary: Get all bookings
 *     tags: [Bookings]
 */
router.get('/', bookingController.getBookings);
router.get('/diagnostics/status', bookingController.getDiagnostics);
router.get('/staff/:staffUsername', bookingController.getStaffAssignedBookings);
router.get('/user/:username', bookingController.getUserBookings);
router.get('/:id', bookingController.getBookingById);
router.post('/', bookingController.createBooking);
router.put('/:id', bookingController.updateBooking);
router.delete('/:id', bookingController.deleteBooking);

module.exports = router;