import mongoose from "mongoose";

const jobSchema = new mongoose.Schema({
    company: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true },
    location: { type: String },
    description: { type: String, required: true },
    requirements: { type: [String], default: [] },
    createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Job", jobSchema);
