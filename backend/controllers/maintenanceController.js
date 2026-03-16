const { getDB } = require('../config/db');
const { ObjectId } = require('mongodb');

exports.getMaintenance = async (req, res, next) => {
    try {
        const db = getDB();
        const records = await db.collection("maintenance").find().toArray();
        res.json({ success: true, data: records });
    } catch (error) { next(error); }
};

exports.addMaintenance = async (req, res, next) => {
    try {
        const db = getDB();
        const result = await db.collection("maintenance").insertOne(req.body);
        res.status(201).json({ success: true, message: "Maintenance added", insertedId: result.insertedId });
    } catch (error) { next(error); }
};

exports.updateMaintenance = async (req, res, next) => {
    try {
        const db = getDB();
        await db.collection("maintenance").updateOne(
            { _id: new ObjectId(req.params.id) },
            { $set: req.body }
        );
        res.json({ success: true, message: "Maintenance updated" });
    } catch (error) { next(error); }
};

exports.deleteMaintenance = async (req, res, next) => {
    try {
        const db = getDB();
        await db.collection("maintenance").deleteOne({ _id: new ObjectId(req.params.id) });
        res.json({ success: true, message: "Maintenance deleted" });
    } catch (error) { next(error); }
};