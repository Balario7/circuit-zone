import { Seller } from "../models/seller.model.js";
import { User } from "../models/user.model.js";

export const registerSeller = async (req, res) => {
    try {
        const { storeName, description } = req.body;
        const userId = req.userId; // From verifyToken middleware

        if (!storeName || !description) {
            return res.status(400).json({ success: false, message: "Store name and description are required" });
        }

        const existingSeller = await Seller.findOne({ user: userId });
        if (existingSeller) {
            return res.status(400).json({ success: false, message: "User is already a seller" });
        }

        const existingStoreName = await Seller.findOne({ storeName });
        if (existingStoreName) {
            return res.status(400).json({ success: false, message: "Store name already taken" });
        }

        const newSeller = new Seller({
            user: userId,
            storeName,
            description
        });

        await newSeller.save();

        // Optionally upgrade user role to 'seller' if they were just a 'customer'
        // But the prompt says "Seller registration & approval".
        // Let's update the user role to 'seller' immediately strictly for now? 
        // Or keep them as 'customer' until approved?
        // Prompt says "Seller schema linked to User". doesn't specify approval flow logic depth.
        // I will update the user role to 'seller' so they can access seller routes immediately for this phase.

        await User.findByIdAndUpdate(userId, { role: "seller" });

        res.status(201).json({ success: true, message: "Seller profile created", seller: newSeller });

    } catch (error) {
        console.error("Error in registerSeller:", error.message);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

export const getSellerProfile = async (req, res) => {
    try {
        const seller = await Seller.findOne({ user: req.userId }).populate("user", "-password");
        if (!seller) {
            return res.status(404).json({ success: false, message: "Seller profile not found" });
        }
        res.status(200).json({ success: true, seller });
    } catch (error) {
        console.error("Error in getSellerProfile:", error.message);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};
