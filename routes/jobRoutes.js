import express from "express";
import mongoose from "mongoose";
import Job from "../models/Job.js";

const router = express.Router();

const EDITABLE_FIELDS = [
  "title",
  "company",
  "location",
  "salary",
  "jobType",
  "description",
  "applicationEmail",
];

// Helper to handle Mongoose validation errors cleanly
function formatValidationError(error) {
  return Object.values(error.errors)
    .map((err) => err.message)
    .join(", ");
}

// POST /api/jobs — Create a new job in MongoDB
router.post("/", async (req, res) => {
  try {
    const body = req.body || {};
    const jobData = {};

    for (const field of EDITABLE_FIELDS) {
      if (body[field] !== undefined) {
        jobData[field] = body[field];
      }
    }

    const newJob = await Job.create(jobData);

    res.status(201).json({
      message: "Job created successfully",
      data: newJob,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: formatValidationError(error) });
    }
    console.error("Create job error:", error.message);
    res.status(500).json({ message: "Failed to create job" });
  }
});

// GET /api/jobs — Read all jobs from MongoDB (newest first)
router.get("/", async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });

    res.status(200).json({
      count: jobs.length,
      data: jobs,
    });
  } catch (error) {
    console.error("Get jobs error:", error.message);
    res.status(500).json({ message: "Failed to fetch jobs" });
  }
});

// GET /api/jobs/:id — Read a single job by MongoDB ObjectId
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid job ID format" });
    }

    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    res.status(200).json({
      data: job,
    });
  } catch (error) {
    console.error("Get job by ID error:", error.message);
    res.status(500).json({ message: "Failed to fetch job" });
  }
});

// PUT /api/jobs/:id — Update an existing job in MongoDB
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid job ID format" });
    }

    const body = req.body || {};
    const updates = {};

    for (const field of EDITABLE_FIELDS) {
      if (body[field] !== undefined) {
        updates[field] = body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "No fields provided to update" });
    }

    const updatedJob = await Job.findByIdAndUpdate(req.params.id, updates, {
      returnDocument: "after",
      runValidators: true,
    });

    if (!updatedJob) {
      return res.status(404).json({ message: "Job not found" });
    }

    res.status(200).json({
      message: "Job updated successfully",
      data: updatedJob,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({ message: formatValidationError(error) });
    }
    console.error("Update job error:", error.message);
    res.status(500).json({ message: "Failed to update job" });
  }
});

// DELETE /api/jobs/:id — Delete a job from MongoDB
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid job ID format" });
    }

    const deletedJob = await Job.findByIdAndDelete(req.params.id);

    if (!deletedJob) {
      return res.status(404).json({ message: "Job not found" });
    }

    res.status(200).json({
      message: "Job deleted successfully",
      data: deletedJob,
    });
  } catch (error) {
    console.error("Delete job error:", error.message);
    res.status(500).json({ message: "Failed to delete job" });
  }
});

export default router;
