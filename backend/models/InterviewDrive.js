const mongoose = require("mongoose");

const interviewDriveSchema =
  new mongoose.Schema(
    {
      company: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Company",
        required: true,
      },

      startDate: {
        type: Date,
        required: true,
      },

      endDate: {
        type: Date,
        required: true,
      },

      startTime: {
        type: String,
        required: true,
      },

      endTime: {
        type: String,
        required: true,
      },

      location: {
        type: String,
        required: true,
      },

      maxStudents: {
        type: Number,
        required: true,
        min: 1,
      },

      panelCount: {
        type: Number,
        required: true,
        default: 1,
        min: 1,
      },

	    panelAvailability: {
         type: [Boolean],
         default: [],
      },

      durationMinutes: {
        type: Number,
        required: true,
        min: 1,
      },

      /*
       * Company-specific eligibility criteria.
       */
      eligibilityCriteria: {
        minCGPA: {
          type: Number,
          default: 0,
        },

        departments: {
          type: [String],
          default: [],
        },

        years: {
          type: [Number],
          default: [],
        },

        requiredSkills: {
          type: [String],
          default: [],
        },
      },

      status: {
        type: String,

        enum: [
          "scheduled",
          "ongoing",
          "completed",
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
    "InterviewDrive",
    interviewDriveSchema
  );