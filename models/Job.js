import mongoose from "mongoose";

// Define the structure and validation rules for each Job document
const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Job title is required"],
    trim: true,
  },
  company: {
    type: String,
    required: [true, "Company name is required"],
    trim: true,
  },
  location: {
    type: String,
    required: [true, "Location is required"],
    trim: true,
  },
  salary: {
    type: String,
    required: [true, "Salary is required"],
    trim: true,
  },
  jobType: {
    type: String,
    required: [true, "Job type is required"],
    enum: {
      values: ["Full-time", "Part-time", "Remote", "Internship", "Contract"],
      message: "Job type must be Full-time, Part-time, Remote, Internship, or Contract",
    },
  },
  description: {
    type: String,
    required: [true, "Job description is required"],
    trim: true,
  },
  applicationEmail: {
    type: String,
    required: [true, "Application email is required"],
    trim: true,
    lowercase: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid application email"],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Create the Job model (maps to the "jobs" collection in MongoDB)
const Job = mongoose.model("Job", jobSchema);

export default Job;
