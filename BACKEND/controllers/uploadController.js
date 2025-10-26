import cloudinary from "../config/cloudinary.js";
import streamifier from "streamifier";

export const uploadToCloudinary = (req, res) => {
  if (!req.file) return res.status(400).json({ message: "No file uploaded" });

  const stream = cloudinary.uploader.upload_stream(
    { folder: "assistants" },
    (error, result) => {
      if (error) return res.status(500).json({ message: error.message });
      res.status(200).json({ url: result.secure_url });
    }
  );

  // Send the file buffer to Cloudinary
  streamifier.createReadStream(req.file.buffer).pipe(stream);
};
