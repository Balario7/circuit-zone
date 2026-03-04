import express from "express";
import { verifyToken } from "../middleware/auth.middleware.js";
import { createOrder, getOrderById, getMyOrders } from "../controllers/order.controller.js";
import { processPayment } from "../controllers/payment.controller.js";

const router = express.Router();

router.post("/", verifyToken, createOrder);
router.get("/my-orders", verifyToken, getMyOrders);
router.get("/:id", verifyToken, getOrderById);
router.post("/:orderId/pay", verifyToken, processPayment);

export default router;
