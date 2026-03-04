import { Order } from "../models/order.model.js";
import { Seller } from "../models/seller.model.js";
import { Payout } from "../models/payout.model.js";
import { Product } from "../models/product.model.js";
import { User } from "../models/user.model.js";
import { Commission } from "../models/commission.model.js";

// Get Platform Overview (Total Orders, Revenue, Commission)
export const getPlatformOverview = async (req, res) => {
    try {
        const totalOrders = await Order.countDocuments({ paymentStatus: "SUCCESS" });

        const revenueResult = await Order.aggregate([
            { $match: { paymentStatus: "SUCCESS" } },
            { $group: { _id: null, totalRevenue: { $sum: "$totalAmount" } } }
        ]);
        const totalRevenue = revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

        const commissionResult = await Payout.aggregate([
            { $group: { _id: null, totalCommission: { $sum: "$commissionAmount" } } }
        ]);
        const totalCommission = commissionResult.length > 0 ? commissionResult[0].totalCommission : 0;

        const totalSellers = await Seller.countDocuments();
        const totalProducts = await Product.countDocuments();

        res.status(200).json({
            success: true,
            data: {
                totalOrders,
                totalRevenue,
                totalCommission,
                totalSellers,
                totalProducts
            }
        });
    } catch (error) {
        console.error("Error in getPlatformOverview:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// Get Top Sellers
export const getTopSellers = async (req, res) => {
    try {
        const topSellers = await Payout.aggregate([
            {
                $group: {
                    _id: "$seller",
                    totalCommission: { $sum: "$commissionAmount" },
                    totalSales: { $sum: "$orderAmount" },
                    orderCount: { $sum: 1 }
                }
            },
            { $sort: { totalSales: -1 } },
            { $limit: 10 },
            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "sellerInfo"
                }
            },
            { $unwind: "$sellerInfo" },
            {
                $lookup: {
                    from: "sellers",
                    localField: "_id",
                    foreignField: "user",
                    as: "storeInfo"
                }
            },
            { $unwind: "$storeInfo" },
            {
                $project: {
                    _id: 1,
                    name: "$sellerInfo.name",
                    email: "$sellerInfo.email",
                    storeName: "$storeInfo.storeName",
                    totalCommission: 1,
                    totalSales: 1,
                    orderCount: 1
                }
            }
        ]);

        res.status(200).json({ success: true, data: topSellers });
    } catch (error) {
        console.error("Error in getTopSellers:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// Get Top Products
export const getTopProducts = async (req, res) => {
    try {
        const topProducts = await Order.aggregate([
            { $match: { paymentStatus: "SUCCESS" } },
            { $unwind: "$items" },
            {
                $group: {
                    _id: "$items.product",
                    name: { $first: "$items.name" },
                    totalSold: { $sum: "$items.quantity" },
                    totalRevenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } }
                }
            },
            { $sort: { totalSold: -1 } },
            { $limit: 10 }
        ]);

        res.status(200).json({ success: true, data: topProducts });
    } catch (error) {
        console.error("Error in getTopProducts:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// Get Platform Stats (For Charts)
export const getPlatformStats = async (req, res) => {
    try {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const stats = await Order.aggregate([
            {
                $match: {
                    paymentStatus: "SUCCESS",
                    createdAt: { $gte: thirtyDaysAgo }
                }
            },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
                    revenue: { $sum: "$totalAmount" },
                    orders: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        res.status(200).json({ success: true, data: stats });
    } catch (error) {
        console.error("Error in getPlatformStats:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// Seller Management
export const getAllSellers = async (req, res) => {
    try {
        const { status } = req.query;
        const filter = status ? { approvalStatus: status } : {};

        const sellers = await Seller.find(filter)
            .populate("user", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({ success: true, data: sellers });
    } catch (error) {
        console.error("Error in getAllSellers:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

export const updateSellerStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!["pending", "approved", "rejected", "suspended"].includes(status)) {
            return res.status(400).json({ success: false, message: "Invalid status" });
        }

        const seller = await Seller.findByIdAndUpdate(
            id,
            { approvalStatus: status },
            { new: true }
        ).populate("user", "name email");

        if (!seller) {
            return res.status(404).json({ success: false, message: "Seller not found" });
        }

        res.status(200).json({ success: true, data: seller, message: `Seller status updated to ${status}` });
    } catch (error) {
        console.error("Error in updateSellerStatus:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// Commission Management
export const getCommissionSettings = async (req, res) => {
    try {
        let commission = await Commission.findOne();
        if (!commission) {
            // Create default if not exists
            commission = await Commission.create({
                percentage: 10,
                paymentGatewayFee: 2
            });
        }
        res.status(200).json({ success: true, data: commission });
    } catch (error) {
        console.error("Error in getCommissionSettings:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

export const updateCommissionSettings = async (req, res) => {
    try {
        const { percentage, paymentGatewayFee } = req.body;

        let commission = await Commission.findOne();
        if (commission) {
            commission.percentage = percentage !== undefined ? percentage : commission.percentage;
            commission.paymentGatewayFee = paymentGatewayFee !== undefined ? paymentGatewayFee : commission.paymentGatewayFee;
            commission.updatedBy = req.userId;
            await commission.save();
        } else {
            commission = await Commission.create({
                percentage,
                paymentGatewayFee,
                updatedBy: req.userId
            });
        }

        res.status(200).json({ success: true, data: commission, message: "Commission settings updated successfully" });
    } catch (error) {
        console.error("Error in updateCommissionSettings:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};
