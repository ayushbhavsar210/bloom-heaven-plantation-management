const { getDB } = require('../config/db');
const { ObjectId } = require('mongodb');

exports.getPayments = async (req, res, next) => {
    try {
        const db = getDB();
        const payments = await db.collection("payments").find().toArray();
        res.json({ success: true, data: payments });
    } catch (error) { next(error); }
};

exports.getPaymentById = async (req, res, next) => {
    try {
        const db = getDB();
        const payment = await db.collection("payments").findOne({ _id: new ObjectId(req.params.id) });
        if (!payment) return res.status(404).json({ success: false, message: "Payment not found" });
        res.json({ success: true, data: payment });
    } catch (error) { next(error); }
};

exports.createPayment = async (req, res, next) => {
    try {
        const db = getDB();
        const result = await db.collection("payments").insertOne(req.body);
        res.status(201).json({ success: true, message: "Payment created", insertedId: result.insertedId });
    } catch (error) { next(error); }
};