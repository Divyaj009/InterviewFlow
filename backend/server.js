const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const studentRoutes = require("./routes/studentRoutes");
const companyRoutes = require("./routes/companyRoutes");
const driveRoutes = require("./routes/driveRoutes");
const slotRoutes = require("./routes/slotRoutes");
const resultRoutes = require("./routes/resultRoutes");
const shortlistRoutes = require("./routes/shortlistRoutes");
const scheduleRoutes = require("./routes/scheduleRoutes");
const studentImportRoutes = require("./routes/studentImportRoutes");
const roomRoutes = require("./routes/roomRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// API routes
app.use("/api/students", studentRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/drives", driveRoutes);
app.use("/api/slots", slotRoutes);
app.use("/api/results", resultRoutes);
app.use("/api/shortlist", shortlistRoutes);
app.use("/api/schedule", scheduleRoutes);
app.use("/api/students/import", studentImportRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "InterviewFlow API is running",
  });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB connected successfully");

    app.listen(PORT, () => {
      console.log(`🚀 InterviewFlow backend running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error(" MongoDB connection failed:");
    console.error(error.message);
  });