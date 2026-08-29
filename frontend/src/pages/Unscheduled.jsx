import { useEffect, useState } from "react";
import axios from "axios";

function Unscheduled() {
  const [interviews, setInterviews] =
    useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const response =
        await axios.get(
          "http://localhost:5000/api/schedule/unscheduled"
        );

      setInterviews(
        response.data.interviews || []
      );
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>
            Unscheduled Interviews
          </h1>

          <p>
            Interviews that could not be
            scheduled.
          </p>
        </div>
      </div>

      <div className="page-card">

        <table className="table">

          <thead>
            <tr>
              <th>Student</th>
              <th>Company</th>
              <th>Reason</th>
            </tr>
          </thead>

          <tbody>

            {interviews.map(
              (item, index) => (
                <tr key={index}>
                  <td>
                    {item.studentName}
                  </td>

                  <td>
                    {item.company}
                  </td>

                  <td>
                    {item.reason}
                  </td>
                </tr>
              )
            )}

          </tbody>

        </table>

        {interviews.length === 0 && (
          <div className="empty">
            No unscheduled interviews.
          </div>
        )}

      </div>
    </div>
  );
}

export default Unscheduled;