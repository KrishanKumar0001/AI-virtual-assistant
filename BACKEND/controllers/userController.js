// C:\AI\BACKEND\controllers\uploadController.js
import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";

dotenv.config();

// ✅ Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ✅ Upload to Cloudinary
export const uploadToCloudinary = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Convert buffer to Base64
    const fileBase64 = req.file.buffer.toString("base64");
    const dataURI = `data:${req.file.mimetype};base64,${fileBase64}`;

    // Upload directly from buffer using data URI
    const result = await cloudinary.uploader.upload(dataURI, {
      folder: "assistants",
    });

    res.status(200).json({
      message: "Upload successful",
      url: result.secure_url,
    });
  } catch (err) {
    console.error("❌ Cloudinary Upload Error:", err);
    res.status(500).json({
      message: "Upload failed",
      error: err.message,
    });
  }
};
