const express = require("express");

const authenticateUser = require("../middleware/auth.middleware");
const requireRole = require("../middleware/role.middleware");

const router = express.Router();


// Public
router.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Smart Complaint API is running",
        timestamp: new Date().toISOString(),
    });
});


// Any authenticated user
router.get(
    "/protected",
    authenticateUser,
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "You are authenticated",
            user: {
                id: req.user.id,
                email: req.user.email,
                name: req.user.profile.name,
                role: req.user.profile.role,
                department_id: req.user.profile.department_id,
            },
        });
    }
);


// Admin only
router.get(
    "/admin",
    authenticateUser,
    requireRole("ADMIN"),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Admin access granted",
        });
    }
);


// Staff or Admin
router.get(
    "/staff",
    authenticateUser,
    requireRole("STAFF", "ADMIN"),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Staff access granted",
        });
    }
);


module.exports = router;