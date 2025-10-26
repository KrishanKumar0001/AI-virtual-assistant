import express from "express";
import { respondToPrompt } from "../controllers/geminiController.js";

const router = express.Router();

// POST /api/gemini
router.post("/", respondToPrompt);

export default router;
