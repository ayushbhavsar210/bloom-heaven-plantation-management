const express = require("express");

const router = express.Router();
const packageController = require("../controllers/packageController");

router.get("/packages", packageController.getPackages);
router.post("/packages", packageController.createPackage);
router.put("/packages/:id", packageController.updatePackage);
router.delete("/packages/:id", packageController.deletePackage);
router.post("/packages/seed", packageController.seedDefaultPackages);

module.exports = router;
