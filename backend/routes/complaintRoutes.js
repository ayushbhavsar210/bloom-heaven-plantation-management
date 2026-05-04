const express = require('express');
const router = express.Router();
const complaintController = require('../controllers/complaintController');

/**
 * @swagger
 * tags:
 *   - name: Complaints
 *     description: Support & Complaint APIs
 */

// Get all complaints (for admin) or user's complaints
router.get('/', complaintController.getComplaints);

// Get single complaint by ID
router.get('/:id', complaintController.getComplaintById);

// Submit new complaint
router.post('/', complaintController.addComplaint);

// Update complaint status or add admin reply
router.put('/:id', complaintController.updateComplaint);

// Delete complaint
router.delete('/:id', complaintController.deleteComplaint);

// Get complaint statistics
router.get('/stats/all', complaintController.getComplaintStats);

module.exports = router;
