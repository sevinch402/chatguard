import { useEffect, useMemo, useState } from "react";
import { checkHealth, getReports } from "../api";
import SummaryCard from "../components/SummaryCard";
import ProgressStat from "../components/ProgressStat";

function DashboardPage() {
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
        console.error("Failed to load reports", error);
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

  const stats = useMemo(() => {
    const total = reports.length;
    const safe = reports.filter((item) => item.risk_level === "Low").length;
    const suspicious = reports.filter((item) => item.risk_level !== "Low").length;
    const phishing = reports.filter((item) =>
      item.threat_type.toLowerCase().includes("phishing")
    ).length;

    return { total, safe, suspicious, phishing };
  }, [reports]);

  return (
    <section>
      <div className="page-header">
        <h2>Cybersecurity Dashboard</h2>
        <p>Live security intelligence for chat messages and links</p>
      </div>

      <div className="grid-cards">
        <SummaryCard title="Total Messages Scanned" value={stats.total} />
        <SummaryCard title="Safe Messages" value={stats.safe} tone="safe" />
        <SummaryCard
          title="Suspicious Messages"
          value={stats.suspicious}
          tone="warning"
        />
        <SummaryCard
          title="Phishing Links Detected"
          value={stats.phishing}
          tone="danger"
        />
      </div>

      <div className="panel">
        <h3>Threat Distribution</h3>
        {error && <p className="error-text">{error}</p>}
        {loading ? (
          <p>Loading dashboard metrics...</p>
        ) : (
          <div className="progress-list">
            <ProgressStat
              label="Safe Traffic"
              value={stats.safe}
              total={stats.total}
              colorClass="green"
            />
            <ProgressStat
              label="Suspicious Traffic"
              value={stats.suspicious}
              total={stats.total}
              colorClass="amber"
            />
            <ProgressStat
              label="Phishing Indicators"
              value={stats.phishing}
              total={stats.total}
              colorClass="red"
            />
          </div>
        )}
      </div>
    </section>
  );
}

export default DashboardPage;
