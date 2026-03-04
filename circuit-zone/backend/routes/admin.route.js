import express from "express";
import {
    getPlatformOverview,
    getTopSellers,
    getTopProducts,
    getPlatformStats,
    getAllSellers,
    updateSellerStatus,
    getCommissionSettings,
    updateCommissionSettings
} from "../controllers/admin.controller.js";
import { verifyToken, authorizeRoles } from "../middleware/auth.middleware.js";

const router = express.Router();

// Apply protection to all routes
router.use(verifyToken);
router.use(authorizeRoles("admin"));

// Analytics
router.get("/overview", getPlatformOverview);
router.get("/top-sellers", getTopSellers);
router.get("/top-products", getTopProducts);
router.get("/stats", getPlatformStats);

// Seller Management
router.get("/sellers", getAllSellers);
router.patch("/sellers/:id/status", updateSellerStatus);

// Commission Management
router.get("/commission", getCommissionSettings);
router.put("/commission", updateCommissionSettings);

export default router;
