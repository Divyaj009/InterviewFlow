const express = require("express");

const {
  shortlistStudents,
} = require("../services/shortlistingService");

const router = express.Router();



router.post("/", async (req, res) => {
  try {
    const { driveId } = req.body;

    if (!driveId) {
      return res.status(400).json({
        success: false,
        message: "driveId is required.",
      });
    }

    const result = await shortlistStudents(driveId);

    res.json({
      success: true,

      drive: result.drive,

      company: result.company,

      totalStudents:
        result.totalStudents,

      eligibleCount:
        result.eligibleCount,

      notEligibleCount:
        result.notEligibleCount,

      count:
        result.students.length,

      students:
        result.students,

      notEligibleStudents:
        result.notEligibleStudents,
    });

  } catch (error) {
    console.error(
      "Shortlisting error:",
      error
    );

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;