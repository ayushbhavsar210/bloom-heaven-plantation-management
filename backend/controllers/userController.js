/**
 * User Controller
 * ===============
 * Handles all user-related operations including:
 * - Fetching user lists with filters
 * - Creating, updating, and deleting users
 * - Managing user status and roles
 * 
 * Note: Admin users cannot be modified through these endpoints
 * for security purposes.
 */

const { getDB } = require("../config/db");
const { ObjectId } = require("mongodb");
const bcrypt = require("bcryptjs");

const isBcryptHash = (value = "") => /^\$2[aby]?\$/.test(String(value));

/**
 * Get All Users with Optional Filters
 * 
 * Retrieves list of users from the database with support for:
 * - Filtering by userType (to include/exclude staff)
 * - Returns all users matching the filter criteria
 * 
 * @param {Object} req - Express request object
 * @param {String} req.query.userType - Filter by specific userType
 * @param {String} req.query.excludeUserType - Exclude users of specific type
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function for error handling
 * 
 * @returns {Object} Array of user objects in success response
 */
const getUsers = async (req, res, next) => {
  try {
    const db = getDB();
    const { userType, excludeUserType } = req.query;

    // Build filter object based on query parameters
    const filter = {};
    if (userType) {
      filter.userType = userType;
    }
    if (excludeUserType) {
      filter.userType = { $ne: excludeUserType };
    }

    // Fetch users matching filter
    const users = await db.collection("users").find(filter).toArray();

    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get User By ID
 * 
 * Retrieves a single user by their MongoDB ObjectId.
 * Returns full user object including sensitive data.
 * 
 * @param {Object} req - Express request object
 * @param {String} req.params.id - User MongoDB ObjectId
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 * 
 * @returns {Object} Single user object or 404 if not found
 */
const getUserById = async (req, res, next) => {
  try {
    const db = getDB();

    // Fetch single user by ID
    const user = await db.collection("users").findOne({
      _id: new ObjectId(req.params.id)
    });

    // Return 404 if user not found
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create New User
 * 
 * Creates a new user account in the database.
 * Password should be hashed before being passed here.
 * 
 * @param {Object} req - Express request object
 * @param {Object} req.body - New user data object
 * @param {String} req.body.name - User's full name
 * @param {String} req.body.email - User's email address
 * @param {String} req.body.password - User's password (should be hashed)
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 * 
 * @returns {Object} Success message with inserted user ID
 */
const createUser = async (req, res, next) => {
  try {
    const db = getDB();

    const userPayload = { ...req.body };

    if (userPayload.password && !isBcryptHash(userPayload.password)) {
      userPayload.password = await bcrypt.hash(String(userPayload.password), 10);
    }

    // Insert user into database
    const result = await db.collection("users").insertOne(userPayload);

    res.status(201).json({
      success: true,
      message: "User created successfully",
      insertedId: result.insertedId
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update User Details
 * 
 * Updates user information. Prevents modification of admin accounts
 * for security reasons.
 * 
 * @param {Object} req - Express request object
 * @param {String} req.params.id - User MongoDB ObjectId
 * @param {Object} req.body - Fields to update
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 * 
 * @returns {Object} Success message with edited user count
 */
const updateUser = async (req, res, next) => {
  try {
    const db = getDB();

    const updatePayload = { ...req.body };

    if (updatePayload.password && !isBcryptHash(updatePayload.password)) {
      updatePayload.password = await bcrypt.hash(String(updatePayload.password), 10);
    }

    // Fetch existing user first
    const existingUser = await db.collection("users").findOne({
      _id: new ObjectId(req.params.id)
    });

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Prevent status change of admin users
    if (
      String(existingUser.role || "").toLowerCase() === "admin" &&
      Object.prototype.hasOwnProperty.call(req.body, "status")
    ) {
      return res.status(403).json({
        success: false,
        message: "Admin user status cannot be changed"
      });
    }

    // Update user record
    const result = await db.collection("users").updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: updatePayload }
    );

    res.json({
      success: true,
      message: "User updated successfully"
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete User
 * 
 * Removes a user account from the system.
 * Admin accounts cannot be deleted through this endpoint.
 * 
 * @param {Object} req - Express request object
 * @param {String} req.params.id - User MongoDB ObjectId
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 * 
 * @returns {Object} Success message
 */
const deleteUser = async (req, res, next) => {
  try {
    const db = getDB();

    // Check if user exists and is not admin
    const existingUser = await db.collection("users").findOne({
      _id: new ObjectId(req.params.id)
    });

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    // Prevent deletion of admin accounts
    if (String(existingUser.role || "").toLowerCase() === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin user cannot be deleted"
      });
    }

    // Delete the user
    const result = await db.collection("users").deleteOne({
      _id: new ObjectId(req.params.id)
    });

    res.json({
      success: true,
      message: "User deleted successfully"
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
};