const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");

const DEFAULT_PACKAGES = [
  {
    name: "Silver",
    price: 1999,
    duration: "month",
    features: [
      "Monthly Maintenance",
      "Lawn Cleaning",
      "Plant Watering",
      "Basic Pruning",
    ],
    description: "Basic maintenance for up to 10 plants.",
    buttonLabel: "Choose Silver",
    isActive: true,
  },
  {
    name: "Gold Package",
    price: 3999,
    duration: "15 days",
    features: [
      "Advanced pruning",
      "Fertilization",
      "Pest control",
      "Phone & Email support",
    ],
    description: "Advanced care for up to 25 plants.",
    buttonLabel: "Choose Gold",
    isActive: true,
  },
  {
    name: "Platinum Package",
    price: 6999,
    duration: "month",
    features: [
      "Landscape design",
      "Soil testing",
      "Seasonal plantation",
      "Priority support",
      "Dedicated gardener",
    ],
    description: "Premium care for up to 50 plants & landscaping.",
    buttonLabel: "Choose Platinum",
    isActive: true,
  },
];

const normalizePackagePayload = (payload = {}) => {
  const price = Number(payload.price || 0);
  const features = Array.isArray(payload.features)
    ? payload.features
    : String(payload.features || "")
        .split(/\r?\n|,/) 
        .map((item) => item.trim())
        .filter(Boolean);

  return {
    name: String(payload.name || "").trim(),
    price,
    duration: String(payload.duration || "month").trim(),
    features,
    description: String(payload.description || "").trim(),
    buttonLabel: String(payload.buttonLabel || "Choose Package").trim(),
    isActive: payload.isActive !== false,
    updatedAt: new Date(),
  };
};

const getPackages = async (req, res, next) => {
  try {
    const db = getDB();
    const activeOnly = String(req.query.activeOnly || "").toLowerCase() === "true";
    const query = activeOnly ? { isActive: true } : {};

    const data = await db
      .collection("packages")
      .find(query)
      .sort({ price: 1 })
      .toArray();

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

const createPackage = async (req, res, next) => {
  try {
    const db = getDB();
    const doc = normalizePackagePayload(req.body);

    if (!doc.name || !doc.price || !doc.description || !doc.buttonLabel) {
      return res.status(400).json({
        success: false,
        message: "name, price, description and buttonLabel are required",
      });
    }

    doc.createdAt = new Date();

    const result = await db.collection("packages").insertOne(doc);
    res.status(201).json({
      success: true,
      message: "Package created successfully",
      insertedId: result.insertedId,
    });
  } catch (error) {
    next(error);
  }
};

const updatePackage = async (req, res, next) => {
  try {
    const db = getDB();
    const id = req.params.id;
    const doc = normalizePackagePayload(req.body);

    if (!doc.name || !doc.price || !doc.description || !doc.buttonLabel) {
      return res.status(400).json({
        success: false,
        message: "name, price, description and buttonLabel are required",
      });
    }

    const result = await db.collection("packages").updateOne(
      { _id: new ObjectId(id) },
      { $set: doc }
    );

    if (!result.matchedCount) {
      return res.status(404).json({ success: false, message: "Package not found" });
    }

    res.json({ success: true, message: "Package updated successfully" });
  } catch (error) {
    next(error);
  }
};

const deletePackage = async (req, res, next) => {
  try {
    const db = getDB();
    const result = await db.collection("packages").deleteOne({
      _id: new ObjectId(req.params.id),
    });

    if (!result.deletedCount) {
      return res.status(404).json({ success: false, message: "Package not found" });
    }

    res.json({ success: true, message: "Package deleted successfully" });
  } catch (error) {
    next(error);
  }
};

const seedDefaultPackages = async (req, res, next) => {
  try {
    const db = getDB();
    let count = 0;

    for (const pkg of DEFAULT_PACKAGES) {
      const now = new Date();
      await db.collection("packages").updateOne(
        { name: pkg.name },
        {
          $set: {
            ...pkg,
            updatedAt: now,
          },
          $setOnInsert: {
            createdAt: now,
          },
        },
        { upsert: true }
      );
      count += 1;
    }

    res.json({
      success: true,
      message: "Default packages seeded successfully",
      count,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPackages,
  createPackage,
  updatePackage,
  deletePackage,
  seedDefaultPackages,
};
