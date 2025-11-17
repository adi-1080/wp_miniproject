const express = require("express");
const { createJob, listJobs, getJob } = require("../controllers/jobController.js");
const { authMiddleware } = require("../middlewares/auth.js");
const router = express.Router();

router.get("/", listJobs);
router.get("/:id", getJob);
router.post("/", authMiddleware, createJob); // only company creates (controller checks role)

module.exports = router;
