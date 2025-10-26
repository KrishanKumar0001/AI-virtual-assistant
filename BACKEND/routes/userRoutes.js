import express from "express";
import dotenv from "dotenv";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

dotenv.config();
const router = express.Router();

// ------------------ Mock Database ------------------ //
const users = []; // In real apps, use MongoDB

// ------------------ JWT Middleware ------------------ //
export const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Not authorized" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = users.find((u) => u.email === decoded.email);
    if (!user) return res.status(401).json({ message: "User not found" });
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ message: "Token invalid" });
  }
};

// ------------------ Cloudinary Config ------------------ //
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => ({
    folder: "assistant_dp",
    allowed_formats: ["jpg", "jpeg", "png"],
    public_id: `${Date.now()}-${file.originalname}`,
  }),
});

const upload = multer({ storage });

// ------------------ Auth Routes ------------------ //
router.post("/signup", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ message: "All fields required" });

  const userExists = users.find((u) => u.email === email);
  if (userExists) return res.status(400).json({ message: "User already exists" });

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = { id: Date.now().toString(), name, email, password: hashedPassword };
  users.push(user);

  const token = jwt.sign({ email: user.email }, process.env.JWT_SECRET, { expiresIn: "1d" });
  res.status(201).json({ token, user });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = users.find((u) => u.email === email);
  if (!user) return res.status(400).json({ message: "Invalid credentials" });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

  const token = jwt.sign({ email: user.email }, process.env.JWT_SECRET, { expiresIn: "1d" });
  res.json({ token, user });
});

// ------------------ Profile Route ------------------ //
router.get("/profile", protect, (req, res) => {
  res.json({ user: req.user });
});

// ------------------ Upload Route ------------------ //
router.post("/upload", protect, upload.single("image"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });
    res.status(200).json({ url: req.file.path }); // Cloudinary URL
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Upload failed", error: error.message });
  }
});

// ------------------ Update Assistant ------------------ //
router.put("/users/assistant/:id", protect, async (req, res) => {
  const { id } = req.params;
  const { assistantName, assistantDP } = req.body;

  try {
    const user = users.find((u) => u.id === id);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.assistantName = assistantName;
    user.assistantDP = assistantDP;

    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update assistant" });
  }
});

export default router;
