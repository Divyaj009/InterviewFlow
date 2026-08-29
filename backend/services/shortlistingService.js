const Student = require("../models/Student");
const Company = require("../models/Company");
const InterviewDrive = require("../models/InterviewDrive");

const {
  checkStudentEligibility,
} = require("./eligibilityService");

function normalize(value) {
  return String(value || "")
    .trim()
    .toLowerCase();
}

function hasRequiredSkills(studentSkills, requiredSkills) {
  if (!requiredSkills || requiredSkills.length === 0) {
    return true;
  }

  const studentSkillSet =
    (studentSkills || []).map(normalize);

  return requiredSkills.every((requiredSkill) =>
    studentSkillSet.includes(normalize(requiredSkill))
  );
}

/*
|--------------------------------------------------------------------------
| SHORTLIST STUDENTS FOR A DRIVE
|--------------------------------------------------------------------------
|
| Flow:
|
| Drive
|   ↓
| Eligibility Criteria
|   ↓
| All Students
|   ↓
| CGPA
|   ↓
| Department
|   ↓
| Year
|   ↓
| Required Skills
|   ↓
| Eligible Students
|
*/

async function shortlistStudents(driveId) {
  /*
   * Find the interview drive
   */
  const drive = await InterviewDrive.findById(
    driveId
  ).populate("company");

  if (!drive) {
    throw new Error("Interview drive not found.");
  }

  /*
   * Get all students.
   *
   * We do NOT depend on a manually entered
   * eligible checkbox anymore.
   */
  const students = await Student.find({
  withdrawn: { $ne: true },
});

  /*
   * Check each student against this drive's
   * eligibility criteria.
   */
  const results = students.map((student) => {
    const eligibility =
      checkStudentEligibility(
        student,
        drive
      );

    return {
      student,
      eligible: eligibility.eligible,
      reasons: eligibility.reasons,
    };
  });

  /*
   * Only eligible students are shortlisted.
   */
  const shortlistedStudents =
    results.filter(
      (result) => result.eligible
    );

  /*
   * Students who failed eligibility.
   */
  const rejectedStudents =
    results.filter(
      (result) => !result.eligible
    );

  return {
    drive,
    company: drive.company,

    totalStudents: students.length,

    eligibleCount:
      shortlistedStudents.length,

    notEligibleCount:
      rejectedStudents.length,

    students:
      shortlistedStudents.map(
        (result) => result.student
      ),

    notEligibleStudents:
      rejectedStudents.map(
        (result) => ({
          student: result.student,
          reasons: result.reasons,
        })
      ),
  };
}

module.exports = {
  shortlistStudents,
};