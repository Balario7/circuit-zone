import { Payout } from "../models/payout.model.js";
import { Seller } from "../models/seller.model.js";
import { Commission } from "../models/commission.model.js";
import { Order } from "../models/order.model.js";

// Helper to calculate payout for an order
export const processOrderPayout = async (orderId) => {
    try {
        const order = await Order.findById(orderId).populate("items.product");
        if (!order) throw new Error("Order not found");

        const commissionConfig = await Commission.findOne().sort({ createdAt: -1 }) || { percentage: 10, paymentGatewayFee: 2 };

        // Group items by seller
        const sellerEarnings = {};

        for (const item of order.items) {
            const sellerId = item.product.seller;
            if (!sellerEarnings[sellerId]) {
                sellerEarnings[sellerId] = 0;
            }
            sellerEarnings[sellerId] += item.price * item.quantity;
        }

        for (const [sellerId, amount] of Object.entries(sellerEarnings)) {
            const commissionAmount = (amount * commissionConfig.percentage) / 100;
            const gatewayFeeAmount = (amount * commissionConfig.paymentGatewayFee) / 100;
            const earning = amount - commissionAmount - gatewayFeeAmount;

            const payout = new Payout({
                seller: sellerId,
                order: orderId,
                orderAmount: amount,
                commissionAmount,
                gatewayFeeAmount,
                sellerEarning: earning,
                status: "on_hold"
            });

            await payout.save();

            // Update seller pending balance
            await Seller.findOneAndUpdate(
                { user: sellerId },
                { $inc: { pendingBalance: earning } }
            );
        }
    } catch (error) {
        console.error("Error processing payout:", error);
    }
};

// Release funds after delivery + return window
export const releasePayoutFunds = async (shipment) => {
    try {
        const orderId = shipment.order;
        const payouts = await Payout.find({ order: orderId, status: "on_hold" });

        const returnWindowDays = 7; // Mock return window
        const releaseDate = new Date(shipment.deliveredAt);
        releaseDate.setDate(releaseDate.getDate() + returnWindowDays);

        for (const payout of payouts) {
            payout.status = "pending"; // Waiting for release date
            payout.releaseDate = releaseDate;
            await payout.save();
        }
    } catch (error) {
        console.error("Error releasing funds:", error);
    }
};

// Background task or triggered check to move pending to available
export const finalizePayouts = async (req, res) => {
    try {
        const now = new Date();
        const releasablePayouts = await Payout.find({
            status: "pending",
            releaseDate: { $lte: now }
        });

        for (const payout of releasablePayouts) {
            payout.status = "available";
            payout.payoutDate = now;
            await payout.save();

            // Move from pending to wallet
            await Seller.findOneAndUpdate(
                { user: payout.seller },
                {
                    $inc: {
                        pendingBalance: -payout.sellerEarning,
                        walletBalance: payout.sellerEarning
                    }
                }
            );
        }

        if (res) {
            res.status(200).json({
                success: true,
                message: `${releasablePayouts.length} payouts finalized.`
            });
        }
    } catch (error) {
        if (res) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
};

// Seller Earnings API
export const getSellerEarnings = async (req, res) => {
    try {
        const seller = await Seller.findOne({ user: req.userId });

        // If no seller profile exists, treat as zero balance instead of erroring
        const earnings = {
            walletBalance: seller ? seller.walletBalance : 0,
            pendingBalance: seller ? seller.pendingBalance : 0
        };

        const payouts = await Payout.find({ seller: req.userId })
            .populate("order", "invoiceNumber createdAt")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            earnings,
            payouts
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Admin Commission Config
export const updateCommissionConfig = async (req, res) => {
    try {
        const { percentage, paymentGatewayFee } = req.body;
        const config = new Commission({
            percentage,
            paymentGatewayFee,
            updatedBy: req.userId
        });
        await config.save();
        res.status(200).json({ success: true, message: "Commission config updated", config });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getCommissionConfig = async (req, res) => {
    try {
        const config = await Commission.findOne().sort({ createdAt: -1 });
        res.status(200).json({ success: true, config });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
