import express from "express";
import {
    getShipmentByTrackingNumber,
    getShipmentByOrderId,
    updateShipmentStatus,
    simulateShipmentProgress
} from "../controllers/shipment.controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";

const router = express.Router();

// Public route - track by tracking number
router.get("/track/:trackingNumber", getShipmentByTrackingNumber);

// Authenticated routes
router.get("/order/:orderId", verifyToken, getShipmentByOrderId);

// Admin routes (for now, just authenticated - can add role check later)
router.put("/:id/status", verifyToken, updateShipmentStatus);
router.post("/:id/simulate", verifyToken, simulateShipmentProgress);

export default router;
