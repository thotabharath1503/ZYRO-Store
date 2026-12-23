
const db = require("../config/db");

// Add a new product
const addProduct = async (req, res) => {
    try {
        const {
            name,
            description,
            price,
            stock,
            category_id,
            size,
            color,
            image_url
        } = req.body;

        if (!name || price === undefined || stock === undefined) {
            return res.status(400).json({
                success: false,
                message: "Name, price and stock are required"
            });
        }

        const [result] = await db.query(
            `INSERT INTO products
            (name, description, price, stock, category_id, size, color, image_url)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                name,
                description || null,
                price,
                stock,
                category_id || null,
                size || null,
                color || null,
                image_url || null
            ]
        );

        res.status(201).json({
            success: true,
            message: "Product added successfully",
            productId: result.insertId
        });

    } catch (error) {
        console.error("Add product error:", error.message);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Get all products
const getAllProducts = async (req, res) => {
    try {
        const [products] = await db.query(
            "SELECT * FROM products ORDER BY id DESC"
        );

        res.status(200).json({
            success: true,
            count: products.length,
            products: products
        });

    } catch (error) {
        console.error("Get products error:", error.message);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Get product by ID
const getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        const [products] = await db.query(
            "SELECT * FROM products WHERE id = ?",
            [id]
        );

        if (products.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            product: products[0]
        });

    } catch (error) {
        console.error("Get product by ID error:", error.message);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Update product
const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            name,
            description,
            price,
            stock,
            category_id,
            size,
            color,
            image_url
        } = req.body;

        if (!name || price === undefined || stock === undefined) {
            return res.status(400).json({
                success: false,
                message: "Name, price and stock are required"
            });
        }

        const [result] = await db.query(
            `UPDATE products
             SET name = ?, description = ?, price = ?,
                 stock = ?, category_id = ?, size = ?,
                 color = ?, image_url = ?
             WHERE id = ?`,
            [
                name,
                description || null,
                price,
                stock,
                category_id || null,
                size || null,
                color || null,
                image_url || null,
                id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product updated successfully"
        });

    } catch (error) {
        console.error("Update product error:", error.message);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Delete product
const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            "DELETE FROM products WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product deleted successfully"
        });

    } catch (error) {
        console.error("Delete product error:", error.message);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Export all functions
module.exports = {
    addProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct
};
