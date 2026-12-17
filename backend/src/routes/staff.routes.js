
const express = require("express");
const authenticateUser = require("../middleware/auth.middleware");

const {
    getStaffComplaints,
    assignComplaint,
} = require("../controllers/staff.controller");

const router = express.Router();

router.get("/complaints", authenticateUser, getStaffComplaints);
router.post("/complaints/:id/assign", authenticateUser, assignComplaint);

module.exports = router;
