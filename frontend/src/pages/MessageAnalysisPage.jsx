import { useState } from "react";
import { analyzeMessage, checkHealth } from "../api";

function MessageAnalysisPage() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const onAnalyze = async () => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage) {
      setError("Please enter a chat message to analyze.");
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

      const data = await analyzeMessage(trimmedMessage);
      console.log("Message analyzer UI received:", data);
      setResult(data);
      setSuccess("Message analysis completed successfully.");
    } catch (err) {
      console.error("Message analyzer request failed:", err);
      if (err.code === "BACKEND_DISCONNECTED") {
        setError("Backend disconnected");
      } else if (err.code === "SERVER_ERROR") {
        setError("Server error");
      } else if (err.code === "TIMEOUT") {
        setError("Timeout");
      } else if (err.code === "VALIDATION_ERROR") {
        setError(err.message);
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
        <h2>Message Analysis</h2>
        <p>Scan messages for phishing, fraud, and suspicious behavior</p>
      </div>

      <div className="panel">
        <label className="input-label" htmlFor="message">
          Paste Chat Message
        </label>
        <textarea
          id="message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Example: Urgent! Your account is blocked. Click here to verify login details."
          rows={7}
        />
        <button type="button" onClick={onAnalyze} disabled={loading}>
          {loading ? "Analyzing..." : "Analyze Message"}
        </button>
        {error && <p className="error-text">{error}</p>}
        {success && <p className="success-text">{success}</p>}
      </div>

      {result && (
        <div className="panel">
          <h3>Analysis Result</h3>
          <p>
            <strong>Risk Level:</strong> {result.riskLevel || "Low"}
          </p>
          <p>
            <strong>Threat Type:</strong> {result.threatType || "none"}
          </p>
          <p>
            <strong>Keywords Detected:</strong>{" "}
            {Array.isArray(result.detectedKeywords) && result.detectedKeywords.length
              ? result.detectedKeywords.join(", ")
              : "None"}
          </p>
          <p>
            <strong>URLs Found:</strong>{" "}
            {Array.isArray(result.detectedUrls) && result.detectedUrls.length
              ? result.detectedUrls.join(", ")
              : "None"}
          </p>
          <p>
            <strong>Recommendation:</strong>{" "}
            {result.recommendation || "Stay alert and verify sender identity."}
          </p>
        </div>
      )}
    </section>
  );
}

export default MessageAnalysisPage;
