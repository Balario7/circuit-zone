import { Product } from "../models/product.model.js";
import { Seller } from "../models/seller.model.js";
import { User } from "../models/user.model.js";

export const globalSearch = async (req, res) => {
    try {
        const { q } = req.query;
        const userId = req.userId;
        const role = req.userRole;

        if (!q) {
            return res.status(400).json({ success: false, message: "Search query is required" });
        }

        let results = {
            products: [],
            sellers: []
        };

        const searchRegex = new RegExp(q, 'i');

        if (role === "customer") {
            // Customers: Products (active) + Sellers (approved)
            const products = await Product.find({
                $or: [
                    { name: searchRegex },
                    { brand: searchRegex },
                    { category: searchRegex },
                    { description: searchRegex }
                ],
                stockQuantity: { $gt: 0 }
            }).populate("seller", "storeName");

            const sellers = await Seller.find({
                storeName: searchRegex,
                approvalStatus: "approved"
            });

            results.products = products;
            results.sellers = sellers;

        } else if (role === "seller") {
            // Sellers: Own products only
            const sellerProfile = await Seller.findOne({ user: userId });
            if (!sellerProfile) {
                return res.status(404).json({ success: false, message: "Seller profile not found" });
            }

            const products = await Product.find({
                seller: sellerProfile._id,
                $or: [
                    { name: searchRegex },
                    { brand: searchRegex },
                    { category: searchRegex }
                ]
            });
            results.products = products;

        } else if (role === "admin") {
            // Admins: Sellers only (Name, Shop Name, Email)
            // Need to find users who are sellers and match name/email, or sellers matching shop name
            const matchingUsers = await User.find({
                role: "seller",
                $or: [
                    { name: searchRegex },
                    { email: searchRegex }
                ]
            }).select("_id");

            const matchingUserIds = matchingUsers.map(u => u._id);

            const sellers = await Seller.find({
                $or: [
                    { storeName: searchRegex },
                    { user: { $in: matchingUserIds } }
                ]
            }).populate("user", "name email");

            results.sellers = sellers;
        }

        res.status(200).json({
            success: true,
            results
        });

    } catch (error) {
        console.error("Search error:", error);
        res.status(500).json({ success: false, message: "Server error during search" });
    }
};
