const express = require("express");
const { body } = require("express-validator");
const validate = require("../middleware/validationMiddleware");
const plantController = require("../controllers/plantController");

const router = express.Router();

router.get("/plants", plantController.getPlants);
router.get("/plants/:id", plantController.getPlantById);
router.post(
  "/plants",
  body("title").notEmpty(),
  body("name").notEmpty(),
  body("img").notEmpty(),
  body("price").isNumeric(),
  body("stock").isNumeric(),
  validate,
  plantController.createPlant
);
router.put("/plants/:id", plantController.updatePlant);
router.delete("/plants/:id", plantController.deletePlant);
router.post("/plants/seed", plantController.seedPlants);

module.exports = router;
