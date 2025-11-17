const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema({
    job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
    applicant: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    resumePath: { type: String }, // legacy: local file path if any
    resumeUrl: { type: String, required: true }, // Cloudinary URL
    resumeText: { type: String }, // extracted text
    similarityScore: { type: Number, default: 0 },
    skillMatches: { type: [String], default: [] },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Application", applicationSchema);
