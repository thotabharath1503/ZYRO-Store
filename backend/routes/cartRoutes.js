
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    addToCart,
    getCart,
    updateCartItem,
    removeCartItem
} = require("../controllers/cartController");

// Add product to cart
router.post("/", authMiddleware, addToCart);

// Get logged-in user's cart
router.get("/", authMiddleware, getCart);

// Update cart item quantity
router.put("/:id", authMiddleware, updateCartItem);

// Remove item from cart
router.delete("/:id", authMiddleware, removeCartItem);

module.exports = router;
