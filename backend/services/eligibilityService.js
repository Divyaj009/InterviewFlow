/*
|--------------------------------------------------------------------------
| STUDENT ELIGIBILITY SERVICE
|--------------------------------------------------------------------------
|
| Checks whether a student satisfies the eligibility
| criteria defined by an interview drive.
|
*/

function normalize(value) {
  return String(value || "")
    .trim()
    .toLowerCase();
}

function checkStudentEligibility(student, drive) {
  const criteria = drive.eligibilityCriteria || {};

  const reasons = [];

  /*
   * ----------------------------------------------------
   * CGPA CHECK
   * ----------------------------------------------------
   */

  const minCGPA =
    criteria.minCGPA !== undefined
      ? Number(criteria.minCGPA)
      : 0;

  if (Number(student.cgpa) < minCGPA) {
    reasons.push(
      `CGPA must be at least ${minCGPA}.`
    );
  }

  /*
   * ----------------------------------------------------
   * DEPARTMENT CHECK
   * ----------------------------------------------------
   */

  const departments =
    Array.isArray(criteria.departments)
      ? criteria.departments
      : [];

  if (
    departments.length > 0 &&
    !departments.some(
      (department) =>
        normalize(department) ===
        normalize(student.department)
    )
  ) {
    reasons.push(
      `Department ${student.department} is not eligible.`
    );
  }

  /*
   * ----------------------------------------------------
   * YEAR CHECK
   * ----------------------------------------------------
   */

  const years =
    Array.isArray(criteria.years)
      ? criteria.years.map(Number)
      : [];

  if (
    years.length > 0 &&
    !years.includes(Number(student.year))
  ) {
    reasons.push(
      `Year ${student.year} is not eligible.`
    );
  }

  /*
   * ----------------------------------------------------
   * REQUIRED SKILLS CHECK
   * ----------------------------------------------------
   *
   * Student must have ALL required skills.
   *
   */

  const requiredSkills =
    Array.isArray(criteria.requiredSkills)
      ? criteria.requiredSkills
      : [];

  const studentSkills =
    Array.isArray(student.skills)
      ? student.skills.map(normalize)
      : [];

  const missingSkills =
    requiredSkills.filter(
      (requiredSkill) =>
        !studentSkills.includes(
          normalize(requiredSkill)
        )
    );

  if (missingSkills.length > 0) {
    reasons.push(
      `Missing required skills: ${missingSkills.join(
        ", "
      )}.`
    );
  }

  /*
   * ----------------------------------------------------
   * FINAL RESULT
   * ----------------------------------------------------
   */

  return {
    eligible: reasons.length === 0,
    reasons,
  };
}

module.exports = {
  checkStudentEligibility,
};