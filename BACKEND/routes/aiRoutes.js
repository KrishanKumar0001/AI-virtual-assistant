import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { getAIResponse } from "../controllers/aiController.js";

const router = express.Router();

// ✅ Protected route
router.post("/ask", protect, getAIResponse);

export default router;
