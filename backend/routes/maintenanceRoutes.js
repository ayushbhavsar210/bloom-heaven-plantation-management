const express = require('express');
const router = express.Router();
const maintenanceController = require('../controllers/maintenanceController');

/**
 * @swagger
 * tags:
 *   - name: Maintenance
 *     description: Maintenance APIs
 */

router.get('/', maintenanceController.getMaintenance);
router.post('/', maintenanceController.addMaintenance);
router.put('/:id', maintenanceController.updateMaintenance);
router.delete('/:id', maintenanceController.deleteMaintenance);

module.exports = router;