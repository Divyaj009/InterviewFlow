const express = require("express");
const Student = require("../models/Student");
const Company = require("../models/Company");
const InterviewDrive = require("../models/InterviewDrive");
const InterviewSlot = require("../models/InterviewSlot");
const {
  shortlistStudents,
} = require("../services/shortlistingService");
const {
  autoScheduleDrive,
  rescheduleAfterDelay,
  handleRoomUnavailable,
  handlePanelUnavailable,
  getUnscheduledInterviews,
} = require("../services/schedulerService");

const router = express.Router();

// Automatically schedule all shortlisted students for a drive
router.post("/auto-schedule-drive", async (req, res) => {
  try {
    const { driveId } = req.body;

    if (!driveId) {
      return res.status(400).json({
        success: false,
        message: "driveId is required.",
      });
    }

    // Find the interview drive
    const drive = await InterviewDrive.findById(driveId);

    if (!drive) {
      return res.status(404).json({
        success: false,
        message: "Interview drive not found.",
      });
    }


    // Find the company
    const company = await Company.findById(drive.company);

    if (!company) {
      return res.status(404).json({
        success: false,
        message: "Company not found.",
      });
    }

    // Get shortlisted students
    const result = await shortlistStudents(company._id);

    const shortlistedStudents = result.students;

    if (shortlistedStudents.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No students were shortlisted for this company.",
      });
    }

    const {
  scheduledSlots,
  skippedStudents,
} = await autoScheduleDrive(
  drive._id,
  shortlistedStudents
);

res.status(201).json({
  success: true,
  message: "Drive scheduling completed.",
  drive: drive._id,
  company: company.name,
  shortlistedCount: shortlistedStudents.length,
  scheduledCount: scheduledSlots.length,
  skippedCount: skippedStudents.length,
  scheduledSlots,
  skippedStudents,
});
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});
// Reschedule an interview after a delay
router.post("/delay", async (req, res) => {
  try {
    const {
      slotId,
      newStartTime,
      newEndTime,
    } = req.body;

    if (!slotId || !newStartTime || !newEndTime) {
      return res.status(400).json({
        success: false,
        message: "slotId, newStartTime and newEndTime are required.",
      });
    }

    const result = await rescheduleAfterDelay(
      slotId,
      newStartTime,
      newEndTime
    );

    res.json({
      success: true,
      message: "Interview delay processed successfully.",
      delayedSlot: result.delayedSlot,
      rescheduledSlots: result.rescheduledSlots,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

router.get(
  "/unscheduled",
  async (req, res) => {
    try {
      const data =
        await getUnscheduledInterviews();

      res.json({
        success: true,
        count: data.length,
        interviews: data,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
);




router.post(
  "/panel-unavailable",
  async (req, res) => {
    try {

      const {
        driveId,
        panelNumber,
      } = req.body;

      const result =
        await handlePanelUnavailable(
          driveId,
          panelNumber
        );

      res.json(result);

    } catch (error) {

      res.status(500).json({
        success: false,
        message: error.message,
      });

    }
  }
);


module.exports = router;