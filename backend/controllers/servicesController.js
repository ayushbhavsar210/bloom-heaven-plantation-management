const { getDB } = require("../config/db");
const { ObjectId } = require("mongodb");

// GET ALL SERVICES
const getServices = async (req, res, next) => {
  try {
    const db = getDB();
    const services = await db.collection("services").find().toArray();

    res.json({
      success: true,
      data: services
    });
  } catch (error) {
    next(error);
  }
};

// GET SERVICE BY ID
const getServiceById = async (req, res, next) => {
  try {
    const db = getDB();

    const service = await db.collection("services").findOne({
      _id: new ObjectId(req.params.id)
    });

    if (!service) {
      return res.status(404).json({
        success: false,
        message: "Service not found"
      });
    }

    res.json({
      success: true,
      data: service
    });
  } catch (error) {
    next(error);
  }
};

// CREATE SERVICE
const createService = async (req, res, next) => {
  try {
    const db = getDB();

    const result = await db.collection("services").insertOne(req.body);

    res.status(201).json({
      success: true,
      message: "Service created successfully",
      insertedId: result.insertedId
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE SERVICE
const updateService = async (req, res, next) => {
  try {
    const db = getDB();

    const result = await db.collection("services").updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: req.body }
    );

    res.json({
      success: true,
      message: "Service updated successfully"
    });
  } catch (error) {
    next(error);
  }
};

// DELETE SERVICE
const deleteService = async (req, res, next) => {
  try {
    const db = getDB();

    const result = await db.collection("services").deleteOne({
      _id: new ObjectId(req.params.id)
    });

    res.json({
      success: true,
      message: "Service deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getServices,
  getServiceById,
  createService,
  updateService,
  deleteService
};