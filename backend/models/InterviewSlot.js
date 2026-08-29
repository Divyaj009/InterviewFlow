const mongoose = require("mongoose");

const interviewSlotSchema =
  new mongoose.Schema(
    {
      drive: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "InterviewDrive",
        required: true,
      },

      student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true,
      },

      room: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Room",
      },

      panelNumber: {
        type: Number,
        required: true,
        default: 1,
      },

      startTime: {
        type: Date,
        required: true,
      },

      endTime: {
        type: Date,
        required: true,
      },

      /*
       * Original automatically generated timing.
       *
       * These NEVER change after rescheduling.
       */
      originalStartTime: {
        type: Date,
      },

      originalEndTime: {
        type: Date,
      },

      /*
       * Actual interview timing.
       */
      actualStartTime: {
        type: Date,
      },

      actualEndTime: {
        type: Date,
      },

      round: {
        type: Number,
        default: 1,
      },

      status: {
        type: String,

        enum: [
          "scheduled",
          "in-progress",
          "completed",
          "rescheduled",
          "cancelled",
        ],

        default: "scheduled",
      },
    },

    {
      timestamps: true,
    }
  );

module.exports =
  mongoose.model(
    "InterviewSlot",
    interviewSlotSchema
  );