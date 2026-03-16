const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');

/**
 * @swagger
 * tags:
 *   - name: Notifications
 *     description: Notification APIs
 */

router.get('/', notificationController.getNotifications);
router.post('/', notificationController.sendNotification);
router.put('/:id', notificationController.markAsRead);

module.exports = router;