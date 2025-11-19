const express = require("express");
const cors = require("cors");
const cron = require("node-cron");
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

  // Cron job to keep Render server alive - runs every 10 minutes
  cron.schedule("*/10 * * * *", async () => {
    try {
      const response = await fetch(`http://localhost:${PORT}/`);
      if (response.ok) {
        console.log(`[CRON] Server health check passed at ${new Date().toISOString()}`);
      }
    } catch (err) {
      console.error(`[CRON] Server health check failed:`, err.message);
    }
  });

  // Alternative: For external Render URLs, use this cron job
  const RENDER_URL = process.env.RENDER_URL || `http://localhost:${PORT}`;
  if (RENDER_URL && RENDER_URL !== `http://localhost:${PORT}`) {
    cron.schedule("*/14 * * * *", async () => {
      try {
        const response = await fetch(RENDER_URL);
        if (response.ok) {
          console.log(`[CRON] External URL health check passed at ${new Date().toISOString()}`);
        }
      } catch (err) {
        console.error(`[CRON] External URL health check failed:`, err.message);
      }
    });
  }

  console.log("[CRON] Cron jobs initialized to keep server awake");
};

start();
