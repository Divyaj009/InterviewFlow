const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    usn: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    department: {
      type: String,
      required: true,
      trim: true,
    },

    year: {
      type: Number,
      required: true,
    },

    skills: [
      {
        type: String,
        trim: true,
      },
    ],

    cgpa: {
      type: Number,
      required: true,
      min: 0,
      max: 10,
    },

   
    eligible: {
      type: Boolean,
      default: false,
    },

    withdrawn: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports =
  mongoose.model("Student", studentSchema);