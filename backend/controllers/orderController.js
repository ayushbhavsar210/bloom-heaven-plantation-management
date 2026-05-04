const { getDB } = require("../config/db");
const { ObjectId } = require("mongodb");
const {
  sendExpiryReminderEmail,
  sendServiceLifecycleEmail,
  sendServiceCompletionFollowupEmail,
  sendOrderStatusEmail,
} = require("../utils/emailService");

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const REMINDER_DAYS = [5, 3, 1];

const parseDurationToDays = (value) => {
  if (value === undefined || value === null) return 0;

  const raw = String(value).trim().toLowerCase();
  if (!raw) return 0;

  if (raw === "month" || raw === "1 month") return 30;
  if (raw === "week" || raw === "1 week") return 7;

  const num = Number(raw);
  if (!Number.isNaN(num) && num > 0) {
    return Math.floor(num);
  }

  const daysMatch = raw.match(/(\d+)\s*day/);
  if (daysMatch) {
    return Number(daysMatch[1] || 0);
  }

  const monthMatch = raw.match(/(\d+)\s*month/);
  if (monthMatch) {
    return Number(monthMatch[1] || 0) * 30;
  }

  const weekMatch = raw.match(/(\d+)\s*week/);
  if (weekMatch) {
    return Number(weekMatch[1] || 0) * 7;
  }

  return 0;
};

const getServiceItems = (order = {}) => {
  const items = Array.isArray(order.items) ? order.items : [];
  return items.filter(
    (item) => {
      const itemType = String(item.itemType || "").trim().toLowerCase();
      return itemType === "service" || itemType === "package";
    }
  );
};

const getPlantItems = (order = {}) => {
  const items = Array.isArray(order.items) ? order.items : [];
  return items.filter((item) => {
    const itemType = String(item.itemType || "plant").trim().toLowerCase();
    return itemType === "plant";
  });
};

const getOrderTypeLabel = (order = {}) => {
  const serviceItems = getServiceItems(order);
  if (serviceItems.length) return "Service";
  return "Plant";
};

const getServiceScheduleMeta = (order = {}) => {
  const serviceItems = getServiceItems(order);
  if (!serviceItems.length) {
    return {
      hasServiceItems: false,
      earliestStartDate: null,
      latestDeadlineDate: null,
      serviceNames: [],
    };
  }

  const starts = [];
  const deadlines = [];
  const serviceNames = [];

  serviceItems.forEach((item) => {
    if (item.title) serviceNames.push(String(item.title));

    const startRaw = String(item.startDate || "").trim();
    if (!startRaw) return;

    const start = new Date(startRaw);
    if (Number.isNaN(start.getTime())) return;

    starts.push(start);

    const duration = Math.max(0, Number(item.durationDays || 0));
    const deadline = new Date(start.getTime() + duration * DAY_IN_MS);
    deadlines.push(deadline);
  });

  const earliestStartDate = starts.length
    ? new Date(Math.min(...starts.map((d) => d.getTime())))
    : null;
  const latestDeadlineDate = deadlines.length
    ? new Date(Math.max(...deadlines.map((d) => d.getTime())))
    : null;

  return {
    hasServiceItems: true,
    earliestStartDate,
    latestDeadlineDate,
    serviceNames,
  };
};

const getDateOnlyUtcTs = (value) => {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
};

const escapeRegExp = (value = "") => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const parseObjectIdSafe = (value = "") => {
  try {
    const normalized = String(value || "").trim();
    if (!normalized) return null;
    return new ObjectId(normalized);
  } catch {
    return null;
  }
};

const rollbackReservedPlantStock = async (db, reserved = []) => {
  for (const item of reserved) {
    await db.collection("plants").updateOne(
      { _id: item._id },
      { $inc: { stock: Number(item.quantity || 0) }, $set: { updatedAt: new Date() } }
    );

    const latest = await db.collection("plants").findOne(
      { _id: item._id },
      { projection: { stock: 1 } }
    );

    await db.collection("plants").updateOne(
      { _id: item._id },
      { $set: { isAvailable: Number(latest?.stock || 0) > 0, updatedAt: new Date() } }
    );
  }
};

const reservePlantStock = async (db, order = {}) => {
  const items = Array.isArray(order.items) ? order.items : [];
  const plantItems = items.filter(
    (item) => String(item.itemType || "plant").trim().toLowerCase() === "plant"
  );

  if (!plantItems.length) {
    return { success: true, reserved: [] };
  }

  const requiredByPlant = new Map();

  for (const item of plantItems) {
    const qty = Math.max(1, Number(item.quantity || 1));
    const plantId = parseObjectIdSafe(item.plantId || item.id || "");
    const title = String(item.title || "").trim();

    let plant = null;
    if (plantId) {
      plant = await db.collection("plants").findOne(
        { _id: plantId },
        { projection: { _id: 1, name: 1, stock: 1 } }
      );
    }

    if (!plant && title) {
      plant = await db.collection("plants").findOne(
        { name: { $regex: `^${escapeRegExp(title)}$`, $options: "i" } },
        { projection: { _id: 1, name: 1, stock: 1 } }
      );
    }

    if (!plant) {
      return {
        success: false,
        message: `Plant not found for item: ${title || "Unknown"}`,
        reserved: [],
      };
    }

    const key = String(plant._id);
    const existing = requiredByPlant.get(key);
    if (existing) {
      existing.quantity += qty;
    } else {
      requiredByPlant.set(key, {
        _id: plant._id,
        name: plant.name || title || "Plant",
        quantity: qty,
      });
    }
  }

  const reserved = [];

  for (const req of requiredByPlant.values()) {
    const result = await db.collection("plants").updateOne(
      {
        _id: req._id,
        stock: { $gte: req.quantity },
      },
      {
        $inc: { stock: -req.quantity },
        $set: { updatedAt: new Date() },
      }
    );

    if (!result.modifiedCount) {
      await rollbackReservedPlantStock(db, reserved);
      return {
        success: false,
        message: `Insufficient stock for plant: ${req.name}`,
        reserved: [],
      };
    }

    reserved.push(req);
  }

  for (const req of reserved) {
    const latest = await db.collection("plants").findOne(
      { _id: req._id },
      { projection: { stock: 1 } }
    );

    await db.collection("plants").updateOne(
      { _id: req._id },
      { $set: { isAvailable: Number(latest?.stock || 0) > 0, updatedAt: new Date() } }
    );
  }

  return { success: true, reserved };
};

const getAssignedStaffMeta = async (db, order = {}) => {
  const fallback = {
    name: String(order.assignedStaff || "").trim(),
    email: String(order.assignedStaffEmail || "").trim(),
    phoneNumber: "",
    staffRole: "",
    role: "staff",
  };

  const byId = String(order.assignedStaffId || "").trim();
  if (byId) {
    try {
      const staff = await db.collection("staff").findOne({ _id: new ObjectId(byId) });
      if (staff) {
        return {
          name: String(staff.name || fallback.name || "").trim(),
          email: String(staff.email || fallback.email || "").trim(),
          phoneNumber: String(staff.phoneNumber || "").trim(),
          staffRole: String(staff.staffRole || "").trim(),
          role: String(staff.role || "staff").trim(),
        };
      }
    } catch (_) {
      // ignore invalid object id
    }
  }

  return fallback;
};

const getCustomerEmail = async (db, order = {}) => {
  const direct = String(order.email || "").trim();
  if (direct) return direct;

  const username = String(order.username || "").trim();
  if (!username) return "";

  const user = await db.collection("users").findOne(
    { username },
    { projection: { email: 1 } }
  );
  return String(user?.email || "").trim();
};

const buildSubscriptionMeta = (order = {}, fallbackStartDate) => {
  const items = Array.isArray(order.items) ? order.items : [];

  const totalDurationDays = items.reduce((sum, item) => {
    const perUnitDays = parseDurationToDays(item.durationDays || item.duration || 0);
    const qty = Math.max(1, Number(item.quantity || 1));
    return sum + perUnitDays * qty;
  }, 0);

  if (!totalDurationDays) {
    return {
      subscriptionDurationDays: 0,
      subscriptionStartDate: null,
      subscriptionEndDate: null,
    };
  }

  const startDate =
    fallbackStartDate ||
    (order.subscriptionStartDate ? new Date(order.subscriptionStartDate) : null) ||
    new Date();

  const endDate = new Date(startDate.getTime() + totalDurationDays * DAY_IN_MS);

  return {
    subscriptionDurationDays: totalDurationDays,
    subscriptionStartDate: startDate,
    subscriptionEndDate: endDate,
  };
};

const getSubscriptionCountdown = (order = {}) => {
  const hasDuration = Number(order.subscriptionDurationDays || 0) > 0;
  if (!hasDuration || !order.subscriptionEndDate) {
    return {
      remainingDays: null,
      isExpired: false,
      isExpiringSoon: false,
    };
  }

  const now = new Date();
  const endDate = new Date(order.subscriptionEndDate);
  const remainingMs = endDate.getTime() - now.getTime();
  const remainingDays = Math.ceil(remainingMs / DAY_IN_MS);
  const isExpired = remainingDays < 0;
  const isExpiringSoon = remainingDays >= 0 && remainingDays <= 3;

  return {
    remainingDays,
    isExpired,
    isExpiringSoon,
  };
};

const maybeSendExpiryNotification = async (db, order = {}) => {
  const countdown = getSubscriptionCountdown(order);
  const reminderStage = Number(countdown.remainingDays);
  if (!REMINDER_DAYS.includes(reminderStage)) {
    return;
  }

  const title = `Plan expiring in ${reminderStage} day(s)`;
  const message = `Your order ${order.orderId} will expire in ${reminderStage} day(s). Renew to continue service.`;

  const existing = await db.collection("notifications").findOne({
    username: order.username,
    orderId: order.orderId,
    type: "subscription-expiry",
    reminderStage,
  });

  if (existing) {
    return;
  }

  await db.collection("notifications").insertOne({
    username: order.username,
    orderId: order.orderId,
    type: "subscription-expiry",
    reminderStage,
    title,
    message,
    isRead: false,
    createdAt: new Date(),
  });

  let recipientEmail = String(order.email || "").trim();
  if (!recipientEmail && order.username) {
    const user = await db.collection("users").findOne(
      { username: String(order.username).trim() },
      { projection: { email: 1, name: 1 } }
    );
    recipientEmail = String(user?.email || "").trim();
  }

  if (recipientEmail) {
    const items = Array.isArray(order.items) ? order.items : [];
    const hasPackage = items.some((item) => String(item.itemType || "").toLowerCase() === "package");
    const hasService = items.some((item) => String(item.itemType || "").toLowerCase() === "service");
    const renewLink = hasPackage && !hasService
      ? "http://localhost:3000/user/packages"
      : "http://localhost:3000/user/services";

    const planName = items.map((i) => i.title).filter(Boolean).join(", ") || order.orderId;

    await sendExpiryReminderEmail({
      email: recipientEmail,
      name: order.customerName || order.username,
      planName,
      remainingDays: reminderStage,
      expiryDate: order.subscriptionEndDate,
      renewLink,
      planType: hasPackage && !hasService ? "Package" : "Service",
    });
  }
};

const sumItems = (items = []) =>
  items.reduce(
    (total, item) => total + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

const normalizeOrderPayload = (payload = {}) => {
  const items = Array.isArray(payload.items)
    ? payload.items.map((item) => ({
        title: String(item.title || item.name || "").trim(),
        plantId: String(item.plantId || item.id || "").trim(),
        price: Number(item.price || 0),
        quantity: Number(item.quantity || 1),
        itemType: String(item.itemType || "Plant").trim(),
        durationDays: Number(item.durationDays || parseDurationToDays(item.duration || 0) || 0),
        duration: String(item.duration || "").trim(),
        startDate: String(item.startDate || "").trim(),
      }))
    : [];

  const itemsCount = items.reduce(
    (count, item) => count + Number(item.quantity || 0),
    0
  );

  const calculatedTotal = sumItems(items);

  return {
    orderId: String(payload.orderId || `ORD${Date.now()}`),
    username: String(payload.username || "").trim(),
    customerName: String(payload.customerName || payload.username || "").trim(),
    email: String(payload.email || "").trim(),
    address: String(payload.address || "").trim(),
    paymentMethod: String(payload.paymentMethod || "Cash").trim(),
    upiId: String(payload.upiId || "").trim(),
    items,
    itemsCount: Number(payload.itemsCount || itemsCount || 1),
    amount: Number(payload.amount || calculatedTotal || 0),
    status: String(payload.status || "Pending").trim(),
    paymentStatus: String(payload.paymentStatus || "Unpaid").trim(),
    date: String(payload.date || new Date().toLocaleDateString("en-IN")).trim(),
    notes: String(payload.notes || "").trim(),
    updatedAt: new Date(),
  };
};

exports.getOrders = async (req, res, next) => {
  try {
    const db = getDB();
    const query = {};

    if (req.query.username) {
      query.username = String(req.query.username).trim();
    }
    if (req.query.status) {
      query.status = String(req.query.status).trim();
    }
    if (req.query.assignedStaffId) {
      query.assignedStaffId = String(req.query.assignedStaffId).trim();
    }
    if (req.query.assignedStaff) {
      const assignedStaff = String(req.query.assignedStaff).trim();
      query.assignedStaff = { $regex: `^${assignedStaff}$`, $options: "i" };
    }
    if (req.query.assignedStaffUsername) {
      const assignedStaffUsername = String(req.query.assignedStaffUsername).trim();
      query.assignedStaffUsername = { $regex: `^${assignedStaffUsername}$`, $options: "i" };
    }
    if (req.query.assignedStaffEmail) {
      const assignedStaffEmail = String(req.query.assignedStaffEmail).trim();
      query.assignedStaffEmail = { $regex: `^${assignedStaffEmail}$`, $options: "i" };
    }

    const rawOrders = await db
      .collection("orders")
      .find(query)
      .sort({ createdAt: -1 })
      .toArray();

    const orders = [];
    for (const order of rawOrders) {
      const countdown = getSubscriptionCountdown(order);
      if (order.status === "Completed" && order.username) {
        await maybeSendExpiryNotification(db, order);
      }

      orders.push({
        ...order,
        remainingDays: countdown.remainingDays,
        isExpiringSoon: countdown.isExpiringSoon,
        isExpired: countdown.isExpired,
      });
    }

    res.json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
};

exports.getOrderById = async (req, res, next) => {
  try {
    const db = getDB();
    const order = await db.collection("orders").findOne({
      _id: new ObjectId(req.params.id),
    });

    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    const countdown = getSubscriptionCountdown(order);
    if (order.status === "Completed" && order.username) {
      await maybeSendExpiryNotification(db, order);
    }

    res.json({
      success: true,
      data: {
        ...order,
        remainingDays: countdown.remainingDays,
        isExpiringSoon: countdown.isExpiringSoon,
        isExpired: countdown.isExpired,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.createOrder = async (req, res, next) => {
  let reservedPlantStock = [];
  try {
    const db = getDB();
    const order = normalizeOrderPayload(req.body);

    // User-side order creation must always begin as Pending.
    order.status = "Pending";

    if (!order.username || !order.customerName || !order.amount || !order.items.length) {
      return res.status(400).json({
        success: false,
        message: "username, customerName, items and amount are required",
      });
    }

    const stockResult = await reservePlantStock(db, order);
    if (!stockResult.success) {
      return res.status(400).json({
        success: false,
        message: stockResult.message || "Unable to reserve plant stock",
      });
    }
    reservedPlantStock = stockResult.reserved || [];

    order.createdAt = new Date();

    const result = await db.collection("orders").insertOne(order);

    // Send notification for order placed
    await db.collection("notifications").insertOne({
      username: order.username,
      orderId: order.orderId,
      type: "order-placed",
      title: "Order Placed Successfully",
      message: `Your order ${order.orderId} has been placed successfully. Total: ₹${order.amount}`,
      isRead: false,
      createdAt: new Date(),
    });

    res.status(201).json({
      success: true,
      message: "Order created",
      insertedId: result.insertedId,
      orderId: order.orderId,
    });
  } catch (error) {
    try {
      if (reservedPlantStock.length) {
        const db = getDB();
        await rollbackReservedPlantStock(db, reservedPlantStock);
      }
    } catch (rollbackError) {
      console.error("Failed to rollback plant stock:", rollbackError.message || rollbackError);
    }
    next(error);
  }
};

exports.updateOrder = async (req, res, next) => {
  try {
    const db = getDB();
    const orderId = new ObjectId(req.params.id);
    const existingOrder = await db.collection("orders").findOne({ _id: orderId });

    if (!existingOrder) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    const updatePayload = {
      ...req.body,
      updatedAt: new Date(),
    };

    const nextStatus = String(req.body?.status || existingOrder.status || "").trim();
    const prevStatus = String(existingOrder.status || "").trim();
    const wasCompleted = String(existingOrder.status || "").trim() === "Completed";
    const serviceSchedule = getServiceScheduleMeta(existingOrder);

    if (serviceSchedule.hasServiceItems && nextStatus === "In Progress") {
      const nowTs = getDateOnlyUtcTs(new Date());
      const earliestStartTs = getDateOnlyUtcTs(serviceSchedule.earliestStartDate);
      if (earliestStartTs !== null && nowTs !== null && nowTs < earliestStartTs) {
        return res.status(400).json({
          success: false,
          message: "Service cannot start before the selected start date.",
        });
      }
    }

    if (serviceSchedule.hasServiceItems && nextStatus === "Completed") {
      const nowTs = getDateOnlyUtcTs(new Date());
      const deadlineTs = getDateOnlyUtcTs(serviceSchedule.latestDeadlineDate);
      if (deadlineTs !== null && nowTs !== null && nowTs < deadlineTs) {
        return res.status(400).json({
          success: false,
          message: "Service cannot be completed before the deadline date.",
        });
      }
    }

    if (nextStatus === "Completed" && !wasCompleted) {
      const subscriptionMeta = buildSubscriptionMeta(existingOrder, new Date());
      updatePayload.invoiceId = existingOrder.invoiceId || `INV${Date.now()}`;
      updatePayload.invoiceGeneratedAt = new Date();
      updatePayload.subscriptionDurationDays = subscriptionMeta.subscriptionDurationDays;
      updatePayload.subscriptionStartDate = subscriptionMeta.subscriptionStartDate;
      updatePayload.subscriptionEndDate = subscriptionMeta.subscriptionEndDate;
      updatePayload.expiryReminderSentAt = null;

      const isServiceTypeOrder = getServiceItems(existingOrder).length > 0;
      const deliveredMessage = isServiceTypeOrder
        ? `Your service order ${existingOrder.orderId} has been completed successfully.`
        : `Your plant order ${existingOrder.orderId} has been placed successfully.`;

      // Send notification for final completion
      await db.collection("notifications").insertOne({
        username: existingOrder.username,
        orderId: existingOrder.orderId,
        type: "order-delivered",
        title: isServiceTypeOrder ? "Service Completed" : "Order Placed",
        message: deliveredMessage,
        isRead: false,
        createdAt: new Date(),
      });
    }

    const result = await db.collection("orders").updateOne(
      { _id: orderId },
      { $set: updatePayload }
    );

    if (!result.matchedCount) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    const updatedOrder = await db.collection("orders").findOne({ _id: orderId });

    if (updatedOrder && nextStatus !== prevStatus) {
      const customerEmail = await getCustomerEmail(db, updatedOrder);
      const staffMeta = await getAssignedStaffMeta(db, updatedOrder);
      const scheduleMeta = getServiceScheduleMeta(updatedOrder);

      const isServiceTypeOrder = scheduleMeta.hasServiceItems;
      const shouldSendLifecycle =
        nextStatus === "Accepted" ||
        nextStatus === "Confirmed" ||
        nextStatus === "In Progress" ||
        nextStatus === "Completed";

      if (shouldSendLifecycle && customerEmail && isServiceTypeOrder) {
        await sendServiceLifecycleEmail({
          email: customerEmail,
          name: updatedOrder.customerName || updatedOrder.username,
          orderId: updatedOrder.orderId,
          serviceNames: scheduleMeta.serviceNames,
          statusLabel: nextStatus,
          startDate: scheduleMeta.earliestStartDate,
          deadlineDate: scheduleMeta.latestDeadlineDate,
          staff: staffMeta,
        });
      }

      if (nextStatus === "Completed" && customerEmail && isServiceTypeOrder) {
        await sendServiceCompletionFollowupEmail({
          email: customerEmail,
          name: updatedOrder.customerName || updatedOrder.username,
          orderId: updatedOrder.orderId,
          serviceNames: scheduleMeta.serviceNames,
        });
      }

      if (customerEmail && !isServiceTypeOrder) {
        const plantItems = getPlantItems(updatedOrder);
        const plantNames = plantItems.map((item) => item.title).filter(Boolean);

        if (nextStatus === "Confirmed") {
          await sendOrderStatusEmail({
            email: customerEmail,
            name: updatedOrder.customerName || updatedOrder.username,
            orderId: updatedOrder.orderId,
            orderType: getOrderTypeLabel(updatedOrder),
            statusLabel: "Confirmed",
            itemNames: plantNames,
          });
        }

        if (nextStatus === "Completed") {
          await sendOrderStatusEmail({
            email: customerEmail,
            name: updatedOrder.customerName || updatedOrder.username,
            orderId: updatedOrder.orderId,
            orderType: getOrderTypeLabel(updatedOrder),
            statusLabel: "Order Placed",
            itemNames: plantNames,
          });
        }
      }
    }

    if (updatedOrder?.status === "Completed" && updatedOrder.username) {
      await maybeSendExpiryNotification(db, updatedOrder);
    }

    res.json({ success: true, message: "Order updated" });
  } catch (error) {
    next(error);
  }
};

exports.deleteOrder = async (req, res, next) => {
  try {
    const db = getDB();
    const result = await db.collection("orders").deleteOne({
      _id: new ObjectId(req.params.id),
    });

    if (!result.deletedCount) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    res.json({ success: true, message: "Order deleted" });
  } catch (error) {
    next(error);
  }
};
