import express from "express";
import { createProduct, getSellerProducts, getAllProducts, updateProduct, deleteProduct } from "../controllers/product.controller.js";
import { verifyToken, authorizeRoles } from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/", getAllProducts); // Public

// Protected Routes (Seller only)
router.post("/", verifyToken, authorizeRoles("seller"), createProduct);
router.get("/my-products", verifyToken, authorizeRoles("seller"), getSellerProducts);
router.put("/:id", verifyToken, authorizeRoles("seller"), updateProduct);
router.delete("/:id", verifyToken, authorizeRoles("seller"), deleteProduct);

export default router;
