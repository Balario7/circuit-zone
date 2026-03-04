import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import { User } from "./models/user.model.js";
import { Seller } from "./models/seller.model.js";
import { Product } from "./models/product.model.js";
import { Commission } from "./models/commission.model.js";

dotenv.config();

const users = [
    {
        name: "Admin User",
        email: "admin@circuitzone.com",
        password: "admin@circuitzone",
        role: "admin"
    },
    {
        name: "Test Seller",
        email: "seller@test.com",
        password: "password123",
        role: "seller"
    },
    {
        name: "Test Customer",
        email: "customer@test.com",
        password: "password123",
        role: "customer"
    }
];

const products = [
    {
        name: "Circuit Master Pro",
        brand: "ElectroKit",
        category: "IC",
        description: "Professional grade integrated circuit for high-performance applications.",
        price: 49.99,
        stockQuantity: 100
    },
    {
        name: "VoltGuard Multi-meter",
        brand: "SafeTech",
        category: "Instruments",
        description: "Accurate and durable multimeter for all your testing needs.",
        price: 35.00,
        stockQuantity: 50
    },
    {
        name: "Solder Station X1",
        brand: "HeatPro",
        category: "Tools",
        description: "Lead-free soldering station with adjustable temperature.",
        price: 120.00,
        stockQuantity: 20
    }
];

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/circuit-zone");
        console.log("Connected to MongoDB for seeding...");

        // Clear existing data
        await User.deleteMany({});
        await Seller.deleteMany({});
        await Product.deleteMany({});
        await Commission.deleteMany({});
        console.log("Cleared existing data.");

        // Create Users
        const createdUsers = [];
        for (const u of users) {
            const hashedPassword = await bcrypt.hash(u.password, 10);
            const user = await User.create({ ...u, password: hashedPassword });
            createdUsers.push(user);
        }
        console.log("Users created.");

        // Setup Seller Profile
        const sellerUser = createdUsers.find(u => u.role === 'seller');
        const seller = await Seller.create({
            user: sellerUser._id,
            storeName: "Circuit Zone Official",
            description: "Providing high-quality electronic components since 2023.",
            walletBalance: 0,
            pendingBalance: 0
        });
        console.log("Seller profile created.");

        // Create Products for the seller
        for (const p of products) {
            await Product.create({ ...p, seller: seller._id });
        }
        console.log("Products created.");

        // Initial Commission Config
        await Commission.create({
            category: "Default",
            percentage: 5
        });
        console.log("Default commission config created.");

        console.log("Seeding complete!");
        process.exit();
    } catch (error) {
        console.error("Error seeding database:", error);
        process.exit(1);
    }
};

seedDB();
