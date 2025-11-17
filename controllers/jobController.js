const Job = require("../models/Job.js");

const createJob = async (req, res) => {
  try {
    // only company allowed (middleware enforces but double check)
    if (req.user.role !== "company") return res.status(403).json({ error: "Only companies can create jobs" });
    const { title, location, description, requirements } = req.body;
    const job = await Job.create({
      company: req.user.id,
      title,
      location,
      description,
      requirements: Array.isArray(requirements) ? requirements : (requirements ? [requirements] : [])
    });
    res.json(job);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};

const listJobs = async (req, res) => {
  const jobs = await Job.find().populate("company", "name email");
  res.json(jobs);
};

const getJob = async (req, res) => {
  const job = await Job.findById(req.params.id).populate("company", "name email");
  if (!job) return res.status(404).json({ error: "Not found" });
  res.json(job);
};

module.exports = { createJob, listJobs, getJob };

