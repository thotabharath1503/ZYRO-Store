const express = require("express");
const router = express.Router();

const {
    addCategory,
    getAllCategories
} = require("../controllers/categoryController");

// Add category
router.post("/", addCategory);

// Get all categories
router.get("/", getAllCategories);

module.exports = router;