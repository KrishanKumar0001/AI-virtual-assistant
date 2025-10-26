import { uploadFilePath } from "../middleware/uploadMiddleware.js";

const uploadLocalFile = async (req, res) => {
  try {
    const localPath = "uploads/temp.png"; // local file path
    const uploaded = await uploadFilePath(localPath);
    res.json({ message: "Uploaded!", url: uploaded.url });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
