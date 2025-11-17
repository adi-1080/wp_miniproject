import multer from "multer";
import path from "path";
import fs from "fs";
import Application from "../models/Application.js";
import Job from "../models/Job.js";
import { parsePdfBuffer } from "../utils/pdfParser.js";
import { combinedScore } from "../utils/textSim.js";
import { uploadToCloudinary } from "../middlewares/upload.js";

// Configure multer storage (use memory storage for Cloudinary)
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);

const storage = multer.memoryStorage();
export const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed"), false);
    }
  }
});

// apply to job (expects multipart/form-data: name, email, jobId, resume file)
export const applyToJob = [
  upload.single("resume"),
  async (req, res) => {
    try {
      const { name, email, jobId } = req.body;
      if (!req.file) return res.status(400).json({ error: "resume PDF required (field name: resume)" });
      const job = await Job.findById(jobId);
      if (!job) return res.status(404).json({ error: "Job not found" });

      // upload to cloudinary and get URL
      let resumeUrl;
      try {
        resumeUrl = await uploadToCloudinary(req.file.buffer, req.file.originalname);
      } catch (uploadErr) {
        console.error("Cloudinary upload error:", uploadErr);
        return res.status(500).json({ error: "Failed to upload resume to cloud storage" });
      }

      // parse resume text from buffer
      const resumeText = await parsePdfBuffer(req.file.buffer);

      // compute similarity
      const jobText = `${job.title} ${job.description} ${job.requirements.join(" ")}`;
      const sim = combinedScore(jobText, resumeText);

      // create application with Cloudinary URL
      const app = await Application.create({
        job: job._id,
        applicant: req.user.id,
        name,
        email,
        resumeUrl, // Cloudinary URL
        resumeText,
        similarityScore: sim.finalScore,
        skillMatches: sim.matched
      });

      res.json({
        applicationId: app._id,
        resumeUrl: app.resumeUrl,
        similarityScore: sim.finalScore,
        cosine: sim.cosine,
        matchedSkills: sim.matched
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Server error" });
    }
  }
];

// list applications for a job for company
export const listApplicationsForJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ error: "Job not found" });
    if (req.user.role !== "company" || job.company.toString() !== req.user.id) {
      return res.status(403).json({ error: "Only the company that posted the job can view applications" });
    }
    const apps = await Application.find({ job: jobId }).populate("applicant", "name email");
    res.json(apps.map(a => ({
      id: a._id,
      name: a.name,
      email: a.email,
      similarityScore: a.similarityScore,
      matchedSkills: a.skillMatches,
      resumeUrl: a.resumeUrl, // Cloudinary URL
      appliedAt: a.createdAt
    })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};
