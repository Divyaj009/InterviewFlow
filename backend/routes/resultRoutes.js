const express = require("express");
const InterviewResult = require("../models/InterviewResult");

const router = express.Router();


router.post("/", async (req, res) => {
  try {
    const result = await InterviewResult.create(req.body);

    res.status(201).json({
      success: true,
      message: "Interview result saved successfully",
      result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

router.get("/", async (req, res) => {
  try {
    const results = await InterviewResult.find()
      .populate("student")
      .populate("company")
      .populate("slot")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: results.length,
      results,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;