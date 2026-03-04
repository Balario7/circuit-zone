import { ReturnRequest } from "../models/return.model.js";
import { Order } from "../models/order.model.js";
import { Shipment } from "../models/shipment.model.js";
import { Product } from "../models/product.model.js";
import { Seller } from "../models/seller.model.js";
import { Payout } from "../models/payout.model.js";

// Create Return Request
export const createReturnRequest = async (req, res) => {
    try {
        const { orderId, reason, items } = req.body;
        const userId = req.userId;

        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }

        if (order.user.toString() !== userId) {
            return res.status(403).json({ success: false, message: "Unauthorized return request" });
        }

        // Check eligibility - Order must be delivered and within 7 days
        const shipment = await Shipment.findOne({ order: orderId });
        if (!shipment || shipment.status !== 'DELIVERED') {
            return res.status(400).json({ success: false, message: "Only delivered orders can be returned" });
        }

        const deliveredAt = shipment.deliveredAt;
        const now = new Date();
        const diffInDays = Math.ceil((now - deliveredAt) / (1000 * 60 * 60 * 24));

        if (diffInDays > 7) {
            return res.status(400).json({ success: false, message: "Return window (7 days) has expired" });
        }

        // Calculate refund amount for specific items or full order
        let totalRefund = 0;
        const returnItems = [];

        if (items && items.length > 0) {
            for (const item of items) {
                const orderItem = order.items.find(i => i.product.toString() === item.productId);
                if (!orderItem) {
                    return res.status(400).json({ success: false, message: `Product ${item.productId} not found in order` });
                }
                totalRefund += orderItem.price * item.quantity;
                returnItems.push({
                    product: orderItem.product,
                    quantity: item.quantity,
                    price: orderItem.price
                });
            }
        } else {
            // Full order return
            totalRefund = order.totalAmount;
            order.items.forEach(item => {
                returnItems.push({
                    product: item.product,
                    quantity: item.quantity,
                    price: item.price
                });
            });
        }

        const returnRequest = new ReturnRequest({
            order: orderId,
            user: userId,
            reason,
            items: returnItems,
            refundAmount: totalRefund,
            status: 'PENDING',
            returnAddress: order.shippingAddress // Simplified for now
        });

        await returnRequest.save();

        // Update order status
        order.status = 'RETURN_REQUESTED';
        await order.save();

        res.status(201).json({
            success: true,
            message: "Return request submitted successfully",
            returnRequest
        });

    } catch (error) {
        console.error("Error in createReturnRequest:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Simulate Return Progress (Admin/Logistics Mock)
export const progressReturnStatus = async (req, res) => {
    try {
        const { requestId } = req.params;
        const returnRequest = await ReturnRequest.findById(requestId);

        if (!returnRequest) {
            return res.status(404).json({ success: false, message: "Return request not found" });
        }

        const statusFlow = ['PENDING', 'APPROVED', 'PICKED_UP', 'IN_TRANSIT', 'RECEIVED', 'REFUNDED'];
        const currentIndex = statusFlow.indexOf(returnRequest.status);

        if (currentIndex === -1 || currentIndex === statusFlow.length - 1) {
            return res.status(400).json({ success: false, message: "Invalid or final status" });
        }

        const nextStatus = statusFlow[currentIndex + 1];
        returnRequest.status = nextStatus;

        if (nextStatus === 'REFUNDED') {
            await finalizeRefund(returnRequest);
        }

        await returnRequest.save();

        res.status(200).json({
            success: true,
            message: `Return status updated to ${nextStatus}`,
            returnRequest
        });

    } catch (error) {
        console.error("Error in progressReturnStatus:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Internal Helper: Process Refund and Restock
const finalizeRefund = async (returnRequest) => {
    try {
        // 1. Restock items
        for (const item of returnRequest.items) {
            await Product.findByIdAndUpdate(item.product, {
                $inc: { stockQuantity: item.quantity }
            });
        }

        // 2. Adjust Seller Balances
        // Find corresponding payouts
        const payouts = await Payout.find({ order: returnRequest.order });

        for (const payout of payouts) {
            // Calculate refund deduction for this seller
            // In a real system, we'd match items to sellers. 
            // Here, we simplify: if it's the right seller, we reverse the earning.

            // Find items belonging to this seller in the return request
            const sellerItems = await Product.find({ _id: { $in: returnRequest.items.map(i => i.product) }, seller: payout.seller });

            if (sellerItems.length > 0) {
                // Deduct from seller balance
                // If status is 'on_hold' or 'pending', deduct from pendingBalance
                // If status is 'available', deduct from walletBalance

                const deduction = payout.sellerEarning; // Full reversal for simplified logic

                if (payout.status === 'available') {
                    await Seller.findOneAndUpdate({ user: payout.seller }, { $inc: { walletBalance: -deduction } });
                } else {
                    await Seller.findOneAndUpdate({ user: payout.seller }, { $inc: { pendingBalance: -deduction } });
                }

                payout.status = 'refunded';
                await payout.save();
            }
        }

        // 3. Update Order status
        await Order.findByIdAndUpdate(returnRequest.order, { status: 'RETURNED' });

    } catch (error) {
        throw error;
    }
};

// Get Return Requests for User
export const getMyReturnRequests = async (req, res) => {
    try {
        const requests = await ReturnRequest.find({ user: req.userId }).populate("order", "invoiceNumber");
        res.status(200).json({ success: true, requests });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
