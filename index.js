const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { connectDB } = require("./config/db.js");

const authRoutes = require("./routes/auth.js");
const jobRoutes = require("./routes/jobs.js");
const applicationRoutes = require("./routes/applications.js");

const path = require("path");

const app = express();
app.use(cors());
app.use(express.json({ limit: "5mb" }));

// static serve uploads (if you want to download resumes)
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/applications", applicationRoutes);

// health
app.get("/", (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3000;

const start = async () => {
  await connectDB();
  app.listen(PORT, () => console.log(`Server running on ${PORT}`));
};

start();
