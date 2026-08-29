import { useEffect, useState } from "react";
import {
  getDrives,
  getShortlisted,
} from "../services/api";

function Shortlisted() {
  const [drives, setDrives] = useState([]);
  const [selectedDrive, setSelectedDrive] = useState("");
  const [students, setStudents] = useState([]);

  const [loadingDrives, setLoadingDrives] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(false);

  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  /*
   * Load interview drives.
   */
  useEffect(() => {
    loadDrives();
  }, []);

  const loadDrives = async () => {
    try {
      setLoadingDrives(true);

      const response = await getDrives();

      setDrives(response.data.drives || []);
    } catch (error) {
      console.error(
        "Error loading drives:",
        error
      );

      setErrorMessage(
        error.response?.data?.message ||
          "Unable to load interview drives."
      );
    } finally {
      setLoadingDrives(false);
    }
  };

  /*
   * Shortlist students for selected drive.
   */
  const handleShortlist = async () => {
    if (!selectedDrive) {
      setErrorMessage(
        "Please select an interview drive."
      );

      return;
    }

    try {
      setLoadingStudents(true);
      setMessage("");
      setErrorMessage("");

      const response =
        await getShortlisted(
          selectedDrive
        );

      setStudents(
        response.data.students || []
      );

      setMessage(
        `${response.data.eligibleCount || 0} students shortlisted successfully.`
      );

    } catch (error) {
      console.error(
        "Shortlisting error:",
        error
      );

      setStudents([]);

      setErrorMessage(
        error.response?.data?.message ||
          "Unable to shortlist students."
      );
    } finally {
      setLoadingStudents(false);
    }
  };

  if (loadingDrives) {
    return (
      <div className="loading-screen">
        Loading interview drives...
      </div>
    );
  }

  return (
    <div className="page">

      {/* HEADER */}

      <div className="page-header">

        <div>
          <h1>
            Shortlisted Students
          </h1>

          <p>
            Select an interview drive and
            shortlist eligible students.
          </p>
        </div>

      </div>


      {/* MESSAGES */}

      {message && (
        <div className="success-message">
          {message}
        </div>
      )}

      {errorMessage && (
        <div className="error-message">
          {errorMessage}
        </div>
      )}


      {/* DRIVE SELECTION */}

      <div className="page-card">

        <div className="page-card-header">

          <div>
            <h2>
              Select Interview Drive
            </h2>

            <p>
              Shortlisting is performed
              separately for each drive.
            </p>
          </div>

        </div>


        <div className="shortlist-controls">

          <select
            value={selectedDrive}
            onChange={(event) => {
              setSelectedDrive(
                event.target.value
              );

              setStudents([]);
              setMessage("");
              setErrorMessage("");
            }}
          >

            <option value="">
              Select an interview drive
            </option>

            {drives.map((drive) => (

              <option
                key={drive._id}
                value={drive._id}
              >
                {drive.company?.name ||
                  "Unknown Company"}
                {" — "}
                {drive.company?.role ||
                  "Interview"}
                {" — "}
                {drive.startDate
                  ? new Date(
                      drive.startDate
                    ).toLocaleDateString(
                      "en-IN"
                    )
                  : ""}
              </option>

            ))}

          </select>


          <button
            className="primary-button"
            onClick={handleShortlist}
            disabled={
              loadingStudents ||
              !selectedDrive
            }
          >
            {loadingStudents
              ? "Shortlisting..."
              : "⭐ Shortlist Students"}
          </button>

        </div>

      </div>


      {/* STUDENT LIST */}

      <div className="page-card">

        <div className="page-card-header">

          <div>

            <h2>
              Shortlisted Students
            </h2>

            <p>
              {students.length} eligible
              students
            </p>

          </div>

          {students.length > 0 && (
            <span className="count-badge">
              {students.length} Shortlisted
            </span>
          )}

        </div>


        {students.length === 0 ? (

          <div className="empty">
            Select an interview drive and
            click "Shortlist Students".
          </div>

        ) : (

          <div className="table-container">

            <table>

              <thead>

                <tr>
                  <th>Student</th>
                  <th>USN</th>
                  <th>Department</th>
                  <th>Year</th>
                  <th>CGPA</th>
                  <th>Skills</th>
                  <th>Eligibility</th>
                </tr>

              </thead>


              <tbody>

                {students.map(
                  (student) => (

                    <tr
                      key={student._id}
                    >

                      {/* STUDENT */}

                      <td>

                        <div className="student-cell">

                          <div className="student-avatar">
                            {student.name
                              ?.charAt(0)
                              ?.toUpperCase() ||
                              "S"}
                          </div>

                          <div>

                            <strong>
                              {student.name}
                            </strong>

                            <small>
                              {student.email ||
                                "-"}
                            </small>

                          </div>

                        </div>

                      </td>


                      {/* USN */}

                      <td>
                        {student.usn ||
                          "-"}
                      </td>


                      {/* DEPARTMENT */}

                      <td>
                        {student.department ||
                          "-"}
                      </td>


                      {/* YEAR */}

                      <td>
                        {student.year ||
                          "-"}
                      </td>


                      {/* CGPA */}

                      <td>
                        <strong>
                          {student.cgpa ??
                            "-"}
                        </strong>
                      </td>


                      {/* SKILLS */}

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


                      {/* ELIGIBILITY */}

                      <td>

                        <span className="eligibility eligible">
                          Eligible
                        </span>

                      </td>

                    </tr>

                  )
                )}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>
  );
}

export default Shortlisted;