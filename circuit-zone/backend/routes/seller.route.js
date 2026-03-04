import express from "express";
import { registerSeller, getSellerProfile } from "../controllers/seller.controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/register", verifyToken, registerSeller);
router.get("/profile", verifyToken, getSellerProfile);

export default router;
