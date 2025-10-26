import express from "express";
import multer from "multer";
import { uploadToCloudinary } from "../controllers/uploadController.js";

const router = express.Router();

// Multer config: memory storage (for Cloudinary streaming)
const storage = multer.memoryStorage();
const upload = multer({ storage });

// POST /api/upload
// Field name must match 'image' from frontend
router.post("/upload", upload.single("image"), uploadToCloudinary);

export default router;
