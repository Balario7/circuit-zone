import { Shipment } from "../models/shipment.model.js";
import { Order } from "../models/order.model.js";
import { releasePayoutFunds } from "./payout.controller.js";

// Create shipment (called internally when order is confirmed)
export const createShipment = async (orderId) => {
    try {
        const order = await Order.findById(orderId);
        if (!order) {
            throw new Error("Order not found");
        }

        // Calculate estimated delivery (5-7 days from now)
        const estimatedDays = Math.floor(Math.random() * 3) + 5; // 5-7 days
        const estimatedDelivery = new Date();
        estimatedDelivery.setDate(estimatedDelivery.getDate() + estimatedDays);

        const shipment = new Shipment({
            order: orderId,
            estimatedDelivery,
            statusHistory: [{
                status: 'READY_FOR_PICKUP',
                location: 'Warehouse - Processing Center',
                timestamp: new Date(),
                note: 'Order confirmed and ready for pickup'
            }]
        });

        await shipment.save();
        return shipment;
    } catch (error) {
        throw error;
    }
};

// Get shipment by tracking number (public)
export const getShipmentByTrackingNumber = async (req, res) => {
    try {
        const { trackingNumber } = req.params;

        const shipment = await Shipment.findOne({ trackingNumber })
            .populate({
                path: 'order',
                select: 'items totalAmount shippingAddress status',
                populate: {
                    path: 'items.product',
                    select: 'name image'
                }
            });

        if (!shipment) {
            return res.status(404).json({
                success: false,
                message: "Shipment not found"
            });
        }

        res.status(200).json({
            success: true,
            shipment
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get shipment by order ID (authenticated)
export const getShipmentByOrderId = async (req, res) => {
    try {
        const { orderId } = req.params;

        const shipment = await Shipment.findOne({ order: orderId })
            .populate({
                path: 'order',
                select: 'items totalAmount shippingAddress status'
            });

        if (!shipment) {
            return res.status(404).json({
                success: false,
                message: "Shipment not found for this order"
            });
        }

        res.status(200).json({
            success: true,
            shipment
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update shipment status (admin only)
export const updateShipmentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, location, note } = req.body;

        const shipment = await Shipment.findById(id);
        if (!shipment) {
            return res.status(404).json({
                success: false,
                message: "Shipment not found"
            });
        }

        // Update status
        shipment.status = status;
        if (location) {
            shipment.currentLocation = location;
        }

        // Add to status history
        shipment.statusHistory.push({
            status,
            location: location || shipment.currentLocation,
            timestamp: new Date(),
            note: note || `Status updated to ${status}`
        });

        // If delivered, set deliveredAt
        if (status === 'DELIVERED') {
            shipment.deliveredAt = new Date();
            // Release payouts
            try {
                await releasePayoutFunds(shipment);
            } catch (payoutError) {
                console.error("Error releasing payout:", payoutError);
            }
        }

        await shipment.save();

        res.status(200).json({
            success: true,
            message: "Shipment status updated successfully",
            shipment
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Simulate shipment progress (mock logistics partner)
export const simulateShipmentProgress = async (req, res) => {
    try {
        const { id } = req.params;

        const shipment = await Shipment.findById(id);
        if (!shipment) {
            return res.status(404).json({
                success: false,
                message: "Shipment not found"
            });
        }

        const statusFlow = [
            'READY_FOR_PICKUP',
            'PICKED_UP',
            'IN_TRANSIT',
            'OUT_FOR_DELIVERY',
            'DELIVERED'
        ];

        const currentIndex = statusFlow.indexOf(shipment.status);

        if (currentIndex === -1 || currentIndex === statusFlow.length - 1) {
            return res.status(400).json({
                success: false,
                message: "Shipment is already delivered or in invalid state"
            });
        }

        const nextStatus = statusFlow[currentIndex + 1];

        // Mock locations for each status
        const locationMap = {
            'PICKED_UP': 'Local Distribution Center',
            'IN_TRANSIT': 'Regional Hub - In Transit',
            'OUT_FOR_DELIVERY': 'Local Delivery Station',
            'DELIVERED': 'Delivered to Customer'
        };

        shipment.status = nextStatus;
        shipment.currentLocation = locationMap[nextStatus] || shipment.currentLocation;

        shipment.statusHistory.push({
            status: nextStatus,
            location: shipment.currentLocation,
            timestamp: new Date(),
            note: `Shipment ${nextStatus.toLowerCase().replace(/_/g, ' ')}`
        });

        if (nextStatus === 'DELIVERED') {
            shipment.deliveredAt = new Date();
            // Release payouts
            try {
                await releasePayoutFunds(shipment);
            } catch (payoutError) {
                console.error("Error releasing payout:", payoutError);
            }
        }

        await shipment.save();

        res.status(200).json({
            success: true,
            message: `Shipment progressed to ${nextStatus}`,
            shipment
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
