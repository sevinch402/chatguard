import { useEffect, useState } from "react";
import { checkHealth, getReports } from "../api";

function ReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadReports = async () => {
      try {
        const isHealthy = await checkHealth();
        if (!isHealthy) {
          setError("Backend disconnected");
          return;
        }
        const data = await getReports();
        setReports(data);
      } catch (error) {
        console.error("Failed to fetch reports", error);
        if (error.code === "TIMEOUT") {
          setError("Timeout");
        } else if (error.code === "BACKEND_DISCONNECTED") {
          setError("Backend disconnected");
        } else {
          setError("Server error");
        }
      } finally {
        setLoading(false);
      }
    };

    loadReports();
  }, []);

  return (
    <section>
      <div className="page-header">
        <h2>Analysis Reports</h2>
        <p>Stored history of analyzed messages and links</p>
      </div>

      <div className="panel">
        {error && <p className="error-text">{error}</p>}
        {loading ? (
          <p>Loading reports...</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Message / URL</th>
                  <th>Risk Level</th>
                  <th>Date</th>
                  <th>Recommendation</th>
                </tr>
              </thead>
              <tbody>
                {reports.length === 0 ? (
                  <tr>
                    <td colSpan={5}>No reports available yet.</td>
                  </tr>
                ) : (
                  reports.map((report) => (
                    <tr key={report.id}>
                      <td>{report.report_type}</td>
                      <td>{report.input_text}</td>
                      <td>{report.risk_level}</td>
                      <td>{new Date(report.created_at).toLocaleString()}</td>
                      <td>{report.recommendation}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

export default ReportsPage;
