const { getDB } = require('../config/db');
const { ObjectId } = require('mongodb');

exports.getBookings = async (req, res, next) => {
    try {
        const db = getDB();
        const bookings = await db.collection("bookings").find().toArray();
        res.json({ success: true, data: bookings });
    } catch (error) { next(error); }
};

exports.getBookingById = async (req, res, next) => {
    try {
        const db = getDB();
        const booking = await db.collection("bookings").findOne({ _id: new ObjectId(req.params.id) });
        if (!booking) return res.status(404).json({ success: false, message: "Booking not found" });
        res.json({ success: true, data: booking });
    } catch (error) { next(error); }
};

exports.createBooking = async (req, res, next) => {
    try {
        const db = getDB();
        const result = await db.collection("bookings").insertOne(req.body);
        res.status(201).json({ success: true, message: "Booking created", insertedId: result.insertedId });
    } catch (error) { next(error); }
};

exports.updateBooking = async (req, res, next) => {
    try {
        const db = getDB();
        const result = await db.collection("bookings").updateOne({ _id: new ObjectId(req.params.id) }, { $set: req.body });
        res.json({ success: true, message: "Booking updated" });
    } catch (error) { next(error); }
};

exports.deleteBooking = async (req, res, next) => {
    try {
        const db = getDB();
        const result = await db.collection("bookings").deleteOne({ _id: new ObjectId(req.params.id) });
        res.json({ success: true, message: "Booking deleted" });
    } catch (error) { next(error); }
};