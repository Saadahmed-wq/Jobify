import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import connectDB from "./config/db.js";
import jobRoutes from "./routes/jobRoutes.js";

// Get __dirname equivalent in ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from backend/.env (works from any cwd)
dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
const PORT = process.env.PORT || 5000;
const frontendPath = path.join(__dirname, "../frontend");

// ===== Middleware =====
// Allow cross-origin requests
app.use(cors());

// Parse incoming JSON request bodies into req.body
app.use(express.json());

// Simple request logger to see incoming requests in the terminal
app.use((req, res, next) => {
  console.log(`${req.method} ${req.originalUrl}`);
  next();
});

// ===== API Routes =====
// Health check route
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "Jobify API is running",
  });
});

// Mount all job-related routes under /api/jobs
app.use("/api/jobs", jobRoutes);

// Handle unknown API routes (404 JSON)
app.use("/api", (req, res) => {
  res.status(404).json({
    message: `API route not found: ${req.method} ${req.originalUrl}`,
  });
});

// ===== Serve Static Frontend Files =====
app.use(express.static(frontendPath));

// Fallback: send frontend index.html for any other GET route
app.use((req, res, next) => {
  if (req.method === "GET") {
    return res.sendFile(path.join(frontendPath, "index.html"));
  }
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({
      message: "Invalid JSON in request body",
    });
  }
  console.error("Server error:", err.message);
  res.status(500).json({
    message: "Internal server error",
  });
});

// ===== Connect to MongoDB and Start Server =====
async function startServer() {
  await connectDB();
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Jobify server running on http://localhost:${PORT}`);
  });
}

startServer();
