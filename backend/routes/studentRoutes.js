const express = require("express");
const multer = require("multer");
const XLSX = require("xlsx");

const Student = require("../models/Student");
const {
  checkStudentEligibility,
} = require("../services/eligibilityService");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
});

// ----------------------------------------------------
// GENERAL ELIGIBILITY RULES
// ----------------------------------------------------

const GENERAL_ELIGIBILITY = {
  minCGPA: 6.0,

  departments: [
    "MCA",
    "CSE",
    "ISE",
  ],

  years: [
    2026,
  ],
};

// ----------------------------------------------------
// CREATE SINGLE STUDENT
// ----------------------------------------------------

router.post("/", async (req, res) => {
  try {
    const studentData = req.body;

    const eligibility = checkStudentEligibility(
      studentData,
      {
        eligibilityCriteria: GENERAL_ELIGIBILITY,
      }
    );

    const eligible = eligibility.eligible;

    const student = await Student.create({
      ...studentData,
      eligible,
    });

    res.status(201).json({
      success: true,
      message: "Student created successfully.",
      student,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// ----------------------------------------------------
// IMPORT STUDENTS FROM EXCEL
// ----------------------------------------------------

router.post(
  "/import",
  upload.single("file"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Excel file is required.",
        });
      }

      const workbook = XLSX.read(
        req.file.buffer,
        {
          type: "buffer",
        }
      );

      const sheetName =
        workbook.SheetNames[0];

      if (!sheetName) {
        return res.status(400).json({
          success: false,
          message: "Excel file contains no sheets.",
        });
      }

      const worksheet =
        workbook.Sheets[sheetName];

      const rows =
        XLSX.utils.sheet_to_json(
          worksheet,
          {
            defval: "",
          }
        );

      if (rows.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Excel file contains no student records.",
        });
      }

      let imported = 0;
      let eligibleCount = 0;
      let notEligibleCount = 0;
      let duplicateCount = 0;
      let invalidCount = 0;

      const errors = [];

      for (let index = 0; index < rows.length; index++) {
        const row = rows[index];

        const rowNumber = index + 2;

        try {
          const name = String(
            row.Name || ""
          ).trim();

          const email = String(
            row.Email || ""
          ).trim().toLowerCase();

          const usn = String(
            row.USN || ""
          ).trim();

          const department = String(
            row.Department || ""
          ).trim();

          const year = Number(
            row.Year
          );

          const cgpa = Number(
            row.CGPA
          );

          const skills = String(
            row.Skills || ""
          )
            .split(",")
            .map((skill) =>
              skill.trim()
            )
            .filter(Boolean);

          // ------------------------------------------
          // VALIDATION
          // ------------------------------------------

          if (
            !name ||
            !email ||
            !usn ||
            !department ||
            !year ||
            Number.isNaN(cgpa)
          ) {
            invalidCount++;

            errors.push({
              row: rowNumber,
              reason:
                "Missing or invalid student data.",
            });

            continue;
          }

          if (
            cgpa < 0 ||
            cgpa > 10
          ) {
            invalidCount++;

            errors.push({
              row: rowNumber,
              reason:
                "CGPA must be between 0 and 10.",
            });

            continue;
          }

          // ------------------------------------------
          // DUPLICATE CHECK
          // ------------------------------------------

          const existingStudent =
            await Student.findOne({
              $or: [
                { email },
                { usn },
              ],
            });

          if (existingStudent) {
            duplicateCount++;

            errors.push({
              row: rowNumber,
              reason:
                "Student with same email or USN already exists.",
            });

            continue;
          }

          // ------------------------------------------
          // AUTOMATIC ELIGIBILITY
          // ------------------------------------------

          const eligibility = checkStudentEligibility(
            {
              name,
              email,
              usn,
              department,
              year,
              cgpa,
              skills,
            },
            {
              eligibilityCriteria: GENERAL_ELIGIBILITY,
            }
          );

          const eligible = eligibility.eligible;

          // ------------------------------------------
          // SAVE
          // ------------------------------------------

          await Student.create({
            name,
            email,
            usn,
            department,
            year,
            cgpa,
            skills,
            eligible,
          });

          imported++;

          if (eligible) {
            eligibleCount++;
          } else {
            notEligibleCount++;
          }
        } catch (rowError) {
          invalidCount++;

          errors.push({
            row: rowNumber,
            reason: rowError.message,
          });
        }
      }

      res.json({
        success: true,

        message:
          "Student Excel import completed.",

        summary: {
          totalRows: rows.length,
          imported,
          eligible: eligibleCount,
          notEligible: notEligibleCount,
          duplicates: duplicateCount,
          invalid: invalidCount,
        },

        errors,
      });
    } catch (error) {
      console.error(
        "Student import error:",
        error
      );

      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
);

// ----------------------------------------------------
// GET ALL STUDENTS
// ----------------------------------------------------

router.get("/", async (req, res) => {
  try {
    const students =
      await Student.find()
        .sort({
          createdAt: -1,
        });

    res.json({
      success: true,
      count: students.length,
      students,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ----------------------------------------------------
// WITHDRAW STUDENT
// ----------------------------------------------------

router.patch("/:id/withdraw", async (req, res) => {
  try {
    const student =
      await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    student.withdrawn = true;

    await student.save();

    // Cancel this student's future interviews
    const InterviewSlot =
      require("../models/InterviewSlot");

    const result =
      await InterviewSlot.updateMany(
        {
          student: student._id,
          status: {
            $in: [
              "scheduled",
              "rescheduled",
            ],
          },
        },
        {
          $set: {
            status: "cancelled",
          },
        }
      );

    res.json({
      success: true,
      message:
        "Student withdrawn and interviews cancelled successfully.",
      student,
      cancelledSlots:
        result.modifiedCount,
    });

  } catch (error) {
    console.error(
      "Withdraw student error:",
      error
    );

    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// other routes




module.exports = router;