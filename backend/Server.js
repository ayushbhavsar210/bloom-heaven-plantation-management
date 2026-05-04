const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const swaggerJsdoc = require("swagger-jsdoc");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const dotenv = require("dotenv");

// Load environment variables from .env file with explicit path
dotenv.config({ path: path.join(__dirname, '.env') });

const { connectDB } = require("./config/db");
const errorHandler = require("./middleware/errorMiddleware");

const app = express();

app.use(express.json({ limit: '10mb' }));
app.use(cors());

// Request logging middleware for payment routes
// Disable verbose logs in production; uncomment for local debug only
// app.use('/api/payments', (req, res, next) => {
//     console.log(`📨 [${req.method}] ${req.path}`);
//     console.log(`📦 Body:`, JSON.stringify(req.body, null, 2));
//     next();
// });

// Serve static files from uploads directory
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Configure multer for file uploads
const uploadsDir = path.join(__dirname, "uploads", "plants");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, `${name}-${timestamp}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedMimes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed."));
    }
  },
});

// File upload endpoint
app.post("/api/upload", upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: "No file uploaded" });
  }
  
  const fileUrl = `/uploads/plants/${req.file.filename}`;
  res.json({ success: true, fileUrl });
});

// Routes
const userRoutes = require("./routes/userRoutes");
app.use("/api", userRoutes);

const staffRoute = require("./routes/staffRoutes");
app.use("/api", staffRoute);

const servicesRoutes = require("./routes/servicesRoutes"); // 👈 add
app.use("/api", servicesRoutes); // 👈 add

const authRoute = require("./routes/authRoute"); // 👈 add
app.use("/api", authRoute); // 👈 add

const plantRoutes = require("./routes/plantRoutes");
app.use("/api", plantRoutes);

const plantHealthRoutes = require("./routes/plantHealthRoutes");
app.use("/api", plantHealthRoutes);

const packageRoutes = require("./routes/packageRoutes");
app.use("/api", packageRoutes);

const bookingRoutes = require("./routes/bookingRoutes");
app.use("/api/bookings", bookingRoutes);

const orderRoutes = require("./routes/orderRoutes");
app.use("/api/orders", orderRoutes);

const paymentRoutes = require("./routes/paymentRoutes");
app.use("/api/payments", paymentRoutes);

const subscriptionRoutes = require("./routes/subscriptionRoutes");
app.use("/api", subscriptionRoutes);

const notificationRoutes = require("./routes/notificationRoutes");
app.use("/api/notifications", notificationRoutes);

const maintenanceRoutes = require("./routes/maintenanceRoutes");
app.use("/api/maintenance", maintenanceRoutes);

const complaintRoutes = require("./routes/complaintRoutes");
app.use("/api/complaints", complaintRoutes);

const reportRoutes = require("./routes/reportRoutes");
app.use("/api", reportRoutes);

/**
 * User Profile Routes
 * Routes for user-specific data like wishlist and cart
 */
const profileRoutes = require("./routes/profileRoutes");
app.use("/api/user", profileRoutes);

/**
 * Admin Routes
 * Protect admin-specific endpoints with role-based access control
 * All admin routes require:
 * 1. Valid authentication token (Bearer token)
 * 2. User role = 'admin'
 */
const adminRoutes = require("./routes/adminRoutes");
app.use("/api/admin", adminRoutes);

// Centralized error responses in JSON for frontend API consumers.
app.use(errorHandler);

// Swagger
const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "User API",
      version: "1.0.0",
      description: "User CRUD API"
    },
    servers: [
      {
        url: "http://localhost:5000/api"
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT"
        }
      }
    }
  },
  apis: ["./routes/*.js"]
};

const swaggerSpec = swaggerJsdoc(options);

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Start server
const startServer = async () => {
  await connectDB();

  app.listen(5000, () => {
    console.log("Server running at http://localhost:5000");
    console.log("Swagger docs at http://localhost:5000/api-docs");
  });
};

startServer();