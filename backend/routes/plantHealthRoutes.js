const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const auth = require("../middleware/authMiddleware");
const {
  analyzePlantHealth,
  getMyPlantScans,
} = require("../controllers/plantHealthController");

const router = express.Router();

const uploadsDir = path.join(__dirname, "..", "uploads", "plants");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const ext = path.extname(file.originalname || "").toLowerCase();
    const baseName = path
      .basename(file.originalname || "plant", ext)
      .replace(/[^a-zA-Z0-9-_]/g, "-")
      .slice(0, 60);
    cb(null, `${baseName || "plant"}-${timestamp}${ext || ".jpg"}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedMimes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (allowedMimes.includes(file.mimetype)) {
      return cb(null, true);
    }

    cb(new Error("Invalid file type. Upload JPEG, PNG, GIF, or WebP image."));
  },
});

router.use(auth);

router.post("/plant-health/analyze", upload.single("plantImage"), analyzePlantHealth);
router.get("/plant-health/my-scans", getMyPlantScans);

module.exports = router;
