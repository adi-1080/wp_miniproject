import express from "express";
import { createJob, listJobs, getJob } from "../controllers/jobController.js";
import { authMiddleware } from "../middlewares/auth.js";
const router = express.Router();

router.get("/", listJobs);
router.get("/:id", getJob);
router.post("/", authMiddleware, createJob); // only company creates (controller checks role)

export default router;
