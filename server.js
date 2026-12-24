import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import jobRoutes from "./routes/jobRoutes.js";

// Load environment variables from .env
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ===== Middleware =====
// Allow cross-origin requests (used when connecting the frontend in Phase 4)
app.use(cors());

// Parse incoming JSON request bodies into req.body
app.use(express.json());

// Simple request logger to see incoming API calls in the terminal
app.use((req, res, next) => {
  console.log(`${req.method} ${req.originalUrl}`);
  next();
});

// ===== Routes =====
// Health check / welcome route
app.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to the Jobify API (Phase 3 - MongoDB & Mongoose)",
  });
});

// Mount all job-related routes under /api/jobs
app.use("/api/jobs", jobRoutes);

// Handle unknown routes (404)
app.use((req, res) => {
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
  app.listen(PORT, () => {
    console.log(`Jobify server running on http://localhost:${PORT}`);
  });
}

startServer();
