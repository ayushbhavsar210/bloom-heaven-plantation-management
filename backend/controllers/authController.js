const bcrypt = require("bcryptjs");
const { getDB } = require('../config/db');
const { generateAccessToken, generateRefreshToken } = require("../utils/jwt");
const { sendOTPEmail, sendWelcomeEmail } = require("../utils/emailService");
const jwt = require('jsonwebtoken');
const { ObjectId } = require('mongodb');

const escapeRegExp = (value = "") =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const isBcryptHash = (value = "") => /^\$2[aby]?\$/.test(String(value));

const normalizeLoginValue = (value = "") => String(value).trim().toLowerCase();

const matchesIdentifier = (user, identifier) => {
  const normalizedIdentifier = normalizeLoginValue(identifier);
  const candidates = [
    user?.username,
    user?.email,
    user?.name,
    user?.fullName,
    user?.phoneNumber,
  ];

  return candidates.some((candidate) => normalizeLoginValue(candidate) === normalizedIdentifier);
};

const findAuthUser = async (db, collectionName, identifier) => {
  const looseSearchRegex = new RegExp(escapeRegExp(identifier), "i");

  const directCandidates = await db
    .collection(collectionName)
    .find({
      $or: [
        { username: looseSearchRegex },
        { email: looseSearchRegex },
        { name: looseSearchRegex },
        { fullName: looseSearchRegex },
        { phoneNumber: looseSearchRegex },
      ],
    })
    .toArray();

  const directMatch = directCandidates.find((candidate) => matchesIdentifier(candidate, identifier)) || null;
  if (directMatch) {
    return directMatch;
  }

  // Fallback for legacy/irregular data where query-level matching can miss normalized values.
  const allCandidates = await db.collection(collectionName).find({}).toArray();
  return allCandidates.find((candidate) => matchesIdentifier(candidate, identifier)) || null;
};

const passwordMatches = async (plainPassword, storedPassword) => {
  if (!storedPassword) {
    return false;
  }

  const storedValue = String(storedPassword);

  if (isBcryptHash(storedValue)) {
    return bcrypt.compare(String(plainPassword), storedValue);
  }

  return String(plainPassword) === storedValue;
};

/**
 * Generate random OTP code
 * @returns {string} 6-digit OTP
 */
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Send OTP to user's email and store in pendingRegistrations collection
 */
const requestOTP = async (req, res, next) => {
  try {
    const db = getDB();
    const { name, username, email, password, phone, gender, address, pincode } = req.body;

    // Validation
    if (!name || !username || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, username, email, and password are required"
      });
    }

    // 🔎 Check if username already exists
    const existingUsername = await db.collection("users").findOne({ username });
    if (existingUsername) {
      return res.status(400).json({
        success: false,
        message: "Username already exists"
      });
    }

    // 🔎 Check if email already exists
    const existingEmail = await db.collection("users").findOne({ email });
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        message: "Email already registered"
      });
    }

    // 🔎 Check if email already in pending registrations
    const existingPending = await db.collection("pendingRegistrations").findOne({ email });
    if (existingPending) {
      // Update the pending registration with new OTP
      const otp = generateOTP();
      const otpExpiry = Date.now() + (5 * 60 * 1000); // 5 minutes

      await db.collection("pendingRegistrations").updateOne(
        { email },
        {
          $set: {
            name,
            username,
            password,
            phone,
            gender,
            address,
            pincode,
            otp,
            otpExpiry,
            requestedAt: new Date()
          }
        }
      );

      // Send OTP email
      const emailSent = await sendOTPEmail(email, otp);
      if (!emailSent) {
        return res.status(500).json({
          success: false,
          message: "Failed to send OTP email. Please try again."
        });
      }

      return res.json({
        success: true,
        message: "OTP has been resent to your email",
        email
      });
    }

    // Generate OTP
    const otp = generateOTP();
    const otpExpiry = Date.now() + (5 * 60 * 1000); // 5 minutes

    // 🔐 Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Store in pending registrations collection
    const pendingRegistration = {
      name,
      username,
      email,
      password: hashedPassword,
      phone,
      gender,
      address,
      pincode,
      otp,
      otpExpiry,
      requestedAt: new Date()
    };

    await db.collection("pendingRegistrations").insertOne(pendingRegistration);

    // Send OTP email
    const emailSent = await sendOTPEmail(email, otp);

    if (!emailSent) {
      await db.collection("pendingRegistrations").deleteOne({ email });
      return res.status(500).json({
        success: false,
        message: "Failed to send OTP email. Please try again."
      });
    }

    res.status(201).json({
      success: true,
      message: "OTP sent to your email. Please verify to complete registration.",
      email
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Verify OTP and complete user registration
 */
const verifyOTP = async (req, res, next) => {
  try {
    const db = getDB();
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and OTP are required"
      });
    }

    // Find pending registration
    const pending = await db.collection("pendingRegistrations").findOne({ email });

    if (!pending) {
      return res.status(400).json({
        success: false,
        message: "No pending registration found for this email"
      });
    }

    // Check if OTP has expired
    if (Date.now() > pending.otpExpiry) {
      await db.collection("pendingRegistrations").deleteOne({ email });
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new one."
      });
    }

    // Verify OTP
    if (pending.otp !== otp.toString()) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP. Please try again."
      });
    }

    // Create user account
    const newUser = {
      name: pending.name,
      username: pending.username,
      email: pending.email,
      password: pending.password,
      role: "user",
      userType: "user",
      phone: pending.phone || null,
      gender: pending.gender || null,
      address: pending.address || null,
      pincode: pending.pincode || null,
      emailVerified: true,
      status: "Active",
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const result = await db.collection("users").insertOne(newUser);

    // Delete from pending registrations
    await db.collection("pendingRegistrations").deleteOne({ email });

    // Send welcome email
    await sendWelcomeEmail(email, pending.name);

    res.status(201).json({
      success: true,
      message: "Email verified successfully! Your account has been created.",
      userId: result.insertedId,
      email
    });

  } catch (error) {
    next(error);
  }
};

const loginUser = async (req, res, next) => {
  try {

    const db = getDB();

    const identifierRaw = req.body?.username ?? req.body?.email ?? "";
    const identifier = String(identifierRaw).trim();
    const password = String(req.body?.password || "");


    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: "Username/email and password are required"
      });
      
    }

    const allUsers = await db.collection("users").find({}).toArray();
    const allStaff = await db.collection("staff").find({}).toArray();

    const userCandidate = allUsers.find((candidate) => matchesIdentifier(candidate, identifier)) || null;
    const staffCandidate = allStaff.find((candidate) => matchesIdentifier(candidate, identifier)) || null;

    const candidates = [
      userCandidate ? { user: userCandidate, collection: "users" } : null,
      staffCandidate ? { user: staffCandidate, collection: "staff" } : null,
    ].filter(Boolean);

    if (candidates.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid username or password"
      });
    }

    let selected = null;
    let hasInactiveAccount = false;

    for (const candidate of candidates) {
      const currentStatus = candidate.user.status || (candidate.user.isActive === false ? "Inactive" : "Active");

      if (String(currentStatus).toLowerCase() !== "active") {
        hasInactiveAccount = true;
        continue;
      }

      const isMatch = await passwordMatches(password, candidate.user.password);
      if (isMatch) {
        selected = {
          ...candidate,
          status: currentStatus,
        };
        break;
      }
    }

    if (!selected && hasInactiveAccount) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive. Please contact admin."
      });
    }

    if (!selected) {
      return res.status(400).json({
        success: false,
        message: "Password is incorrect"
      });
    }

    const user = selected.user;
    const userCollection = selected.collection;
    const userStatus = selected.status;

    // Upgrade legacy plain-text passwords to bcrypt after a successful login.
    if (user.password && !isBcryptHash(user.password)) {
      const upgradedPassword = await bcrypt.hash(password, 10);
      await db.collection(userCollection).updateOne(
        { _id: user._id },
        { $set: { password: upgradedPassword } }
      );
    }

    // Ensure staff users always have role: "staff"
    const userRole = userCollection === "staff" ? "staff" : (user.role || "user");

    const accessToken = generateAccessToken(user, userRole);
    const refreshToken = generateRefreshToken(user);

    await db.collection(userCollection).updateOne(
      { _id: user._id },
      { $set: { refreshToken } }
    );

    const responseUser = {
      id: user._id,
      name: user.name || user.fullName || user.username || "Staff",
      username: user.username || user.email || user.phoneNumber || "",
      email: user.email || "",
      role: userRole,
      status: userStatus,
    };

    res.json({
      success: true,
      accessToken,
      refreshToken,
      user: responseUser
    });

  } catch (error) {
    next(error);
  }
};

// ✅ CREATE REGISTER - Now calls requestOTP for email verification

const createRegister = async (req, res, next) => {
  // Redirect to requestOTP endpoint
  return requestOTP(req, res, next);
};


const refreshToken = async (req, res) => {
  try {

    const db = getDB();
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh token required"
      });
    }    
    const decoded = jwt.verify(refreshToken, "qweuansdasdg123123");
    
    
    const user = await db.collection("users").findOne({
      _id: new ObjectId(decoded.id),
      refreshToken
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid refresh token"
      });
    }

    const accessToken = generateAccessToken(user);

    res.json({
      success: true,
      accessToken
    });

  } catch (error) {    
    res.status(401).json({
      success: false,
      message: "Invalid refresh token"
    });
  }
};

module.exports = {
  createRegister,
  loginUser,
  refreshToken,
  requestOTP,
  verifyOTP,
  generateOTP
};