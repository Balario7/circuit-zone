import { Cart } from "../models/cart.model.js";
import { Product } from "../models/product.model.js";

// Reservation duration in minutes
const RESERVATION_DURATION_MINUTES = 15;

export const addToCart = async (req, res) => {
    try {
        const userId = req.userId;
        const { productId, quantity } = req.body;

        if (!productId || !quantity || quantity <= 0) {
            return res.status(400).json({ message: "Invalid product or quantity" });
        }

        const product = await Product.findById(productId);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        if (product.stockQuantity < quantity) {
            return res.status(400).json({ message: "Insufficient stock" });
        }

        let cart = await Cart.findOne({ user: userId });
        if (!cart) {
            cart = new Cart({ user: userId, items: [] });
        }

        const existingItemIndex = cart.items.findIndex(item => item.product.toString() === productId);

        // Reserve stock immediately (Locking)
        // We decrement the product stock so no one else can buy it.
        // If the user doesn't buy, we release it later.
        product.stockQuantity -= quantity;
        await product.save();

        const reservedUntil = new Date(Date.now() + RESERVATION_DURATION_MINUTES * 60 * 1000);

        if (existingItemIndex > -1) {
            // Update existing item
            cart.items[existingItemIndex].quantity += quantity;
            cart.items[existingItemIndex].reservedUntil = reservedUntil; // Refresh reservation
        } else {
            // Add new item
            cart.items.push({
                product: productId,
                quantity: quantity,
                name: product.name,
                price: product.price,
                image: product.image,
                reservedUntil: reservedUntil
            });
        }

        await cart.save();

        res.status(200).json({ message: "Added to cart", cart });
    } catch (error) {
        console.error("Error in addToCart:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const removeFromCart = async (req, res) => {
    try {
        const userId = req.userId;
        const { productId } = req.params;

        const cart = await Cart.findOne({ user: userId });
        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }

        const itemIndex = cart.items.findIndex(item => item.product.toString() === productId);
        if (itemIndex > -1) {
            const item = cart.items[itemIndex];

            // Release stock back to product
            const product = await Product.findById(productId);
            if (product) {
                product.stockQuantity += item.quantity;
                await product.save();
            }

            cart.items.splice(itemIndex, 1);
            await cart.save();
        }

        res.status(200).json({ message: "Removed from cart", cart });
    } catch (error) {
        console.error("Error in removeFromCart:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const updateCartItem = async (req, res) => {
    try {
        const userId = req.userId;
        const { productId } = req.params;
        const { quantity } = req.body; // New desired total quantity

        if (quantity <= 0) {
            // If quantity is 0 or less, better to call remove, but we can handle it here too or reject
            return res.status(400).json({ message: "Quantity must be greater than 0" });
        }

        const cart = await Cart.findOne({ user: userId });
        if (!cart) {
            return res.status(404).json({ message: "Cart not found" });
        }

        const itemIndex = cart.items.findIndex(item => item.product.toString() === productId);
        if (itemIndex === -1) {
            return res.status(404).json({ message: "Item not in cart" });
        }

        const item = cart.items[itemIndex];
        const currentQty = item.quantity;
        const diff = quantity - currentQty;

        const product = await Product.findById(productId);
        if (!product) {
            // If product deleted, remove from cart?
            cart.items.splice(itemIndex, 1);
            await cart.save();
            return res.status(404).json({ message: "Product no longer available" });
        }

        if (diff > 0) {
            // Increasing quantity, need more stock
            if (product.stockQuantity < diff) {
                return res.status(400).json({ message: "Insufficient stock for update" });
            }
            product.stockQuantity -= diff;
        } else if (diff < 0) {
            // Decreasing quantity, release stock
            product.stockQuantity += Math.abs(diff); // diff is negative
        }

        await product.save();

        item.quantity = quantity;
        item.reservedUntil = new Date(Date.now() + RESERVATION_DURATION_MINUTES * 60 * 1000); // Extension on update

        await cart.save();

        res.status(200).json({ message: "Cart updated", cart });
    } catch (error) {
        console.error("Error in updateCartItem:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const getCart = async (req, res) => {
    try {
        const userId = req.userId;
        const cart = await Cart.findOne({ user: userId });

        // return empty cart structure if null
        if (!cart) {
            return res.status(200).json({ items: [] });
        }

        res.status(200).json(cart);
    } catch (error) {
        console.error("Error in getCart:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
