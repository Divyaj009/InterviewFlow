import { useEffect, useState } from "react";
import { getCompanies } from "../services/api";

function Companies() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const loadCompanies = async () => {
    try {
      const response = await getCompanies();
      setCompanies(response.data.companies || []);
    } catch (error) {
      console.error("Error loading companies:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCompanies();
  }, []);

  const filteredCompanies =
    companies.filter((company) =>
      company.name
        ?.toLowerCase()
        .includes(
          searchTerm.toLowerCase()
        )
    );

  if (loading) {
    return (
      <div className="loading-screen">
        <h2>Loading companies...</h2>
      </div>
    );
  }

  return (
    <div className="page">

      <div className="page-header">

        <div>
          <h1>Companies</h1>

          <p>
            Manage companies participating in campus placements.
          </p>
        </div>

        <button className="primary-button">
          + Add Company
        </button>

      </div>

      <div className="page-card">

        <div className="page-card-header">

          <div>
            <h2>Company List</h2>

            <p>
              {companies.length} companies registered
            </p>
            <input
              type="text"
              placeholder="Search company..."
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
                <th>Company</th>
                <th>Role</th>
                <th>Package</th>
                <th>Required Skills</th>
                <th>Interview Duration</th>
              </tr>

            </thead>

            <tbody>

              {filteredCompanies.map((company) => (

                <tr key={company._id}>

                  <td>

                    <div className="student-cell">

                      <div className="student-avatar company-avatar">
                        {company.name
                          ?.charAt(0)
                          ?.toUpperCase()}
                      </div>

                      <div>

                        <strong>
                          {company.name}
                        </strong>

                        <small>
                          {company.email || "No email"}
                        </small>

                      </div>

                    </div>

                  </td>

                  <td>
                    {company.role}
                  </td>

                  <td>

                    <strong>
                      ₹{company.package} LPA
                    </strong>

                  </td>

                  <td>

                    <div className="skills">

                      {company.requiredSkills?.length > 0 ? (

                        company.requiredSkills.map(
                          (skill, index) => (
                            <span key={index}>
                              {skill}
                            </span>
                          )
                        )

                      ) : (

                        <span className="no-skills">
                          No specific skills
                        </span>

                      )}

                    </div>

                  </td>

                  <td>

                    <strong>
                      {company.interviewDuration} min
                    </strong>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

          {companies.length === 0 && (
            <div className="empty">
              No companies found.
            </div>
          )}

        </div>

      </div>

    </div>
  );
}

export default Companies;