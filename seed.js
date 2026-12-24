import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import Job from "./models/Job.js";

dotenv.config();

const sampleJobs = [
  {
    title: "Frontend Developer",
    company: "TechNova Solutions",
    location: "Remote",
    salary: "$65,000 - $85,000 / year",
    jobType: "Remote",
    description:
      "We are looking for a Frontend Developer skilled in HTML, CSS, and vanilla JavaScript.\n\nResponsibilities:\n- Build responsive and accessible web pages\n- Improve UI performance and cross-browser support\n- Collaborate with designers and backend developers",
    applicationEmail: "careers@technova.example.com",
  },
  {
    title: "Junior UI/UX Designer",
    company: "PixelCraft Studio",
    location: "New York, NY",
    salary: "$55,000 - $70,000 / year",
    jobType: "Full-time",
    description:
      "Join our design team to create clean wireframes, prototypes, and user-friendly layouts for web and mobile products.\n\nRequirements:\n- Good eye for layout, typography, and spacing\n- Basic knowledge of Figma or similar design tools\n- Strong communication skills",
    applicationEmail: "design@pixelcraft.example.com",
  },
  {
    title: "Web Development Intern",
    company: "BrightStart Labs",
    location: "Austin, TX",
    salary: "$1,500 / month",
    jobType: "Internship",
    description:
      "A 3-month paid internship for students eager to learn real-world web development.\n\nWhat you will learn:\n- Writing semantic HTML and responsive CSS\n- Debugging JavaScript in the browser\n- Working with Git and team workflows",
    applicationEmail: "interns@brightstart.example.com",
  },
  {
    title: "Technical Support Specialist",
    company: "CloudDesk Systems",
    location: "Chicago, IL",
    salary: "$28 - $35 / hour",
    jobType: "Part-time",
    description:
      "Help customers troubleshoot software setup issues via email and chat.\n\nResponsibilities:\n- Respond promptly to customer inquiries\n- Document common solutions clearly\n- Escalate technical bugs to the engineering team",
    applicationEmail: "jobs@clouddesk.example.com",
  },
  {
    title: "JavaScript QA Tester",
    company: "QualityFirst Apps",
    location: "Seattle, WA",
    salary: "$40 / hour",
    jobType: "Contract",
    description:
      "We need a detail-oriented QA tester for a 6-month contract to verify web application features across desktop and mobile browsers.\n\nRequirements:\n- Experience writing test cases and bug reports\n- Familiarity with browser developer tools\n- Good attention to detail",
    applicationEmail: "hiring@qualityfirst.example.com",
  },
  {
    title: "Content & SEO Associate",
    company: "GrowthWave Media",
    location: "San Francisco, CA",
    salary: "$58,000 - $72,000 / year",
    jobType: "Full-time",
    description:
      "Create clear blog posts, landing page copy, and product guides that help users discover our platform.\n\nRequirements:\n- Strong English writing skills\n- Basic understanding of on-page SEO\n- Ability to research topics accurately",
    applicationEmail: "talent@growthwave.example.com",
  },
];

async function seedJobs() {
  try {
    await connectDB();

    const existingCount = await Job.countDocuments();
    if (existingCount > 0) {
      console.log(`Database already has ${existingCount} job(s). Skipping seed.`);
      return;
    }

    const inserted = await Job.insertMany(sampleJobs);
    console.log(`Inserted ${inserted.length} sample jobs into MongoDB.`);
  } catch (error) {
    console.error("Seed error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedJobs();
