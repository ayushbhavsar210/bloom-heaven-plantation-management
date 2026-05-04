const { MongoClient } = require("mongodb");

const normalizeMongoUri = (uri = "") =>
  String(uri).replace("mongodb://localhost", "mongodb://127.0.0.1");

const DB_NAME = process.env.DB_NAME || "landscapingandgardenDB";
const LOCAL_URI = normalizeMongoUri(process.env.DB_URL || "mongodb://127.0.0.1:27017");
const PRIMARY_URI =
  normalizeMongoUri(process.env.MONGODB_URI) ||
  normalizeMongoUri(process.env.MONGODB_ATLAS_URI) ||
  LOCAL_URI;
const FALLBACK_URI = normalizeMongoUri(process.env.MONGODB_FALLBACK_URI) || LOCAL_URI;

let db;
let client;

const buildClient = (uri) =>
  new MongoClient(uri, {
    serverSelectionTimeoutMS: 10000,
  });

const connectWithUri = async (uri) => {
  const nextClient = buildClient(uri);
  await nextClient.connect();
  client = nextClient;
  db = client.db(DB_NAME);
};

const maskMongoUri = (uri = "") =>
  String(uri).replace(/\/\/([^:]+):([^@]+)@/, "//$1:***@");

const connectDB = async () => {
  try {
    console.log("Mongo primary URI:", maskMongoUri(PRIMARY_URI));
    console.log("Mongo DB name:", DB_NAME);
    await connectWithUri(PRIMARY_URI);
    console.log("MongoDB Connected (primary)");
  } catch (error) {
    const canTryFallback =
      Boolean(FALLBACK_URI) &&
      PRIMARY_URI !== FALLBACK_URI;

    if (!canTryFallback) {
      throw error;
    }

    console.warn("Primary MongoDB connection failed. Trying fallback URI...");
    await connectWithUri(FALLBACK_URI);
    console.log("MongoDB Connected (fallback)");
  }
};

const getDB = () => db;

module.exports = { connectDB, getDB };