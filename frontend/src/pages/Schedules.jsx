import { useEffect, useState } from "react";
import { getSlots, recordDelay } from "../services/api";

function Schedules() {
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);

  const [delaySlot, setDelaySlot] = useState(null);
  const [actualEndTime, setActualEndTime] = useState("");
  const [savingDelay, setSavingDelay] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadSlots();
  }, []);

  const loadSlots = async () => {
    try {
      const response = await getSlots();

      setSlots(response.data.slots || []);
    } catch (error) {
      console.error(
        "Error loading schedules:",
        error
      );
    } finally {
      setLoading(false);
    }
  };

  /*
   * Format date/time for display.
   */
  const formatDateTime = (value) => {
    if (!value) {
      return "—";
    }

    return new Date(value).toLocaleString(
      "en-IN",
      {
        dateStyle: "short",
        timeStyle: "short",
      }
    );
  };

  /*
   * Status CSS class.
   */
  const getStatusClass = (status) => {
    return `schedule-status ${status}`;
  };

  /*
   * Open delay modal.
   */
  const openDelayModal = (slot) => {
    setDelaySlot(slot);
    setActualEndTime("");
    setMessage("");
  };

  /*
   * Close delay modal.
   */
  const closeDelayModal = () => {
    if (savingDelay) {
      return;
    }

    setDelaySlot(null);
    setActualEndTime("");
  };

  /*
   * Record actual interview end time.
   *
   * Backend will:
   *
   * 1. Store actualEndTime.
   * 2. Calculate delay.
   * 3. Find later interviews for the same student.
   * 4. Reschedule them.
   * 5. Preserve original schedule.
   */
  const handleRecordDelay = async () => {
    if (!delaySlot) {
      return;
    }

    if (!actualEndTime) {
      setMessage(
        "Please select the actual interview end time."
      );

      return;
    }

    try {
      setSavingDelay(true);
      setMessage("");

      const actualEnd =
        new Date(actualEndTime);

      if (Number.isNaN(actualEnd.getTime())) {
        setMessage(
          "Please enter a valid date and time."
        );

        return;
      }

      /*
       * Actual end cannot be before
       * the planned start.
       */
      const plannedStart =
        new Date(delaySlot.startTime);

      if (actualEnd < plannedStart) {
        setMessage(
          "Actual end time cannot be before the planned start time."
        );

        return;
      }

      await recordDelay(
        delaySlot._id,
        actualEnd.toISOString()
      );

      setMessage(
        "Interview delay recorded and later interviews rescheduled successfully."
      );

      /*
       * Close modal.
       */
      setDelaySlot(null);
      setActualEndTime("");

      /*
       * Reload schedules so the
       * rescheduled slots appear immediately.
       */
      await loadSlots();

    } catch (error) {
      console.error(
        "Delay recording error:",
        error
      );

      setMessage(
        error.response?.data?.message ||
          "Unable to record interview delay."
      );
    } finally {
      setSavingDelay(false);
    }
  };

  /*
   * Loading state.
   */
  if (loading) {
    return (
      <div className="loading-screen">
        <h2>
          Loading interview schedules...
        </h2>
      </div>
    );
  }

  return (
    <div className="page">

      {/* -------------------------------------------------
          PAGE HEADER
      -------------------------------------------------- */}

      <div className="page-header">

        <div>

          <h1>
            Interview Schedules
          </h1>

          <p>
            View student interview timings,
            panels and rescheduled interviews.
          </p>

        </div>

      </div>


      {/* -------------------------------------------------
          MESSAGE
      -------------------------------------------------- */}

      {message && (
        <div className="success-message">
          {message}
        </div>
      )}


      {/* -------------------------------------------------
          SCHEDULE TABLE
      -------------------------------------------------- */}

      <div className="page-card">

        {slots.length === 0 ? (

          <div className="empty">
            No interview schedules found.
          </div>

        ) : (

          <div className="schedule-table-wrapper">

            <table className="schedule-table">

              <thead>

                <tr>

                  <th>
                    Student
                  </th>

                  <th>
                    Company
                  </th>

                  <th>
                    Panel
                  </th>

                  <th>
                    Original Schedule
                  </th>

                  <th>
                    Current Schedule
                  </th>

                  <th>
                    Actual End
                  </th>

                  <th>
                    Status
                  </th>

                  <th>
                    Action
                  </th>

                </tr>

              </thead>


              <tbody>

                {slots
                  .slice()
                  .sort(
                    (a, b) =>
                      new Date(a.startTime) -
                      new Date(b.startTime)
                  )
                  .map((slot) => (

                    <tr key={slot._id}>

                      {/* STUDENT */}

                      <td>

                        <strong>
                          {slot.student?.name ||
                            "N/A"}
                        </strong>

                      </td>


                      {/* COMPANY */}

                      <td>
                        {slot.drive?.company
                          ?.name || "N/A"}
                      </td>


                      {/* PANEL */}

                      <td>
                        Panel{" "}
                        {slot.panelNumber}
                      </td>


                      {/* ORIGINAL SCHEDULE */}

                      <td>

                        <div className="time-cell">

                          <span>
                            {formatDateTime(
                              slot.originalStartTime ||
                                slot.startTime
                            )}
                          </span>

                          <span>
                            →
                          </span>

                          <span>
                            {formatDateTime(
                              slot.originalEndTime ||
                                slot.endTime
                            )}
                          </span>

                        </div>

                      </td>


                      {/* CURRENT SCHEDULE */}

                      <td>

                        <div className="time-cell">

                          <span>
                            {formatDateTime(
                              slot.startTime
                            )}
                          </span>

                          <span>
                            →
                          </span>

                          <span>
                            {formatDateTime(
                              slot.endTime
                            )}
                          </span>

                        </div>

                      </td>


                      {/* ACTUAL END */}

                      <td>

                        {slot.actualEndTime
                          ? formatDateTime(
                              slot.actualEndTime
                            )
                          : "—"}

                      </td>


                      {/* STATUS */}

                      <td>

                        <span
                          className={getStatusClass(
                            slot.status
                          )}
                        >
                          {slot.status}
                        </span>

                      </td>


                      {/* ACTION */}

                      <td>

                        {slot.status ===
                          "scheduled" && (

                          <button
                            className="secondary-button"
                            onClick={() =>
                              openDelayModal(
                                slot
                              )
                            }
                          >
                            ⏱ Record Delay
                          </button>

                        )}


                        {slot.status ===
                          "rescheduled" && (

                          <span className="rescheduled-label">
                            Rescheduled
                          </span>

                        )}

                        {slot.status ===
                          "in-progress" && (

                          <span>
                            Interview in progress
                          </span>

                        )}

                        {slot.status ===
                          "completed" && (

                          <span>
                            Completed
                          </span>

                        )}

                        {slot.status ===
                          "cancelled" && (

                          <span>
                            Cancelled
                          </span>

                        )}

                      </td>

                    </tr>

                  ))}

              </tbody>

            </table>

          </div>

        )}

      </div>


      {/* -------------------------------------------------
          DELAY MODAL
      -------------------------------------------------- */}

      {delaySlot && (

        <div className="modal-overlay">

          <div className="delay-modal">

            <h2>
              Record Interview Delay
            </h2>


            <p>

              <strong>
                {delaySlot.student?.name ||
                  "Student"}
              </strong>

              {" — "}

              {delaySlot.drive?.company
                ?.name || "Company"}

            </p>


            {/* PLANNED INFORMATION */}

            <div className="delay-info">

              <div>

                <small>
                  Planned Start
                </small>

                <strong>
                  {formatDateTime(
                    delaySlot.startTime
                  )}
                </strong>

              </div>


              <div>

                <small>
                  Planned End
                </small>

                <strong>
                  {formatDateTime(
                    delaySlot.endTime
                  )}
                </strong>

              </div>

            </div>


            {/* ACTUAL END INPUT */}

            <label>
              Actual Interview End Time
            </label>

            <input
              type="datetime-local"
              value={actualEndTime}
              onChange={(event) =>
                setActualEndTime(
                  event.target.value
                )
              }
            />


            {/* ACTION BUTTONS */}

            <div className="modal-actions">

              <button
                className="secondary-button"
                onClick={
                  closeDelayModal
                }
                disabled={savingDelay}
              >
                Cancel
              </button>


              <button
                className="primary-button"
                onClick={
                  handleRecordDelay
                }
                disabled={
                  savingDelay ||
                  !actualEndTime
                }
              >
                {savingDelay
                  ? "Rescheduling..."
                  : "Record Delay"}
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default Schedules;