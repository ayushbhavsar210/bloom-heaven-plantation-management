const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const { body } = require("express-validator");
const validate = require("../middleware/validationMiddleware");
const { getDB } = require("../config/db");

// Apply auth middleware to all routes
router.use(authMiddleware);

/**
 * @swagger
 * tags:
 *   name: User Profile
 *   description: User profile and personal data management
 */

/**
 * @swagger
 * /user/wishlist:
 *   get:
 *     summary: Get user's wishlist
 *     tags: [User Profile]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User's wishlist retrieved successfully
 *       401:
 *         description: Unauthorized
 */
router.get("/wishlist", async (req, res) => {
  try {
    const db = getDB();
    const user = await db.collection("users").findOne({ _id: req.user._id });

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({
      success: true,
      data: user.wishlist || []
    });
  } catch (error) {
    console.error("Error fetching wishlist:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
});

/**
 * @swagger
 * /user/wishlist:
 *   post:
 *     summary: Add item to user's wishlist
 *     tags: [User Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - item
 *             properties:
 *               item:
 *                 type: object
 *                 description: Item to add to wishlist
 *     responses:
 *       200:
 *         description: Item added to wishlist successfully
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 */
router.post(
  "/wishlist",
  body("item").isObject().withMessage("Item must be an object"),
  validate,
  async (req, res) => {
    try {
      const db = getDB();
      const { item } = req.body;

      // Check if item already exists in wishlist
      const user = await db.collection("users").findOne({ _id: req.user._id });
      if (!user) {
        return res.status(404).json({ success: false, message: "User not found" });
      }

      const wishlist = user.wishlist || [];
      const exists = wishlist.some(wishlistItem => wishlistItem.name === item.name);

      if (exists) {
        return res.status(400).json({ success: false, message: "Item already in wishlist" });
      }

      // Add item to wishlist
      await db.collection("users").updateOne(
        { _id: req.user._id },
        { $push: { wishlist: item } }
      );

      res.json({ success: true, message: "Item added to wishlist" });
    } catch (error) {
      console.error("Error adding to wishlist:", error);
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  }
);

/**
 * @swagger
 * /user/wishlist:
 *   delete:
 *     summary: Remove item from user's wishlist
 *     tags: [User Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - itemName
 *             properties:
 *               itemName:
 *                 type: string
 *                 description: Name of the item to remove
 *     responses:
 *       200:
 *         description: Item removed from wishlist successfully
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 */
router.delete(
  "/wishlist",
  body("itemName").notEmpty().withMessage("Item name is required"),
  validate,
  async (req, res) => {
    try {
      const db = getDB();
      const { itemName } = req.body;

      await db.collection("users").updateOne(
        { _id: req.user._id },
        { $pull: { wishlist: { name: itemName } } }
      );

      res.json({ success: true, message: "Item removed from wishlist" });
    } catch (error) {
      console.error("Error removing from wishlist:", error);
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  }
);

/**
 * @swagger
 * /user/cart:
 *   get:
 *     summary: Get user's cart
 *     tags: [User Profile]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User's cart retrieved successfully
 *       401:
 *         description: Unauthorized
 */
router.get("/cart", async (req, res) => {
  try {
    const db = getDB();
    const user = await db.collection("users").findOne({ _id: req.user._id });

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    res.json({
      success: true,
      data: user.cart || []
    });
  } catch (error) {
    console.error("Error fetching cart:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
});

/**
 * @swagger
 * /user/cart:
 *   post:
 *     summary: Add item to user's cart
 *     tags: [User Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - item
 *             properties:
 *               item:
 *                 type: object
 *                 description: Item to add to cart
 *     responses:
 *       200:
 *         description: Item added to cart successfully
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 */
router.post(
  "/cart",
  body("item").isObject().withMessage("Item must be an object"),
  validate,
  async (req, res) => {
    try {
      const db = getDB();
      const { item } = req.body;

      // Check if item already exists in cart
      const user = await db.collection("users").findOne({ _id: req.user._id });
      if (!user) {
        return res.status(404).json({ success: false, message: "User not found" });
      }

      const cart = user.cart || [];
      const existingItemIndex = cart.findIndex(cartItem => cartItem.cartItemId === item.cartItemId);

      if (existingItemIndex >= 0) {
        // Update quantity
        cart[existingItemIndex].quantity += item.quantity || 1;
        await db.collection("users").updateOne(
          { _id: req.user._id },
          { $set: { cart: cart } }
        );
      } else {
        // Add new item
        await db.collection("users").updateOne(
          { _id: req.user._id },
          { $push: { cart: item } }
        );
      }

      res.json({ success: true, message: "Item added to cart" });
    } catch (error) {
      console.error("Error adding to cart:", error);
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  }
);

/**
 * @swagger
 * /user/cart:
 *   put:
 *     summary: Update item quantity in user's cart
 *     tags: [User Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - cartItemId
 *               - quantity
 *             properties:
 *               cartItemId:
 *                 type: string
 *                 description: ID of the cart item
 *               quantity:
 *                 type: number
 *                 description: New quantity
 *     responses:
 *       200:
 *         description: Cart item updated successfully
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 */
router.put(
  "/cart",
  body("cartItemId").notEmpty().withMessage("Cart item ID is required"),
  body("quantity").isInt({ min: 0 }).withMessage("Quantity must be a non-negative integer"),
  validate,
  async (req, res) => {
    try {
      const db = getDB();
      const { cartItemId, quantity } = req.body;

      if (quantity === 0) {
        // Remove item if quantity is 0
        await db.collection("users").updateOne(
          { _id: req.user._id },
          { $pull: { cart: { cartItemId: cartItemId } } }
        );
      } else {
        // Update quantity
        await db.collection("users").updateOne(
          { _id: req.user._id, "cart.cartItemId": cartItemId },
          { $set: { "cart.$.quantity": quantity } }
        );
      }

      res.json({ success: true, message: "Cart updated successfully" });
    } catch (error) {
      console.error("Error updating cart:", error);
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  }
);

/**
 * @swagger
 * /user/cart:
 *   delete:
 *     summary: Remove item from user's cart
 *     tags: [User Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - cartItemId
 *             properties:
 *               cartItemId:
 *                 type: string
 *                 description: ID of the cart item to remove
 *     responses:
 *       200:
 *         description: Item removed from cart successfully
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 */
router.delete(
  "/cart",
  body("cartItemId").notEmpty().withMessage("Cart item ID is required"),
  validate,
  async (req, res) => {
    try {
      const db = getDB();
      const { cartItemId } = req.body;

      await db.collection("users").updateOne(
        { _id: req.user._id },
        { $pull: { cart: { cartItemId: cartItemId } } }
      );

      res.json({ success: true, message: "Item removed from cart" });
    } catch (error) {
      console.error("Error removing from cart:", error);
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  }
);

module.exports = router;