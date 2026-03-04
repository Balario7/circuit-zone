import { Order } from "../models/order.model.js";
import { Product } from "../models/product.model.js";
import { createShipment } from "./shipment.controller.js";
import { processOrderPayout } from "./payout.controller.js";

// Mock Payment Gateway Logic
export const processPayment = async (req, res) => {
    try {
        const { orderId } = req.params;
        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        if (order.status !== 'PENDING_PAYMENT') {
            return res.status(400).json({ message: "Order is not in pending payment state" });
        }

        // Simulate Random Outcome
        // 70% SUCCESS, 20% FAILED, 10% PENDING
        const rand = Math.random();
        let outcome = 'PENDING';

        if (rand < 0.7) {
            outcome = 'SUCCESS';
        } else if (rand < 0.9) {
            outcome = 'FAILED';
        } else {
            outcome = 'PENDING';
        }

        // Override for testing if provided in body (optional, good for dev)
        if (req.body.outcome) {
            outcome = req.body.outcome;
        }

        if (outcome === 'SUCCESS') {
            order.paymentStatus = 'SUCCESS';
            order.status = 'CONFIRMED';
            order.invoiceDate = new Date();
            order.invoiceNumber = `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

            // Stock was already deducted when adding to Cart.
            // Confirmation just makes it permanent (which it effectively is unless we release it).
            // No inventory action needed here assuming cart reservation logic works.

            await order.save();

            // Create shipment for the confirmed order
            try {
                await createShipment(order._id);
            } catch (shipmentError) {
                console.error("Error creating shipment:", shipmentError);
                // Continue even if shipment creation fails - order is still confirmed
            }


            // Process Payouts
            try {
                await processOrderPayout(order._id);
            } catch (payoutError) {
                console.error("Error processing payout:", payoutError);
            }

            return res.status(200).json({ message: "Payment Successful", status: 'SUCCESS', order });

        } else if (outcome === 'FAILED') {
            order.paymentStatus = 'FAILED';
            order.status = 'CANCELLED';

            // RELEASE INVENTORY
            for (const item of order.items) {
                const product = await Product.findById(item.product);
                if (product) {
                    product.stockQuantity += item.quantity;
                    await product.save();
                }
            }

            await order.save();
            return res.status(200).json({ message: "Payment Failed", status: 'FAILED', order });

        } else {
            // PENDING
            order.paymentStatus = 'PENDING';
            await order.save();
            return res.status(200).json({ message: "Payment Pending", status: 'PENDING', order });
        }

    } catch (error) {
        console.error("Error processing payment:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
