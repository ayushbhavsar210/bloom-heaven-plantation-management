const { getDB } = require('../config/db');
const { ObjectId } = require('mongodb');

// Get all complaints
exports.getComplaints = async (req, res, next) => {
    try {
        const db = getDB();
        const { username } = req.query;

        let filter = {};
        if (username) {
            filter.username = username;
        }

        const complaints = await db.collection("complaints").find(filter).sort({ createdAt: -1 }).toArray();
        res.json({ success: true, data: complaints });
    } catch (error) { 
        next(error); 
    }
};

// Get complaint by ID
exports.getComplaintById = async (req, res, next) => {
    try {
        const db = getDB();
        const complaint = await db.collection("complaints").findOne({ _id: new ObjectId(req.params.id) });
        
        if (!complaint) {
            return res.status(404).json({ success: false, message: "Complaint not found" });
        }

        res.json({ success: true, data: complaint });
    } catch (error) { 
        next(error); 
    }
};

// Add new complaint
exports.addComplaint = async (req, res, next) => {
    try {
        const db = getDB();
        const { username, message, subject, category } = req.body;

        if (!username || !message) {
            return res.status(400).json({ success: false, message: "Username and message are required" });
        }

        const newComplaint = {
            username,
            subject: subject || "Support Request",
            category: category || "General",
            message,
            status: "Open",
            createdAt: new Date(),
            updatedAt: new Date(),
            adminReply: null,
        };

        const result = await db.collection("complaints").insertOne(newComplaint);
        
        res.status(201).json({ 
            success: true, 
            message: "Complaint submitted successfully",
            data: { ...newComplaint, _id: result.insertedId }
        });
    } catch (error) { 
        next(error); 
    }
};

// Update complaint status or add admin reply
exports.updateComplaint = async (req, res, next) => {
    try {
        const db = getDB();
        const { status, adminReply } = req.body;

        const updateData = { updatedAt: new Date() };
        if (status) updateData.status = status;
        if (adminReply) updateData.adminReply = adminReply;

        await db.collection("complaints").updateOne(
            { _id: new ObjectId(req.params.id) },
            { $set: updateData }
        );

        res.json({ success: true, message: "Complaint updated successfully" });
    } catch (error) { 
        next(error); 
    }
};

// Delete complaint
exports.deleteComplaint = async (req, res, next) => {
    try {
        const db = getDB();
        await db.collection("complaints").deleteOne({ _id: new ObjectId(req.params.id) });
        res.json({ success: true, message: "Complaint deleted successfully" });
    } catch (error) { 
        next(error); 
    }
};

// Get complaint statistics
exports.getComplaintStats = async (req, res, next) => {
    try {
        const db = getDB();
        
        const total = await db.collection("complaints").countDocuments();
        const open = await db.collection("complaints").countDocuments({ status: "Open" });
        const resolved = await db.collection("complaints").countDocuments({ status: "Resolved" });
        const closed = await db.collection("complaints").countDocuments({ status: "Closed" });

        res.json({ 
            success: true, 
            data: { total, open, resolved, closed }
        });
    } catch (error) { 
        next(error); 
    }
};
