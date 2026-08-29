import { useEffect, useState } from "react";
import { Link, Routes, Route } from "react-router-dom";

import {
  getStudents,
  getCompanies,
  getDrives,
  getSlots,
  studentWithdrawal,
  panelUnavailable,
  roomUnavailable,
  delayInterview,
} from "./services/api";
import Students from "./pages/Students";
import Companies from "./pages/Companies";
import Drives from "./pages/Drives";
import Schedules from "./pages/Schedules";
import Shortlisted from "./pages/Shortlisted";
import Unscheduled from "./pages/Unscheduled";



function Dashboard() {
  const [students, setStudents] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [drives, setDrives] = useState([]);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    try {
      setLoading(true);

      const [
        studentsResponse,
        companiesResponse,
        drivesResponse,
        slotsResponse,
      ] = await Promise.all([
        getStudents(),
        getCompanies(),
        getDrives(),
        getSlots(),
      ]);

      setStudents(studentsResponse.data.students || []);
      setCompanies(companiesResponse.data.companies || []);
      setDrives(drivesResponse.data.drives || []);
      setSlots(slotsResponse.data.slots || []);
    } catch (error) {
      console.error("Dashboard error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCompanyLate = () => {
    alert("Company Late Replanning Available");
  };

  const handleRoomUnavailable = () => {
    alert("Room Unavailable Replanning Available");
  };

  const handleStudentWithdraw = () => {
    alert("Student Withdrawal Available");
  };

  const handlePanelUnavailable = () => {
    alert("Panel Unavailable Replanning Available");
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const scheduledSlots = slots.filter(
    (slot) =>
      slot.status === "scheduled" ||
      slot.status === "rescheduled"
  );

  const completedSlots = slots.filter(
    (slot) => slot.status === "completed"
  );

  if (loading) {
    return (
      <div className="loading-screen">
        <h2>Loading InterviewFlow...</h2>
      </div>
    );
  }

  return (
    <div className="page">

      <div className="topbar">
        <div>
          <h1>Dashboard</h1>

          <p>
            Welcome back! Here's what's happening with your
            placement interviews.
          </p>

        </div>

        <button
          className="refresh-button"
          onClick={loadDashboard}
        >
          ↻ Refresh
        </button>
      </div>

      {/* KPI CARDS */}

      <section className="stats-grid">

        <div className="stat-card">
          <div className="stat-icon blue">👨‍🎓</div>

          <div>
            <span>Total Students</span>
            <h2>{students.length}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple">🏢</div>

          <div>
            <span>Companies</span>
            <h2>{companies.length}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">📅</div>

          <div>
            <span>Interview Drives</span>
            <h2>{drives.length}</h2>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">✓</div>

          <div>
            <span>Scheduled Interviews</span>
            <h2>{scheduledSlots.length}</h2>
          </div>
        </div>

        <div className="stat-card">
        <div className="stat-icon blue">🚪</div>

        <div>
          <span>Total Rooms</span>
          <h2>20</h2>
        </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">⚠️</div>

          <div>
            <span>Withdrawn Students</span>
            <h2>
              {
                students.filter(
                  (student) => student.withdrawn
                ).length
              }
            </h2>
          </div>
        </div>



      </section>

      {/* CONTENT */}

      <section className="content-grid">

        {/* INTERVIEW TABLE */}

        <div className="panel">

          <div className="panel-header">

            <div>
              <h2>Interview Schedule</h2>
              <p>Latest scheduled interviews</p>
            </div>

            <span className="count-badge">
              {slots.length} Total
            </span>

          </div>

          <div className="table-container">

            <table>

              <thead>
                <tr>
                  <th>Student</th>
                  <th>Company</th>
                  <th>Date & Time</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>

                {slots.slice(0, 8).map((slot) => (

                  <tr key={slot._id}>

                    <td>

                      <div className="student-cell">

                        <div className="student-avatar">
                          {slot.student?.name
                            ?.charAt(0)
                            ?.toUpperCase() || "S"}
                        </div>

                        <div>

                          <strong>
                            {slot.student?.name ||
                              "Unknown Student"}
                          </strong>

                          <small>
                            {slot.student?.usn || "-"}
                          </small>

                        </div>

                      </div>

                    </td>

                    <td>

                      <strong>
                        {slot.drive?.company?.name ||
                          "Unknown Company"}
                      </strong>

                      <small className="table-subtext">
                        {slot.drive?.company?.role || ""}
                      </small>

                    </td>

                    <td>

                      <strong>
                        {new Date(
                          slot.startTime
                        ).toLocaleDateString("en-IN")}
                      </strong>

                      <small className="table-subtext">

                        {new Date(
                          slot.startTime
                        ).toLocaleTimeString(
                          "en-IN",
                          {
                            hour: "2-digit",
                            minute: "2-digit",
                          }
                        )}

                        {" - "}

                        {new Date(
                          slot.endTime
                        ).toLocaleTimeString(
                          "en-IN",
                          {
                            hour: "2-digit",
                            minute: "2-digit",
                          }
                        )}

                      </small>

                    </td>

                    <td>

                      <span
                        className={`status ${slot.status}`}
                      >
                        {slot.status}
                      </span>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

            {slots.length === 0 && (
              <div className="empty">
                No interviews scheduled yet.
              </div>
            )}

          </div>

        </div>

        {/* RIGHT SIDE */}

        <div>

          {/* OVERVIEW */}

          <div className="panel">

            <div className="panel-header">

              <div>
                <h2>Placement Overview</h2>
                <p>Current system status</p>
              </div>

            </div>

            <div className="overview-list">

              <div className="overview-item">
                <span>Eligible Students</span>

                <strong>
                  {
                    students.filter(
                      (student) => student.eligible
                    ).length
                  }
                </strong>
              </div>

              <div className="overview-item">
                <span>Scheduled</span>

                <strong>
                  {scheduledSlots.length}
                </strong>
              </div>

              <div className="overview-item">
                <span>Completed</span>

                <strong>
                  {completedSlots.length}
                </strong>
              </div>

              <div className="overview-item">
                <span>Rescheduled</span>

                <strong>
                  {
                    slots.filter(
                      (slot) =>
                        slot.status ===
                        "rescheduled"
                    ).length
                  }
                </strong>
              </div>

            </div>

            <div className="system-status">

              <span className="status-dot"></span>

              <div>

                <strong>
                  Scheduler Online
                </strong>

                <small>
                  Automatic conflict detection active
                </small>

              </div>

            </div>

          </div>

          {/* REPLANNING ACTIONS */}

          <div
            className="panel"
            style={{
              marginTop: "20px",
            }}
          >

            <div className="panel-header">

              <div>
                <h2>Replanning Actions</h2>
                <p>
                  Assignment scenarios
                </p>
              </div>

            </div>

            <div
              style={{
                padding: "20px",
                display: "grid",
                gap: "10px",
              }}
            >

              <button
                className="primary-button"
                onClick={handleCompanyLate}
              >
                Company Late
              </button>

              <button
                className="primary-button"
                onClick={handleRoomUnavailable}
              >
                Room Unavailable
              </button>

              <button
                className="primary-button"
                onClick={handleStudentWithdraw}
              >
                Student Withdraw
              </button>

              <button
                className="primary-button"
                onClick={handlePanelUnavailable}
              >
                Panel Unavailable
              </button>

            </div>

          </div>

        </div>

      </section>

    </div>
  );
}


function Placeholder({ title, description }) {
  return (
    <div className="page">

      <div className="page-header">

        <div>
          <h1>{title}</h1>

          <p>{description}</p>
        </div>

      </div>

      <div className="page-card">

        <div className="empty">
          This section will be built next.
        </div>

      </div>

    </div>
  );
}


function App() {

  return (

    <div className="app">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="logo">

          <div className="logo-icon">
            IF
          </div>

          <div>
            <h2>InterviewFlow</h2>
            <span>Placement System</span>
          </div>

        </div>


        <nav>

          <Link
            to="/"
            className="nav-item"
          >
            <span>📊</span>
            Dashboard
          </Link>


          <Link
            to="/students"
            className="nav-item"
          >
            <span>👨‍🎓</span>
            Students
          </Link>


          <Link
            to="/companies"
            className="nav-item"
          >
            <span>🏢</span>
            Companies
          </Link>


          <Link
            to="/drives"
            className="nav-item"
          >
            <span>📅</span>
            Interview Drives
          </Link>


          <Link
            to="/schedule"
            className="nav-item"
          >
            <span>📅</span>
            Schedules
          </Link>


          <Link
            to="/shortlisted"
            className="nav-item"
          >
            <span>⭐</span>
            Shortlisted
          </Link>


          <Link
            to="/unscheduled"
            className="nav-item"
          >
            <span>⚠️</span>
            Unscheduled
          </Link>

        </nav>


        <div className="sidebar-bottom">

          <div className="admin-card">

            <div className="avatar">
              A
            </div>

            <div>

              <strong>
                Admin
              </strong>

              <small>
                Placement Officer
              </small>

            </div>

          </div>

        </div>

      </aside>


      {/* MAIN */}

      <main className="main">

        <Routes>

          <Route
            path="/"
            element={<Dashboard />}
          />

          <Route
            path="/students"
            element={<Students />}
          />

          <Route
            path="/companies"
            element={<Companies />}
          />

          <Route
            path="/drives"
            element={<Drives />}
          />

          <Route
            path="/schedule"
            element={<Schedules />}
          />

          <Route
            path="/shortlisted"
            element={<Shortlisted />}
          />

          <Route
            path="/unscheduled"
            element={<Unscheduled />}
          />

        </Routes>

      </main>

    </div>
  );
}

export default App;