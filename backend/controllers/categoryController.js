const db = require("../config/db");

// Add a new category
const addCategory = async (req, res) => {
    try {
        const { name, description } = req.body;

        if (!name) {
            return res.status(400).json({
                success: false,
                message: "Category name is required"
            });
        }

        const [existing] = await db.query(
            "SELECT id FROM categories WHERE name = ?",
            [name]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Category already exists"
            });
        }

        const [result] = await db.query(
            "INSERT INTO categories (name, description) VALUES (?, ?)",
            [name, description || null]
        );

        res.status(201).json({
            success: true,
            message: "Category added successfully",
            categoryId: result.insertId
        });

    } catch (error) {
        console.error("Add category error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Get all categories
const getAllCategories = async (req, res) => {
    try {
        const [categories] = await db.query(
            "SELECT * FROM categories ORDER BY id ASC"
        );

        res.status(200).json({
            success: true,
            count: categories.length,
            categories: categories
        });

    } catch (error) {
        console.error("Get categories error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

module.exports = {
    addCategory,
    getAllCategories
};