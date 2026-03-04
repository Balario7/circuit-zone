import express from "express";
import { verifyToken, authorizeRoles } from "../middleware/auth.middleware.js";
import {
    createReturnRequest,
    progressReturnStatus,
    getMyReturnRequests
} from "../controllers/return.controller.js";

const router = express.Router();

router.post("/request", verifyToken, createReturnRequest);
router.get("/my-requests", verifyToken, getMyReturnRequests);
router.put("/progress/:requestId", verifyToken, authorizeRoles("admin"), progressReturnStatus);

export default router;
