const express = require("express");
const cors = require("cors");

const healthRoutes = require("./routes/health.routes");
const complaintRoutes = require("./routes/complaint.routes");
const staffRoutes = require("./routes/staff.routes");

const app = express();

app.use(
    cors({
        origin: "http://localhost:5173",
        credentials: true,
    })
);

app.use(express.json());

app.use("/api/health", healthRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/staff", staffRoutes);

module.exports = app;