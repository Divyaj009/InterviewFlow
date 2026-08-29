const express = require("express");
const router = express.Router();

const Student = require("../models/Student");
const Company = require("../models/Company");
const InterviewDrive = require("../models/InterviewDrive");
const InterviewSlot = require("../models/InterviewSlot");
const Room = require("../models/Room");

router.get("/", async (req, res) => {
  try {
    const totalStudents =
      await Student.countDocuments();

    const totalCompanies =
      await Company.countDocuments();

    const totalDrives =
      await InterviewDrive.countDocuments();

    const scheduledInterviews =
      await InterviewSlot.countDocuments({
        status: "scheduled",
      });

    const completedInterviews =
      await InterviewSlot.countDocuments({
        status: "completed",
      });

    const rescheduledInterviews =
      await InterviewSlot.countDocuments({
        status: "rescheduled",
      });

    const totalRooms =
        await Room.countDocuments();

    const withdrawnStudents =
        await Student.countDocuments({
            withdrawn: true,
        });
  

    res.json({
      success: true,

      totalStudents,
      totalCompanies,
      totalDrives,
      totalRooms,
      withdrawnStudents,
      scheduledInterviews,
      completedInterviews,
      rescheduledInterviews,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;