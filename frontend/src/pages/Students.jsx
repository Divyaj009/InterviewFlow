import { useEffect, useState } from "react";
import {
  getStudents,
  createStudent,
} from "../services/api";

function Students() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] =
  useState("");
  const [currentPage, setCurrentPage] =
  useState(1);

const studentsPerPage = 20;

  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    usn: "",
    department: "",
    year: "",
    cgpa: "",
    skills: "",
    
  });

  const loadStudents = async () => {
    try {
      const response = await getStudents();

      setStudents(
        response.data.students || []
      );
    } catch (error) {
      console.error(
        "Error loading students:",
        error
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, []);

  /*
   * Handle input changes.
   */
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  /*
   * Open Add Student modal.
   */
  const openAddStudent = () => {
    setMessage("");
    setErrorMessage("");

    setFormData({
      name: "",
      email: "",
      usn: "",
      department: "",
      year: "",
      cgpa: "",
      skills: "",
      
    });

    setShowModal(true);
  };

  /*
   * Close modal.
   */
  const closeModal = () => {
    if (saving) {
      return;
    }

    setShowModal(false);
  };

  /*
   * Create student.
   */
  const handleSubmit = async (event) => {
    event.preventDefault();

    setMessage("");
    setErrorMessage("");

    /*
     * Basic frontend validation.
     */
    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.usn.trim() ||
      !formData.department.trim() ||
      !formData.year ||
      !formData.cgpa
    ) {
      setErrorMessage(
        "Please fill all required fields."
      );

      return;
    }

    /*
     * Convert comma-separated skills
     * into an array.
     *
     * Example:
     *
     * JavaScript, React, Node.js
     *
     * becomes:
     *
     * ["JavaScript", "React", "Node.js"]
     */
    const skills = formData.skills
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);

    const studentData = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      usn: formData.usn.trim(),
      department:
        formData.department.trim(),
      year: Number(formData.year),
      cgpa: Number(formData.cgpa),
      skills,
      
    };

    try {
      setSaving(true);

      const response =
        await createStudent(studentData);

      /*
       * Add the newly-created student
       * immediately to the table.
       */
      if (response.data.student) {
        setStudents((previous) => [
          response.data.student,
          ...previous,
        ]);
      } else {
        await loadStudents();
      }

      setShowModal(false);

      setMessage(
        "Student added successfully."
      );

    } catch (error) {
      console.error(
        "Create student error:",
        error
      );

      setErrorMessage(
        error.response?.data?.message ||
          "Unable to create student."
      );
    } finally {
      setSaving(false);
    }
  };

  const filteredStudents =
  students.filter((student) =>
    student.name
      ?.toLowerCase()
      .includes(
        searchTerm.toLowerCase()
      )
  );

  const indexOfLastStudent =
    currentPage *
    studentsPerPage;

  const indexOfFirstStudent =
    indexOfLastStudent -
    studentsPerPage;

  const currentStudents =
    filteredStudents.slice(
      indexOfFirstStudent,
      indexOfLastStudent
    );

  const totalPages =
    Math.ceil(
      filteredStudents.length /
        studentsPerPage
    );

  if (loading) {
    return (
      <div className="loading-screen">
        Loading students...
      </div>
    );
  }

  return (
    <div className="page">

      {/* -----------------------------------------
          HEADER
      ------------------------------------------ */}

      <div className="page-header">

        <div>

          <h1>
            Students
          </h1>

          <p>
            Manage students participating in
            campus placements.
          </p>

        </div>

        <button
          className="primary-button"
          onClick={openAddStudent}
        >
          + Add Student
        </button>

      </div>


      {/* -----------------------------------------
          SUCCESS MESSAGE
      ------------------------------------------ */}

      {message && (
        <div className="success-message">
          {message}
        </div>
      )}


      {/* -----------------------------------------
          ERROR MESSAGE
      ------------------------------------------ */}

      {errorMessage &&
        !showModal && (
          <div className="error-message">
            {errorMessage}
          </div>
        )}


      {/* -----------------------------------------
          STUDENT LIST
      ------------------------------------------ */}

      <div className="page-card">

        <div className="page-card-header">

          <div>

            <h2>
              Student List
            </h2>

            <p>
              {students.length} students
              registered
            </p>

            <input
              type="text"
              placeholder="Search student..."
              value={searchTerm}
              onChange={(e) =>
                setSearchTerm(
                  e.target.value
                )
              }
            />

          </div>

        </div>


        <div className="table-container">

          <table>

            <thead>

              <tr>

                <th>
                  Student
                </th>

                <th>
                  USN
                </th>

                <th>
                  Department
                </th>

                <th>
                  Year
                </th>

                <th>
                  CGPA
                </th>

                <th>
                  Skills
                </th>

                <th>
                  Eligibility
                </th>

              </tr>

            </thead>


            <tbody>

              {currentStudents.map((student) => (

                  <tr
                    key={student._id}
                  >

                    <td>

                      <div className="student-cell">

                        <div className="student-avatar">

                          {student.name
                            ?.charAt(0)
                            ?.toUpperCase()}

                        </div>

                        <div>

                          <strong>
                            {student.name}
                          </strong>

                          <small>
                            {student.email}
                          </small>

                        </div>

                      </div>

                    </td>


                    <td>
                      {student.usn}
                    </td>


                    <td>
                      {student.department}
                    </td>


                    <td>
                      {student.year}
                    </td>


                    <td>
                      <strong>
                        {student.cgpa}
                      </strong>
                    </td>


                    <td>

                      <div className="skills">

                        {student.skills?.map(
                          (
                            skill,
                            index
                          ) => (

                            <span
                              key={index}
                            >
                              {skill}
                            </span>

                          )
                        )}

                      </div>

                    </td>


                    <td>

                      <span
                        className={
                          student.eligible
                            ? "eligibility eligible"
                            : "eligibility not-eligible"
                        }
                      >

                        {student.eligible
                          ? "Eligible"
                          : "Not Eligible"}

                      </span>

                    </td>

                  </tr>

                )
              )}

            </tbody>

          </table>

          <div
            style={{
              display: "flex",
              gap: "10px",
              marginTop: "20px",
            }}
          >
            <button
              disabled={currentPage === 1}
              onClick={() =>
                setCurrentPage(
                  currentPage - 1
                )
              }
            >
              Previous
            </button>

            <span>
              Page {currentPage} of{" "}
              {totalPages}
            </span>

            <button
              disabled={
                currentPage ===
                totalPages
              }
              onClick={() =>
                setCurrentPage(
                  currentPage + 1
                )
              }
            >
              Next
            </button>
          </div>


          {students.length === 0 && (
            <div className="empty">
              No students found.
            </div>
          )}

        </div>

      </div>


      {/* -----------------------------------------
          ADD STUDENT MODAL
      ------------------------------------------ */}

      {showModal && (

        <div className="modal-overlay">

          <div className="student-modal">

            <div className="modal-header">

              <div>

                <h2>
                  Add Student
                </h2>

                <p>
                  Enter student placement
                  details.
                </p>

              </div>

              <button
                className="modal-close"
                onClick={closeModal}
                disabled={saving}
              >
                ×
              </button>

            </div>


            {errorMessage && (
              <div className="error-message">
                {errorMessage}
              </div>
            )}


            <form
              onSubmit={handleSubmit}
            >

              {/* NAME */}

              <div className="form-group">

                <label>
                  Student Name *
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter student name"
                  required
                />

              </div>


              {/* EMAIL */}

              <div className="form-group">

                <label>
                  Email *
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="student@example.com"
                  required
                />

              </div>


              {/* USN */}

              <div className="form-group">

                <label>
                  USN *
                </label>

                <input
                  type="text"
                  name="usn"
                  value={formData.usn}
                  onChange={handleChange}
                  placeholder="Enter USN"
                  required
                />

              </div>


              {/* DEPARTMENT */}

              <div className="form-group">

                <label>
                  Department *
                </label>

                <input
                  type="text"
                  name="department"
                  value={
                    formData.department
                  }
                  onChange={handleChange}
                  placeholder="MCA"
                  required
                />

              </div>


              {/* YEAR + CGPA */}

              <div className="form-row">

                <div className="form-group">

                  <label>
                    Year *
                  </label>

                  <input
                    type="number"
                    name="year"
                    value={formData.year}
                    onChange={handleChange}
                    min="1"
                    max="5"
                    placeholder="2"
                    required
                  />

                </div>


                <div className="form-group">

                  <label>
                    CGPA *
                  </label>

                  <input
                    type="number"
                    name="cgpa"
                    value={formData.cgpa}
                    onChange={handleChange}
                    min="0"
                    max="10"
                    step="0.01"
                    placeholder="8.5"
                    required
                  />

                </div>

              </div>


              {/* SKILLS */}

              <div className="form-group">

                <label>
                  Skills
                </label>

                <input
                  type="text"
                  name="skills"
                  value={formData.skills}
                  onChange={handleChange}
                  placeholder="JavaScript, React, Node.js"
                />

                <small>
                  Separate skills with commas.
                </small>

              </div>


              {/* ELIGIBILITY */}


              {/* BUTTONS */}

              <div className="modal-actions">

                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>


                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >

                  {saving
                    ? "Adding..."
                    : "Add Student"}

                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default Students;