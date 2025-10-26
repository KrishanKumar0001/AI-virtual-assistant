import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import geminiRoutes from "./routes/geminiRoutes.js";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

// For __dirname compatibility (ESM)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  try {
    await connectDB();
    console.log("✅ MongoDB connected successfully");

    // --- Middleware ---
    app.use(express.json());
    app.use(
      cors({
        origin: "http://localhost:5173",
        credentials: true,
      })
    );

    // --- Static (if you want to show image URLs) ---
    app.use("/uploads", express.static(path.join(__dirname, "uploads")));

    // --- Routes ---
    app.use("/api/auth", authRoutes);
    app.use("/api/upload", uploadRoutes);
    app.use("/api/gemini", geminiRoutes);

    // Default route
    app.get("/", (req, res) => res.send("🚀 Nova AI Server is running!"));

    // --- Error Handling ---
    app.use((err, req, res, next) => {
      console.error("🔥 Global Error:", err.stack);
      res.status(err.status || 500).json({
        message: "Server Error",
        error: err.message,
      });
    });

    app.use((req, res) => res.status(404).json({ message: "Route not found" }));

    app.listen(PORT, () => console.log(`🚀 Server listening on port ${PORT}`));
  } catch (err) {
    console.error("❌ Fatal Startup Error:", err.message);
    process.exit(1);
  }
}

startServer();
