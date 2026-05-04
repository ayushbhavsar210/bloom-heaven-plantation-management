const { getDB } = require("../config/db");
const { ObjectId } = require("mongodb");
const { sendExpiryReminderEmail } = require("../utils/emailService");

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const REMINDER_DAYS = [5, 3, 1];

const parseDurationDays = (value) => {
  const raw = String(value || "").trim().toLowerCase();
  if (!raw) return 30;
  if (raw === "month" || raw === "1 month") return 30;

  const num = Number(raw);
  if (!Number.isNaN(num) && num > 0) return Math.floor(num);

  const dayMatch = raw.match(/(\d+)\s*day/);
  if (dayMatch) return Number(dayMatch[1] || 30);

  const monthMatch = raw.match(/(\d+)\s*month/);
  if (monthMatch) return Number(monthMatch[1] || 1) * 30;

  const weekMatch = raw.match(/(\d+)\s*week/);
  if (weekMatch) return Number(weekMatch[1] || 1) * 7;

  return 30;
};

const formatSubscription = (doc = {}) => {
  const now = new Date();
  const endDate = doc.endDate ? new Date(doc.endDate) : null;
  const remainingDays = endDate ? Math.ceil((endDate.getTime() - now.getTime()) / DAY_IN_MS) : null;

  return {
    ...doc,
    remainingDays,
    isExpired: remainingDays !== null ? remainingDays < 0 : false,
    isExpiringSoon: remainingDays !== null ? remainingDays >= 0 && remainingDays <= 3 : false,
  };
};

const maybeSendPackageExpiryReminder = async (db, doc = {}) => {
  const endDate = doc.endDate ? new Date(doc.endDate) : null;
  if (!endDate) return;

  const remainingDays = Math.ceil((endDate.getTime() - Date.now()) / DAY_IN_MS);
  if (!REMINDER_DAYS.includes(remainingDays)) return;

  const reminderExists = await db.collection("notifications").findOne({
    username: doc.username,
    orderId: doc.subscriptionId,
    type: "package-expiry",
    reminderStage: remainingDays,
  });

  if (reminderExists) return;

  await db.collection("notifications").insertOne({
    username: doc.username,
    orderId: doc.subscriptionId,
    type: "package-expiry",
    reminderStage: remainingDays,
    title: `Package expiring in ${remainingDays} day(s)`,
    message: `Your package ${doc.title || doc.packageName || doc.subscriptionId} will expire in ${remainingDays} day(s).`,
    isRead: false,
    createdAt: new Date(),
  });

  let recipientEmail = "";
  if (doc.username) {
    const user = await db.collection("users").findOne(
      { username: String(doc.username).trim() },
      { projection: { email: 1, name: 1 } }
    );
    recipientEmail = String(user?.email || "").trim();
  }

  if (recipientEmail) {
    await sendExpiryReminderEmail({
      email: recipientEmail,
      name: doc.customerName || doc.username,
      planName: doc.title || doc.packageName || "Package",
      remainingDays,
      expiryDate: doc.endDate,
      renewLink: "http://localhost:3000/user/packages",
      planType: "Package",
    });
  }
};

exports.buyPackageSubscription = async (req, res, next) => {
  try {
    const db = getDB();
    const {
      username,
      customerName,
      packageId,
      packageName,
      price,
      duration,
      durationDays,
    } = req.body || {};

    if (!username || !packageName || !price) {
      return res.status(400).json({
        success: false,
        message: "username, packageName and price are required",
      });
    }

    // Check for existing active subscription for the same package (case-insensitive + packageId safe)
    const trimmedUsername = String(username).trim();
    const trimmedPackageName = String(packageName || "").trim();
    const trimmedPackageId = String(packageId || "").trim();

    const orConditions = [];

    if (trimmedPackageId) {
      orConditions.push({ packageId: trimmedPackageId });
    }

    if (trimmedPackageName) {
      const packageNameRegex = new RegExp(`^${trimmedPackageName.replace(/[.*+?^${}()|[\\]\\]/g, "\\$&")}$`, "i");
      orConditions.push({ packageName: packageNameRegex });
    }

    if (orConditions.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Unable to check package details. packageId or packageName is required.",
      });
    }

    const existingActive = await db.collection("subscriptions").findOne({
      username: trimmedUsername,
      status: "Active",
      endDate: { $gt: new Date() },  // not expired
      $or: orConditions,
    });

    if (existingActive) {
      return res.status(400).json({
        success: false,
        message: "You already have an active subscription for this package. You can buy again only after it expires.",
      });
    }

    const planDays = Number(durationDays || parseDurationDays(duration));
    const startDate = new Date();
    const endDate = new Date(startDate.getTime() + planDays * DAY_IN_MS);

    const payload = {
      subscriptionId: `SUB${Date.now()}`,
      username: String(username).trim(),
      customerName: String(customerName || username).trim(),
      itemType: "Package",
      packageId: String(packageId || "").trim(),
      packageName: String(packageName).trim(),
      title: String(packageName).trim(),
      amount: Number(price || 0),
      duration: String(duration || `${planDays} days`).trim(),
      durationDays: planDays,
      status: "Active",
      startDate,
      endDate,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("subscriptions").insertOne(payload);

    res.status(201).json({
      success: true,
      message: "Package activated successfully",
      insertedId: result.insertedId,
      data: formatSubscription(payload),
    });
  } catch (error) {
    next(error);
  }
};

exports.checkActivePackage = async (req, res, next) => {
  try {
    const db = getDB();
    const username = String(req.query.username || "").trim();
    const packageName = String(req.query.packageName || "").trim();
    const packageId = String(req.query.packageId || "").trim();

    if (!username || (!packageName && !packageId)) {
      return res.status(400).json({
        success: false,
        message: "username and (packageName or packageId) are required",
      });
    }

    const orConditions = [];

    if (packageId) {
      orConditions.push({ packageId });
    }

    if (packageName) {
      const packageNameRegex = new RegExp(`^${packageName.replace(/[.*+?^${}()|[\\]\\]/g, "\\$&")}$`, "i");
      orConditions.push({ packageName: packageNameRegex });
    }

    if (orConditions.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Unable to check package details. packageId or packageName is required.",
      });
    }

    const existing = await db.collection("subscriptions").findOne({
      username,
      status: "Active",
      endDate: { $gt: new Date() },
      $or: orConditions,
    });

    if (existing) {
      return res.status(200).json({
        success: false,
        hasActive: true,
        message: "You already have an active subscription for this package.",
      });
    }

    res.json({
      success: true,
      hasActive: false,
      message: "No active subscription found, you can purchase this package.",
    });
  } catch (error) {
    next(error);
  }
};

exports.getSubscriptions = async (req, res, next) => {
  try {
    const db = getDB();
    const query = {};

    if (req.query.username) {
      query.username = String(req.query.username).trim();
    }

    const docs = await db
      .collection("subscriptions")
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    for (const doc of docs) {
      await maybeSendPackageExpiryReminder(db, doc);
    }

    res.json({
      success: true,
      data: docs.map(formatSubscription),
    });
  } catch (error) {
    next(error);
  }
};

exports.upgradePackageSubscription = async (req, res, next) => {
  try {
    const db = getDB();
    const {
      username,
      currentSubscriptionId,
      newPackageId,
      newPackageName,
      newPrice,
      newDuration,
      newDurationDays,
    } = req.body || {};

    if (!username || !currentSubscriptionId || !newPackageName || !newPrice) {
      return res.status(400).json({
        success: false,
        message: "username, currentSubscriptionId, newPackageName and newPrice are required",
      });
    }

    // Get current subscription
    const currentSub = await db.collection("subscriptions").findOne({
      subscriptionId: currentSubscriptionId,
      username,
      status: "Active",
    });

    if (!currentSub) {
      return res.status(404).json({
        success: false,
        message: "Current subscription not found or not active",
      });
    }

    // Check if current is expired
    const now = new Date();
    const currentEndDate = new Date(currentSub.endDate);
    if (currentEndDate <= now) {
      return res.status(400).json({
        success: false,
        message: "Cannot upgrade an expired subscription. Renew instead.",
      });
    }

    // Define tiers
    const getTier = (name) => {
      const lower = name.toLowerCase();
      if (lower.includes('silver')) return 1;
      if (lower.includes('gold')) return 2;
      if (lower.includes('platinum')) return 3;
      return 0;
    };

    const currentTier = getTier(currentSub.packageName);
    const newTier = getTier(newPackageName);

    if (newTier <= currentTier) {
      return res.status(400).json({
        success: false,
        message: "Downgrade not allowed. Only upgrades to higher tiers are permitted.",
      });
    }

    // Create new subscription
    const planDays = Number(newDurationDays || parseDurationDays(newDuration));
    const startDate = new Date();
    const endDate = new Date(startDate.getTime() + planDays * DAY_IN_MS);

    const newSub = {
      subscriptionId: `SUB${Date.now()}`,
      username: String(username).trim(),
      customerName: String(currentSub.customerName || username).trim(),
      itemType: "Package",
      packageId: String(newPackageId || "").trim(),
      packageName: String(newPackageName).trim(),
      title: String(newPackageName).trim(),
      amount: Number(newPrice || 0),
      duration: String(newDuration || `${planDays} days`).trim(),
      durationDays: planDays,
      status: "Active",
      startDate,
      endDate,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("subscriptions").insertOne(newSub);

    // Mark old as upgraded
    await db.collection("subscriptions").updateOne(
      { subscriptionId: currentSubscriptionId },
      { $set: { status: "Upgraded", updatedAt: new Date() } }
    );

    res.status(201).json({
      success: true,
      message: "Package upgraded successfully",
      insertedId: result.insertedId,
      data: formatSubscription(newSub),
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteSubscription = async (req, res, next) => {
  try {
    const db = getDB();
    const id = String(req.params.id || "").trim();

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Subscription id is required",
      });
    }

    const filter = ObjectId.isValid(id)
      ? { $or: [{ _id: new ObjectId(id) }, { subscriptionId: id }] }
      : { subscriptionId: id };

    const result = await db.collection("subscriptions").deleteOne(filter);

    if (!result.deletedCount) {
      return res.status(404).json({
        success: false,
        message: "Subscription not found",
      });
    }

    res.json({
      success: true,
      message: "Subscription deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
