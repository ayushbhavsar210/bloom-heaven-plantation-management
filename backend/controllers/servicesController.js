const { getDB } = require("../config/db");
const { ObjectId } = require("mongodb");

const normalizeSteps = (steps, fallbackDescription = "") => {
  if (Array.isArray(steps)) {
    return steps
      .map((step) => String(step || "").trim())
      .filter(Boolean);
  }

  if (typeof steps === "string") {
    return steps
      .split("\n")
      .map((step) => step.trim())
      .filter(Boolean);
  }

  if (fallbackDescription) {
    return [String(fallbackDescription).trim()].filter(Boolean);
  }

  return [];
};

const normalizeServicePayload = (payload = {}, isUpdate = false) => {
  const normalized = {};

  const title = String(payload.title || payload.serviceName || "").trim();
  const hasTitle = Boolean(title);
  if (!isUpdate || hasTitle) {
    normalized.title = title;
  }

  const rawPrice = payload.price;
  const hasPrice = rawPrice !== undefined && rawPrice !== null && String(rawPrice).trim() !== "";
  if (!isUpdate || hasPrice) {
    normalized.price = Number(rawPrice || 0);
  }

  const hasImg = payload.img !== undefined;
  if (!isUpdate || hasImg) {
    normalized.img = String(payload.img || "").trim();
  }

  const hasSteps = payload.steps !== undefined || payload.stepsText !== undefined || payload.description !== undefined;
  if (!isUpdate || hasSteps) {
    normalized.steps = normalizeSteps(
      payload.steps !== undefined ? payload.steps : payload.stepsText,
      payload.description
    );
  }

  const hasIsActive = payload.isActive !== undefined || payload.status !== undefined;
  if (!isUpdate || hasIsActive) {
    if (payload.isActive !== undefined) {
      normalized.isActive = Boolean(payload.isActive);
    } else {
      const status = String(payload.status || "active").toLowerCase();
      normalized.isActive = status !== "inactive";
    }
  }

  const rawDurationDays = payload.durationDays;
  const hasDurationDays = rawDurationDays !== undefined && rawDurationDays !== null && String(rawDurationDays).trim() !== "";
  if (!isUpdate || hasDurationDays) {
    normalized.durationDays = Number(rawDurationDays || 0);
  }

  if (!isUpdate) {
    normalized.createdAt = new Date();
  }
  normalized.updatedAt = new Date();

  return normalized;
};

// GET ALL SERVICES
const getServices = async (req, res, next) => {
  try {
    const db = getDB();
    const services = await db.collection("services").find().sort({ createdAt: -1 }).toArray();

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
    const payload = normalizeServicePayload(req.body);

    if (!payload.title) {
      return res.status(400).json({
        success: false,
        message: "title is required"
      });
    }

    if (Number.isNaN(payload.price) || payload.price <= 0) {
      return res.status(400).json({
        success: false,
        message: "price must be a positive number"
      });
    }

    if (!Array.isArray(payload.steps) || payload.steps.length === 0) {
      return res.status(400).json({
        success: false,
        message: "at least one step is required"
      });
    }

    if (Number.isNaN(payload.durationDays) || payload.durationDays <= 0) {
      return res.status(400).json({
        success: false,
        message: "durationDays must be a positive number"
      });
    }

    const result = await db.collection("services").insertOne(payload);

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
    const payload = normalizeServicePayload(req.body, true);

    if (payload.price !== undefined && (Number.isNaN(payload.price) || payload.price <= 0)) {
      return res.status(400).json({
        success: false,
        message: "price must be a positive number"
      });
    }

    if (payload.steps !== undefined && payload.steps.length === 0) {
      return res.status(400).json({
        success: false,
        message: "at least one step is required"
      });
    }

    if (
      payload.durationDays !== undefined &&
      (Number.isNaN(payload.durationDays) || payload.durationDays <= 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "durationDays must be a positive number"
      });
    }

    const result = await db.collection("services").updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: payload }
    );

    if (!result.matchedCount) {
      return res.status(404).json({
        success: false,
        message: "Service not found"
      });
    }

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

    if (!result.deletedCount) {
      return res.status(404).json({
        success: false,
        message: "Service not found"
      });
    }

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