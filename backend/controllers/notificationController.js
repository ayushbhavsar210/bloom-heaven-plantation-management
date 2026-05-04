const { getDB } = require('../config/db');
const { ObjectId } = require('mongodb');

exports.getNotifications = async (req, res, next) => {
    try {
        const db = getDB();
        const query = {};
        if (req.query.username) {
            query.username = String(req.query.username).trim();
        }

        const notifications = await db
            .collection("notifications")
            .find(query)
            .sort({ createdAt: -1 })
            .toArray();
        res.json({ success: true, data: notifications });
    } catch (error) { next(error); }
};

exports.sendNotification = async (req, res, next) => {
    try {
        const db = getDB();
        // Default 'isRead' false રાખીએ છીએ
        const newNotification = { ...req.body, isRead: false, createdAt: new Date() };
        const result = await db.collection("notifications").insertOne(newNotification);
        res.status(201).json({ success: true, message: "Notification sent", insertedId: result.insertedId });
    } catch (error) { next(error); }
};

exports.markAsRead = async (req, res, next) => {
    try {
        const db = getDB();
        await db.collection("notifications").updateOne(
            { _id: new ObjectId(req.params.id) },
            { $set: { isRead: true } }
        );
        res.json({ success: true, message: "Notification marked as read" });
    } catch (error) { next(error); }
};