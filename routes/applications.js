import express from "express";
import { applyToJob, listApplicationsForJob, upload } from "../controllers/applicationController.js";
import { authMiddleware } from "../middlewares/auth.js";
const router = express.Router();

router.post("/apply", authMiddleware, upload.single("resume"), applyToJob); // multipart/form-data
router.get("/job/:jobId", authMiddleware, listApplicationsForJob);

export default router;
