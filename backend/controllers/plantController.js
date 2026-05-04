const fs = require("fs");
const path = require("path");
const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");

const normalizePlant = (payload = {}) => {
  const stockValue = Number(payload.stock ?? 0);
  const safeStock = Number.isNaN(stockValue) ? 0 : Math.max(0, stockValue);

  const benefits = Array.isArray(payload.benefits)
    ? payload.benefits
    : String(payload.benefits || "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

  return {
    title: String(payload.title || "").trim(),
    name: String(payload.name || "").trim(),
    img: String(payload.img || "").trim(),
    price: Number(payload.price || 0),
    ph: String(payload.ph || "").trim(),
    sunlight: String(payload.sunlight || "").trim(),
    watering: String(payload.watering || "").trim(),
    soil: String(payload.soil || "").trim(),
    maintenance: String(payload.maintenance || "").trim(),
    astrology: String(payload.astrology || "").trim(),
    placement: String(payload.placement || "").trim(),
    benefits,
    stock: safeStock,
    isAvailable: safeStock > 0,
    updatedAt: new Date(),
  };
};

const getPlants = async (req, res, next) => {
  try {
    const db = getDB();
    const { title, search } = req.query;
    const filter = {};

    if (title) {
      filter.title = title;
    }

    if (search) {
      filter.name = { $regex: search, $options: "i" };
    }

    const plants = await db
      .collection("plants")
      .find(filter)
      .sort({ title: 1, name: 1 })
      .toArray();

    res.json({ success: true, data: plants });
  } catch (error) {
    next(error);
  }
};

const getPlantById = async (req, res, next) => {
  try {
    const db = getDB();
    const plant = await db.collection("plants").findOne({
      _id: new ObjectId(req.params.id),
    });

    if (!plant) {
      return res.status(404).json({ success: false, message: "Plant not found" });
    }

    res.json({ success: true, data: plant });
  } catch (error) {
    next(error);
  }
};

const createPlant = async (req, res, next) => {
  try {
    const db = getDB();
    const normalized = normalizePlant(req.body);

    if (!normalized.title || !normalized.name || !normalized.img) {
      return res.status(400).json({
        success: false,
        message: "title, name and img are required",
      });
    }

    const existing = await db.collection("plants").findOne({ name: normalized.name });
    if (existing) {
      return res.status(400).json({ success: false, message: "Plant name already exists" });
    }

    normalized.createdAt = new Date();

    const result = await db.collection("plants").insertOne(normalized);
    res.status(201).json({ success: true, insertedId: result.insertedId, message: "Plant created" });
  } catch (error) {
    next(error);
  }
};

const updatePlant = async (req, res, next) => {
  try {
    const db = getDB();
    const existing = await db.collection("plants").findOne({ _id: new ObjectId(req.params.id) });

    if (!existing) {
      return res.status(404).json({ success: false, message: "Plant not found" });
    }

    const merged = normalizePlant({ ...existing, ...req.body });

    const result = await db.collection("plants").updateOne(
      { _id: existing._id },
      {
        $set: {
          ...merged,
          createdAt: existing.createdAt || new Date(),
        },
      }
    );

    if (!result.matchedCount) {
      return res.status(404).json({ success: false, message: "Plant not found" });
    }

    res.json({ success: true, message: "Plant updated" });
  } catch (error) {
    next(error);
  }
};

const deletePlant = async (req, res, next) => {
  try {
    const db = getDB();
    const result = await db.collection("plants").deleteOne({ _id: new ObjectId(req.params.id) });

    if (!result.deletedCount) {
      return res.status(404).json({ success: false, message: "Plant not found" });
    }

    res.json({ success: true, message: "Plant deleted" });
  } catch (error) {
    next(error);
  }
};

const seedPlants = async (req, res, next) => {
  try {
    const db = getDB();
    const dataPath = path.join(__dirname, "..", "data", "plantsSeed.json");

    if (!fs.existsSync(dataPath)) {
      return res.status(404).json({ success: false, message: "plantsSeed.json not found" });
    }

    const raw = JSON.parse(fs.readFileSync(dataPath, "utf-8"));
    const records = Array.isArray(raw) ? raw : [];

    if (!records.length) {
      return res.status(400).json({ success: false, message: "Seed data is empty" });
    }

    let upserted = 0;
    for (const item of records) {
      const normalized = normalizePlant(item);
      if (!normalized.title || !normalized.name || !normalized.img) {
        continue;
      }

      await db.collection("plants").updateOne(
        { name: normalized.name },
        {
          $set: normalized,
          $setOnInsert: { createdAt: new Date() },
        },
        { upsert: true }
      );
      upserted += 1;
    }

    res.json({ success: true, message: "Plants seeded successfully", count: upserted });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPlants,
  getPlantById,
  createPlant,
  updatePlant,
  deletePlant,
  seedPlants,
};
