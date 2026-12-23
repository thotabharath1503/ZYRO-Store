
const db = require("../config/db");

// Admin: Add product variant
const addVariant = async (req, res) => {
    try {
        const { product_id, size, color, stock } = req.body;

        if (!product_id || !size || !color || stock === undefined) {
            return res.status(400).json({
                success: false,
                message: "Product ID, size, color and stock are required"
            });
        }

        if (!Number.isInteger(stock) || stock < 0) {
            return res.status(400).json({
                success: false,
                message: "Stock must be a non-negative integer"
            });
        }

        const [products] = await db.query(
            "SELECT id FROM products WHERE id = ?",
            [product_id]
        );

        if (products.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const [result] = await db.query(
            `INSERT INTO product_variants
            (product_id, size, color, stock)
            VALUES (?, ?, ?, ?)`,
            [product_id, size, color, stock]
        );

        res.status(201).json({
            success: true,
            message: "Product variant added successfully",
            variantId: result.insertId
        });

    } catch (error) {
        console.error("Add variant error:", error.message);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "This size and color variant already exists"
            });
        }

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Customer: Get available sizes and colors
const getAvailableVariants = async (req, res) => {
    try {
        const { product_id } = req.params;

        const [variants] = await db.query(
            `SELECT DISTINCT size, color
             FROM product_variants
             WHERE product_id = ? AND stock > 0
             ORDER BY size ASC`,
            [product_id]
        );

        res.status(200).json({
            success: true,
            count: variants.length,
            variants
        });

    } catch (error) {
        console.error("Get variants error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Admin: Update variant stock
const updateVariantStock = async (req, res) => {
    try {
        const { id } = req.params;
        const { stock } = req.body;

        if (!Number.isInteger(stock) || stock < 0) {
            return res.status(400).json({
                success: false,
                message: "Stock must be a non-negative integer"
            });
        }

        const [result] = await db.query(
            "UPDATE product_variants SET stock = ? WHERE id = ?",
            [stock, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Variant not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Variant stock updated successfully"
        });

    } catch (error) {
        console.error("Update variant stock error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Admin: Delete product variant
const deleteVariant = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            "DELETE FROM product_variants WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Variant not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product variant deleted successfully"
        });

    } catch (error) {
        console.error("Delete variant error:", error.message);

        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

module.exports = {
    addVariant,
    getAvailableVariants,
    updateVariantStock,
    deleteVariant
};
