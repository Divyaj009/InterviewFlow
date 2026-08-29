const mongoose = require("mongoose");

const interviewResultSchema = new mongoose.Schema(
  {
    slot: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "InterviewSlot",
      required: true,
    },

    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },

    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },

    result: {
      type: String,
      enum: ["selected", "rejected", "on-hold", "pending"],
      default: "pending",
    },

    score: {
      type: Number,
      min: 0,
      max: 100,
    },

    feedback: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("InterviewResult", interviewResultSchema);