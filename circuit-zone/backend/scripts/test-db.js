
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const testConnection = async () => {
    try {
        console.log("Attempting to connect to MongoDB...");
        await mongoose.connect(process.env.MONGO_URI);
        console.log("✅ MongoDB Connection Successful!");
        process.exit(0);
    } catch (error) {
        console.error("❌ MongoDB Connection Failed:");
        console.error(error.message);
        process.exit(1);
    }
};

testConnection();
