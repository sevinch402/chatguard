import { useState } from "react";
import { checkHealth, checkLink } from "../api";

function LinkCheckerPage() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const onCheck = async () => {
    const trimmedUrl = url.trim();

    if (!trimmedUrl) {
      setError("Please enter a URL to check.");
      setSuccess("");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    setSuccess("");

    try {
      const isHealthy = await checkHealth();
      if (!isHealthy) {
        setError("Backend disconnected");
        return;
      }

      const data = await checkLink(trimmedUrl);
      console.log("Link checker UI received:", data);
      setResult(data);
      setSuccess("Link analysis completed successfully.");
    } catch (err) {
      console.error("Link checker request failed:", err);
      if (err.code === "BACKEND_DISCONNECTED") {
        setError("Backend disconnected");
      } else if (err.code === "SERVER_ERROR") {
        setError("Server error");
      } else if (err.code === "TIMEOUT") {
        setError("Timeout");
      } else if (err.code === "VALIDATION_ERROR") {
        setError(err.message === "A valid URL is required." ? "Invalid URL" : err.message);
      } else {
        setError(err.message || "Server error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <section>
      <div className="page-header">
        <h2>Link Checker</h2>
        <p>Inspect URLs for fake login patterns and risky domains</p>
      </div>

      <div className="panel">
        <label className="input-label" htmlFor="url">
          Enter URL
        </label>
        <input
          id="url"
          type="text"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder="https://example.com/login"
        />
        <button type="button" onClick={onCheck} disabled={loading}>
          {loading ? "Checking..." : "Check Link"}
        </button>
        {error && <p className="error-text">{error}</p>}
        {success && <p className="success-text">{success}</p>}
      </div>

      {result && (
        <div className="panel">
          <h3>Link Safety Result</h3>
          <p>
            <strong>Risk Level:</strong> {result.riskLevel}
          </p>
          <p>
            <strong>Status:</strong> {result.status || "Warning"}
          </p>
          <p>
            <strong>Threat Type:</strong> {result.threatType || "unknown"}
          </p>
          <p>
            <strong>Reasons:</strong>{" "}
            {Array.isArray(result.reasons) ? result.reasons.join(", ") : "No reason provided"}
          </p>
          <p>
            <strong>Recommendation:</strong>{" "}
            {result.recommendation || "Proceed carefully and verify link source."}
          </p>
        </div>
      )}
    </section>
  );
}

export default LinkCheckerPage;
