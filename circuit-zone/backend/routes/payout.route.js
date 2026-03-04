import express from "express";
import { verifyToken, authorizeRoles } from "../middleware/auth.middleware.js";
import {
    getSellerEarnings,
    updateCommissionConfig,
    getCommissionConfig,
    finalizePayouts
} from "../controllers/payout.controller.js";

const router = express.Router();

// Seller Routes
router.get("/earnings", verifyToken, authorizeRoles("seller"), getSellerEarnings);

// Admin Routes
router.get("/commission", verifyToken, authorizeRoles("admin"), getCommissionConfig);
router.post("/commission", verifyToken, authorizeRoles("admin"), updateCommissionConfig);
router.post("/finalize", verifyToken, authorizeRoles("admin"), finalizePayouts);

export default router;
