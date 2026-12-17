
const express = require("express");
const authenticateUser = require("../middleware/auth.middleware");

const {
    createComplaint,
    getMyComplaints,
    getComplaintById,
    updateComplaintStatus,
} = require("../controllers/complaint.controller");

const router = express.Router();

router.post("/", authenticateUser, createComplaint);
router.get("/", authenticateUser, getMyComplaints);
router.get("/:id", authenticateUser, getComplaintById);
router.patch("/:id/status", authenticateUser, updateComplaintStatus);

module.exports = router;
