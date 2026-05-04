const express = require("express");

const router = express.Router();
const subscriptionController = require("../controllers/subscriptionController");

router.get("/subscriptions", subscriptionController.getSubscriptions);
router.get("/subscriptions/check-active", subscriptionController.checkActivePackage);
router.post("/subscriptions/package-buy", subscriptionController.buyPackageSubscription);
router.post("/subscriptions/upgrade", subscriptionController.upgradePackageSubscription);
router.delete("/subscriptions/:id", subscriptionController.deleteSubscription);

module.exports = router;
