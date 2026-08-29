const express = require("express");
const InterviewDrive = require("../models/InterviewDrive");

const router = express.Router();

/*CREATE INTERVIEW DRIve*/
router.post("/", async (req, res) => {
  try {
    const {
      company,
      startDate,
      endDate,
      startTime,
      endTime,
      location,
      maxStudents,
      durationMinutes,
      panelCount = 1,
      status = "scheduled",
      eligibilityCriteria = {},
    } = req.body;

    if (
      !company ||
      !startDate ||
      !endDate ||
      !startTime ||
      !endTime ||
      !location ||
      !maxStudents ||
      !durationMinutes
    ) {
      return res.status(400).json({
        success: false,
        message:
          "company, startDate, endDate, startTime, endTime, location, maxStudents and durationMinutes are required.",
      });
    }

    /*
     * Validate placement period.
     */
    if (
      new Date(startDate) >
      new Date(endDate)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "startDate cannot be after endDate.",
      });
    }

    const drive =
      await InterviewDrive.create({
        company,
        startDate,
        endDate,
        startTime,
        endTime,
        location,
        maxStudents,
        durationMinutes,
        panelCount,
        status,
        eligibilityCriteria,
      });

    res.status(201).json({
      success: true,
      message:
        "Interview drive created successfully.",
      drive,
    });
  } catch (error) {
    console.error(
      "Create drive error:",
      error
    );

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

/*GET ALL INTERVIEW DRIVES*/
router.get("/", async (req, res) => {
  try {
    const drives =
      await InterviewDrive.find()
        .populate("company")
        .sort({
          startDate: 1,
        });

    res.json({
      success: true,
      count: drives.length,
      drives,
    });
  } catch (error) {
    console.error(
      "Get drives error:",
      error
    );

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

/*GET ONE INTERVIEW DRIVE*/
router.get("/:id", async (req, res) => {
  try {
    const drive =
      await InterviewDrive.findById(
        req.params.id
      ).populate("company");

    if (!drive) {
      return res.status(404).json({
        success: false,
        message:
          "Interview drive not found.",
      });
    }

    res.json({
      success: true,
      drive,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

/*UPDATE INTERVIEW DRIVE*/
router.patch("/:id", async (req, res) => {
  try {
    const allowedFields = [
      "company",
      "startDate",
      "endDate",
      "startTime",
      "endTime",
      "location",
      "maxStudents",
      "durationMinutes",
      "panelCount",
      "status",
      "eligibilityCriteria",
    ];

    const updateData = {};

    /*
     * Only allow valid drive fields.
     */
    for (const field of allowedFields) {
      if (
        req.body[field] !== undefined
      ) {
        updateData[field] =
          req.body[field];
      }
    }

    /* Validate dates if supplied.*/
    if (
      updateData.startDate &&
      updateData.endDate
    ) {
      if (
        new Date(
          updateData.startDate
        ) >
        new Date(
          updateData.endDate
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "startDate cannot be after endDate.",
        });
      }
    }

    const drive =
      await InterviewDrive.findByIdAndUpdate(
        req.params.id,
        updateData,
        {
          new: true,
          runValidators: true,
        }
      ).populate("company");

    if (!drive) {
      return res.status(404).json({
        success: false,
        message:
          "Interview drive not found.",
      });
    }

    res.json({
      success: true,
      message:
        "Interview drive updated successfully.",
      drive,
    });
  } catch (error) {
    console.error(
      "Update drive error:",
      error
    );

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

/*DELETE INTERVIEW DRIVE*/
router.delete("/:id", async (req, res) => {
  try {
    const drive =
      await InterviewDrive.findByIdAndDelete(
        req.params.id
      );

    if (!drive) {
      return res.status(404).json({
        success: false,
        message:
          "Interview drive not found.",
      });
    }

    
    res.json({
      success: true,
      message:
        "Interview drive deleted successfully.",
      drive,
    });
  } catch (error) {
    console.error(
      "Delete drive error:",
      error
    );

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;