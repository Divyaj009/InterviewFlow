import { useEffect, useState } from "react";
import { getDrives, autoScheduleDrive } from "../services/api";

function Drives() {
  const [drives, setDrives] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scheduling, setScheduling] = useState(null);
  const [message, setMessage] = useState("");

  const loadDrives = async () => {
    try {
      const response = await getDrives();
      setDrives(response.data.drives || []);
    } catch (error) {
      console.error("Error loading drives:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDrives();
  }, []);

  const handleAutoSchedule = async (driveId) => {
    try {
      setScheduling(driveId);
      setMessage("");

      const response = await autoScheduleDrive(driveId);

      setMessage(
        `Scheduled ${response.data.scheduledCount} student(s) successfully.`
      );

      await loadDrives();
    } catch (error) {
      console.error("Scheduling error:", error);

      setMessage(
        error.response?.data?.message ||
          "Unable to schedule this drive."
      );
    } finally {
      setScheduling(null);
    }
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <h2>Loading interview drives...</h2>
      </div>
    );
  }

  return (
    <div className="page">

      <div className="page-header">

        <div>
          <h1>Interview Drives</h1>

          <p>
            Manage company interview drives and automatically
            schedule shortlisted students.
          </p>
        </div>

      </div>

      {message && (
        <div className="success-message">
          {message}
        </div>
      )}

      <div className="drive-grid">

        {drives.map((drive) => (

          <div className="drive-card" key={drive._id}>

            <div className="drive-card-top">

              <div className="company-logo">
                {drive.company?.name
                  ?.charAt(0)
                  ?.toUpperCase() || "C"}
              </div>

              <div>

                <h2>
                  {drive.company?.name || "Unknown Company"}
                </h2>

                <p>
                  {drive.company?.role || "Interview Drive"}
                </p>

              </div>

              <span className={`status ${drive.status}`}>
                {drive.status}
              </span>

            </div>


            <div className="drive-details">

              <div className="drive-detail">

                <span>📅</span>

                <div>
                  <small>Date</small>

                  <strong>
                    {new Date(
                      drive.startDate
                    ).toLocaleDateString("en-IN")}
                  </strong>
                </div>

              </div>


              <div className="drive-detail">

                <span>🕐</span>

                <div>
                  <small>Time</small>

                  <strong>
                    {drive.startTime} - {drive.endTime}
                  </strong>
                </div>

              </div>


              <div className="drive-detail">

                <span>📍</span>

                <div>
                  <small>Location</small>

                  <strong>
                    {drive.location}
                  </strong>
                </div>

              </div>


              <div className="drive-detail">

                <span>👥</span>

                <div>
                  <small>Maximum Students</small>

                  <strong>
                    {drive.maxStudents}
                  </strong>
                </div>

              </div>

            </div>


            <div className="drive-card-bottom">

              <div>

                <small>Interview Duration</small>

                <strong>
                  {drive.durationMinutes} minutes
                </strong>

              </div>

              <button
                className="primary-button"
                onClick={() =>
                  handleAutoSchedule(drive._id)
                }
                disabled={scheduling === drive._id}
              >
                {scheduling === drive._id
                  ? "Scheduling..."
                  : "⚡ Auto Schedule"}
              </button>

            </div>

          </div>

        ))}

      </div>


      {drives.length === 0 && (
        <div className="page-card">
          <div className="empty">
            No interview drives found.
          </div>
        </div>
      )}

    </div>
  );
}

export default Drives;