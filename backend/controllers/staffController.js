const { getDB } = require("../config/db");
const { ObjectId } = require("mongodb");
const bcrypt = require("bcryptjs");

// ========================================
// IMPROVED CHAT SYSTEM (Admin <-> Staff)
// ========================================

/**
 * Get all staff for admin to select from (for chat)
 */
const getChatStaffList = async (req, res, next) => {
  try {
    const db = getDB();
    const staff = await db
      .collection("staff")
      .find({})
      .project({ password: 0, salary: 0, assignedTask: 0 })
      .toArray();

    const staffWithLastMessage = await Promise.all(
      staff.map(async (s) => {
        const lastMessage = await db
          .collection("staffChat")
          .findOne(
            { staffId: s._id.toString() }, // Use string format for consistency
            { sort: { createdAt: -1 } }
          );

        return {
          _id: s._id,
          name: s.name,
          username: s.username,
          email: s.email,
          staffRole: s.staffRole,
          image: s.image,
          status: s.status,
          lastMessage: lastMessage?.text || null,
          lastMessageTime: lastMessage?.createdAt || null,
          lastMessageFrom: lastMessage?.senderType || null,
        };
      })
    );

    res.json({
      success: true,
      data: staffWithLastMessage,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get chat messages between admin and a specific staff member
 * Query: ?staffId=<id> to get conversation with specific staff
 */
const getChatMessages = async (req, res, next) => {
  try {
    const db = getDB();
    const { staffId } = req.query;

    if (!staffId) {
      return res.status(400).json({
        success: false,
        message: "staffId is required",
      });
    }

    // Validate that staffId is a valid MongoDB ObjectId
    if (!ObjectId.isValid(staffId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staffId format",
      });
    }

    // Query using string format for consistency with how it's stored
    const messages = await db
      .collection("staffChat")
      .find({ staffId: String(staffId) })
      .sort({ createdAt: 1 })
      .toArray();

    console.log(`Found ${messages.length} messages for staffId: ${staffId}`);

    // Get staff details for context
    const staffDetails = await db.collection("staff").findOne(
      { _id: new ObjectId(staffId) },
      { projection: { password: 0 } }
    );

    res.json({
      success: true,
      data: messages,
      staffInfo: staffDetails
        ? {
            _id: staffDetails._id,
            name: staffDetails.name,
            username: staffDetails.username,
            email: staffDetails.email,
            staffRole: staffDetails.staffRole,
            image: staffDetails.image,
          }
        : null,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Post a new chat message
 * Body: { senderType, senderName, senderUsername, text, staffId }
 * senderType: "admin" or "staff"
 */
const postChatMessage = async (req, res, next) => {
  try {
    const db = getDB();
    const {
      senderType,
      senderName,
      senderUsername,
      text,
      staffId,
    } = req.body;

    // Validation
    if (!senderType || !text || !staffId) {
      return res.status(400).json({
        success: false,
        message:
          "senderType, text, and staffId are required",
      });
    }

    const validSenderType = String(senderType)
      .toLowerCase()
      .trim();
    if (validSenderType !== "staff" && validSenderType !== "admin") {
      return res.status(400).json({
        success: false,
        message: "senderType must be 'staff' or 'admin'",
      });
    }

    if (!ObjectId.isValid(staffId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staffId format",
      });
    }

    // Verify staff exists
    const staffExists = await db
      .collection("staff")
      .findOne({ _id: new ObjectId(staffId) });

    if (!staffExists) {
      return res.status(404).json({
        success: false,
        message: "Staff member not found",
      });
    }

    const message = {
      staffId: String(staffId), // Always store as string for consistent querying
      senderType: validSenderType,
      senderName:
        senderName ||
        (validSenderType === "admin" ? "Admin" : staffExists.name),
      senderUsername:
        senderUsername ||
        (validSenderType === "admin" ? "admin" : staffExists.username),
      text: String(text).trim(),
      createdAt: new Date(),
      isRead: false,
    };

    const result = await db.collection("staffChat").insertOne(message);

    if (!result.insertedId) {
      return res.status(500).json({
        success: false,
        message: "Unable to save chat message",
      });
    }

    console.log(
      `Message saved for staffId: ${staffId}, senderType: ${validSenderType}`
    );

    res.status(201).json({
      success: true,
      data: {
        _id: result.insertedId,
        ...message,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Mark messages as read
 */
const markMessagesAsRead = async (req, res, next) => {
  try {
    const db = getDB();
    const { staffId } = req.body;

    if (!staffId || !ObjectId.isValid(staffId)) {
      return res.status(400).json({
        success: false,
        message: "Valid staffId is required",
      });
    }

    const result = await db
      .collection("staffChat")
      .updateMany(
        { staffId: String(staffId), isRead: false },
        { $set: { isRead: true } }
      );

    res.json({
      success: true,
      message: "Messages marked as read",
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get unread message count for each staff
 */
const getUnreadCounts = async (req, res, next) => {
  try {
    const db = getDB();

    const staffList = await db
      .collection("staff")
      .find({})
      .project({ _id: 1, name: 1 })
      .toArray();

    const unreadCounts = await Promise.all(
      staffList.map(async (staff) => {
        const count = await db
          .collection("staffChat")
          .countDocuments({
            staffId: staff._id.toString(), // Convert to string for consistent comparison
            isRead: false,
          });

        return {
          staffId: staff._id.toString(),
          staffName: staff.name,
          unreadCount: count,
        };
      })
    );

    res.json({
      success: true,
      data: unreadCounts,
    });
  } catch (error) {
    next(error);
  }
};

// GET ALL STAFF
const getStaff = async (req, res, next) => {
  try {
    const db = getDB();
    const staff = await db
      .collection("staff")
      .find({})
      .project({ password: 0 })
      .toArray();

    // Enhance staff with assigned booking details
    const enhancedStaff = await Promise.all(
      staff.map(async (s) => {
        if (s.assignedTask && s.assignedTask !== "") {
          try {
            const booking = await db.collection("bookings").findOne(
              { bookingId: s.assignedTask }
            );
            if (booking) {
              return {
                ...s,
                assignedBookingDetails: {
                  bookingId: booking.bookingId,
                  service: booking.service,
                  customerName: booking.customerName,
                  username: booking.username,
                  date: booking.date,
                  status: booking.status,
                  amount: booking.amount,
                  notes: booking.notes,
                  createdAt: booking.createdAt
                }
              };
            }
          } catch (err) {
            console.error("Error fetching booking details:", err);
          }
        }
        return s;
      })
    );

    res.json({
      success: true,
      data: enhancedStaff
    });
  } catch (error) {
    next(error);
  }
};

// GET STAFF BY ID
const getStaffById = async (req, res, next) => {
  try {
    const db = getDB();

    const staff = await db.collection("staff").findOne(
      {
        _id: new ObjectId(req.params.id)
      },
      {
        projection: { password: 0 }
      }
    );

    if (!staff) {
      return res.status(404).json({
        success: false,
        message: "Staff not found"
      });
    }

    // Enhance staff with assigned booking details if available
    let enhancedStaff = staff;
    if (staff.assignedTask && staff.assignedTask !== "") {
      try {
        const booking = await db.collection("bookings").findOne(
          { bookingId: staff.assignedTask }
        );
        if (booking) {
          enhancedStaff = {
            ...staff,
            assignedBookingDetails: {
              bookingId: booking.bookingId,
              service: booking.service,
              customerName: booking.customerName,
              username: booking.username,
              email: booking.email,
              date: booking.date,
              status: booking.status,
              amount: booking.amount,
              notes: booking.notes,
              createdAt: booking.createdAt
            }
          };
        }
      } catch (err) {
        console.error("Error fetching booking details:", err);
      }
    }

    res.json({
      success: true,
      data: enhancedStaff
    });
  } catch (error) {
    next(error);
  }
};

// CREATE STAFF
const createStaff = async (req, res, next) => {
  try {
    const db = getDB();
    const { username, name, fullName, role, password, salary, assignedTask, email, phoneNumber, city, image } = req.body;

    if (!name && !fullName) {
      return res.status(400).json({ success: false, message: "Name is required" });
    }

    if (!role) {
      return res.status(400).json({ success: false, message: "Role is required" });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const assignedUsername = String(username || name || fullName || "").trim();
    const newStaff = {
      username: assignedUsername || undefined,
      name: name || fullName,
      fullName: fullName || name,
      email: email || "",
      phoneNumber: phoneNumber || "",
      city: city || "",
      image: image || "",
      role: "staff",
      staffRole: role,
      password: hashedPassword,
      salary: Number(salary || 0),
      assignedTask: assignedTask || "",
      status: "Active",
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastPaidOn: null
    };

    const result = await db.collection("staff").insertOne(newStaff);

    res.status(201).json({
      success: true,
      message: "Staff created successfully",
      insertedId: result.insertedId
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE STAFF
const updateStaff = async (req, res, next) => {
  try {
    const db = getDB();

    const existing = await db.collection("staff").findOne({
      _id: new ObjectId(req.params.id)
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Staff not found"
      });
    }

    const allowedUpdates = [
      "name",
      "fullName",
      "username",
      "role",
      "password",
      "salary",
      "assignedTask",
      "status",
      "isActive",
      "lastPaidOn",
      "city",
      "email",
      "phoneNumber",
      "image"
    ];

    const updates = {};
    allowedUpdates.forEach((key) => {
      if (Object.prototype.hasOwnProperty.call(req.body, key)) {
        updates[key] = req.body[key];
      }
    });

    if (Object.prototype.hasOwnProperty.call(updates, "salary")) {
      updates.salary = Number(updates.salary);
    }

    if (Object.prototype.hasOwnProperty.call(updates, "password")) {
      updates.password = await bcrypt.hash(String(updates.password), 10);
    }

    if (Object.prototype.hasOwnProperty.call(updates, "status")) {
      updates.isActive = String(updates.status).toLowerCase() !== "inactive";
    }

    updates.updatedAt = new Date();

    const result = await db.collection("staff").updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: updates }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Staff not found"
      });
    }

    res.json({
      success: true,
      message: "Staff updated successfully"
    });
  } catch (error) {
    next(error);
  }
};

// DELETE STAFF
const deleteStaff = async (req, res, next) => {
  try {
    const db = getDB();

    const result = await db.collection("staff").deleteOne({
      _id: new ObjectId(req.params.id)
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Staff not found"
      });
    }

    res.json({
      success: true,
      message: "Staff deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStaff,
  getStaffById,
  createStaff,
  updateStaff,
  deleteStaff,
  getChatMessages,
  postChatMessage,
  getChatStaffList,
  markMessagesAsRead,
  getUnreadCounts,
};