const express = require("express");
const { applyToJob, listApplicationsForJob, upload } = require("../controllers/applicationController.js");
const { authMiddleware } = require("../middlewares/auth.js");
const router = express.Router();

router.post("/apply", authMiddleware, upload.single("resume"), applyToJob); // multipart/form-data
router.get("/job/:jobId", authMiddleware, listApplicationsForJob);

module.exports = router;
