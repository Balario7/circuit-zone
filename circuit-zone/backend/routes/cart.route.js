import express from "express";
import { addToCart, getCart, removeFromCart, updateCartItem } from "../controllers/cart.controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";

const router = express.Router();

// All cart routes require authentication
router.use(verifyToken);

router.post("/", addToCart);
router.get("/", getCart);
router.put("/:productId", updateCartItem);
router.delete("/:productId", removeFromCart);

export default router;
