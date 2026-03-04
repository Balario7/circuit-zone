import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import cookieParser from "cookie-parser";
import cors from "cors";

import authRoutes from "./routes/auth.route.js";
import sellerRoutes from "./routes/seller.route.js";
import productRoutes from "./routes/product.route.js";
import cartRoutes from "./routes/cart.route.js";
import orderRoutes from "./routes/order.route.js";
import shipmentRoutes from "./routes/shipment.routes.js";
import payoutRoutes from "./routes/payout.route.js";
import returnRoutes from "./routes/return.routes.js";
import adminRoutes from "./routes/admin.route.js";
import searchRoutes from "./routes/search.route.js";
import { connectDB } from "./config/db.js";
import { Cart } from "./models/cart.model.js";
import { Product } from "./models/product.model.js";
import { errorHandler } from "./middleware/error.middleware.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(cookieParser());

// Request logger
app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
        const duration = Date.now() - start;
        console.log(`${req.method} ${req.url} - ${res.statusCode} (${duration}ms)`);
    });
    next();
});

app.use(cors({
    origin: [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174"
    ],
    credentials: true,
    optionsSuccessStatus: 200
}));

app.use("/api/auth", authRoutes);
app.use("/api/seller", sellerRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/shipments", shipmentRoutes);
app.use("/api/payouts", payoutRoutes);
app.use("/api/returns", returnRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/search", searchRoutes);

app.get("/", (req, res) => {
    res.send("Circuit-Zone API is running");
});

app.use(errorHandler);

// Periodic cleanup of expired cart items (every 1 minute)
setInterval(async () => {
    try {
        const now = new Date();
        // Find carts with at least one expired item
        const carts = await Cart.find({ "items.reservedUntil": { $lt: now } });

        for (const cart of carts) {
            const expiredItems = cart.items.filter(item => item.reservedUntil < now);

            for (const item of expiredItems) {
                // Return stock to product
                const product = await Product.findById(item.product);
                if (product) {
                    product.stockQuantity += item.quantity;
                    await product.save();
                    console.log(`Restored ${item.quantity} stock for ${product.name} (Expired)`);
                }
            }

            // Remove expired items from cart
            cart.items = cart.items.filter(item => item.reservedUntil >= now);
            await cart.save();
        }
    } catch (error) {
        console.error("Error in inventory cleanup job:", error);
    }
}, 60 * 1000);

app.listen(PORT, () => {
    connectDB();
    console.log(`Server running on port ${PORT}`);
});
