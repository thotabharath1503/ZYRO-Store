
const express = require("express");
const router = express.Router();

const {
    addVariant,
    getAvailableVariants,
    updateVariantStock,
    deleteVariant
} = require("../controllers/variantController");

// Admin: Add product variant
router.post("/", addVariant);

// Admin: Update variant stock
router.put("/stock/:id", updateVariantStock);

// Admin: Delete product variant
router.delete("/:id", deleteVariant);

// Customer: Get available sizes and colors
router.get("/:product_id", getAvailableVariants);

module.exports = router;
