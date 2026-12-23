
const db = require("../config/db");

// Add product to cart
const addToCart = async (req, res) => {
    try {
        const user_id = req.user.id;
        const { product_id, variant_id, quantity } = req.body;

        if (!product_id || !variant_id || !Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Product ID, variant ID and valid quantity are required"
            });
        }

        // Check whether variant belongs to the selected product
        const [variants] = await db.query(
            `SELECT id, stock FROM product_variants
             WHERE id = ? AND product_id = ?`,
            [variant_id, product_id]
        );

        if (variants.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Product variant not found"
            });
        }

        if (variants[0].stock < quantity) {
            return res.status(400).json({
                success: false,
                message: "Requested quantity is not available"
            });
        }

        // Check whether this variant is already in user's cart
        const [existingItems] = await db.query(
            `SELECT id, quantity FROM cart
             WHERE user_id = ? AND product_id = ? AND variant_id = ?`,
            [user_id, product_id, variant_id]
        );

        if (existingItems.length > 0) {
            const newQuantity = existingItems[0].quantity + quantity;

            if (newQuantity > variants[0].stock) {
                return res.status(400).json({
                    success: false,
                    message: "Requested quantity exceeds available stock"
                });
            }

            await db.query(
                "UPDATE cart SET quantity = ? WHERE id = ? AND user_id = ?",
                [newQuantity, existingItems[0].id, user_id]
            );
        } else {
            await db.query(
                `INSERT INTO cart (user_id, product_id, variant_id, quantity)
                 VALUES (?, ?, ?, ?)`,
                [user_id, product_id, variant_id, quantity]
            );
        }

        res.status(200).json({
            success: true,
            message: "Product added to cart successfully"
        });

    } catch (error) {
        console.error("Add to cart error:", error.message);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Get logged-in user's cart
const getCart = async (req, res) => {
    try {
        const user_id = req.user.id;

        const [items] = await db.query(
            `SELECT
                cart.id AS cart_item_id,
                products.id AS product_id,
                products.name,
                products.price,
                products.image_url,
                product_variants.id AS variant_id,
                product_variants.size,
                product_variants.color,
                cart.quantity
             FROM cart
             JOIN products ON cart.product_id = products.id
             JOIN product_variants ON cart.variant_id = product_variants.id
             WHERE cart.user_id = ?
             ORDER BY cart.id DESC`,
            [user_id]
        );

        res.status(200).json({
            success: true,
            count: items.length,
            items
        });

    } catch (error) {
        console.error("Get cart error:", error.message);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Update cart item quantity
const updateCartItem = async (req, res) => {
    try {
        const user_id = req.user.id;
        const { id } = req.params;
        const { quantity } = req.body;

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                success: false,
                message: "Quantity must be at least 1"
            });
        }

        const [items] = await db.query(
            `SELECT cart.id, product_variants.stock
             FROM cart
             JOIN product_variants
             ON cart.variant_id = product_variants.id
             WHERE cart.id = ? AND cart.user_id = ?`,
            [id, user_id]
        );

        if (items.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found"
            });
        }

        if (quantity > items[0].stock) {
            return res.status(400).json({
                success: false,
                message: "Requested quantity is not available"
            });
        }

        await db.query(
            "UPDATE cart SET quantity = ? WHERE id = ? AND user_id = ?",
            [quantity, id, user_id]
        );

        res.status(200).json({
            success: true,
            message: "Cart quantity updated successfully"
        });

    } catch (error) {
        console.error("Update cart error:", error.message);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

// Remove item from cart
const removeCartItem = async (req, res) => {
    try {
        const user_id = req.user.id;
        const { id } = req.params;

        const [result] = await db.query(
            "DELETE FROM cart WHERE id = ? AND user_id = ?",
            [id, user_id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Item removed from cart successfully"
        });

    } catch (error) {
        console.error("Remove cart item error:", error.message);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

module.exports = {
    addToCart,
    getCart,
    updateCartItem,
    removeCartItem
};
