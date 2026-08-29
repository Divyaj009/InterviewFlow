const express = require("express");
const multer = require("multer");
const XLSX = require("xlsx");
const Student = require("../models/Student");

const router = express.Router();

// Store uploaded Excel temporarily in memory
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
  },
});



router.post("/", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload an Excel file.",
      });
    }

    const workbook = XLSX.read(req.file.buffer, {
      type: "buffer",
    });

    const sheetName = workbook.SheetNames[0];

    const worksheet = workbook.Sheets[sheetName];

    const rows = XLSX.utils.sheet_to_json(worksheet, {
      defval: "",
    });

    if (rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Excel file is empty.",
      });
    }

    const students = [];
    const errors = [];

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];

      const name = String(row.Name || "").trim();
      const email = String(row.Email || "").trim().toLowerCase();
      const usn = String(row.USN || "").trim();
      const department = String(row.Department || "").trim();

      const year = Number(row.Year);
      const cgpa = Number(row.CGPA);

      const skills = String(row.Skills || "")
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean);

      // Validate required fields
      if (
        !name ||
        !email ||
        !usn ||
        !department ||
        !year ||
        Number.isNaN(cgpa)
      ) {
        errors.push({
          row: i + 2,
          message:
            "Missing Name, Email, USN, Department, Year or CGPA.",
        });

        continue;
      }

      // Validate CGPA
      if (cgpa < 0 || cgpa > 10) {
        errors.push({
          row: i + 2,
          name,
          message: "CGPA must be between 0 and 10.",
        });

        continue;
      }

      students.push({
        name,
        email,
        usn,
        department,
        year,
        cgpa,
        skills,

        
        eligible: false,
      });
    }

    if (students.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid student records found.",
        errors,
      });
    }

    let imported = 0;
    let skipped = 0;

    for (const studentData of students) {
      try {
        const existingStudent = await Student.findOne({
          $or: [
            { email: studentData.email },
            { usn: studentData.usn },
          ],
        });

        if (existingStudent) {
          skipped++;
          continue;
        }

        await Student.create(studentData);

        imported++;
      } catch (error) {
        skipped++;

        errors.push({
          name: studentData.name,
          email: studentData.email,
          message: error.message,
        });
      }
    }

    res.status(201).json({
      success: true,
      message: "Students imported successfully.",

      totalRows: rows.length,

      imported,

      skipped,

      errors,
    });
  } catch (error) {
    console.error(
      "Student Excel import error:",
      error
    );

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;