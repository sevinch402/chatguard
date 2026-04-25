const express = require("express");
const cors = require("cors");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const PORT = process.env.PORT || 5002;

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) {
      return callback(null, true);
    }

    const allowed =
      origin === "http://localhost:5173" ||
      /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin);
    if (allowed) {
      return callback(null, true);
    }

    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: false,
};

app.use(cors(corsOptions));
app.use(express.json());
app.options(/.*/, cors(corsOptions));

app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  if (req.method === "POST") {
    console.log("Incoming request body:", req.body);
  }
  next();
});

const dbPath = path.join(__dirname, "chatguard.db");
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      report_type TEXT NOT NULL,
      input_text TEXT NOT NULL,
      risk_level TEXT NOT NULL,
      threat_type TEXT NOT NULL,
      recommendation TEXT NOT NULL,
      created_at TEXT NOT NULL
    )
  `);
});

const suspiciousMessageKeywords = [
  "urgent",
  "verify",
  "password",
  "login",
  "click here",
  "bank",
  "otp",
  "account blocked",
];

const suspiciousUrlKeywords = [
  "login",
  "verify",
  "secure",
  "account",
  "bank",
  "update",
  "reset",
  "confirm",
  "otp",
  "wallet",
];

const suspiciousDomains = ["bit.ly", "tinyurl.com", "rb.gy", "t.ly", "cutt.ly"];
const suspiciousTlds = [".ru", ".tk", ".xyz", ".top", ".work"];

function extractUrls(text) {
  const regex = /(https?:\/\/[^\s]+|www\.[^\s]+)/gi;
  const matches = text.match(regex);
  return matches ? matches : [];
}

function getRecommendationByRisk(riskLevel) {
  if (riskLevel === "High") {
    return "Do not interact with this message or link. Avoid sharing credentials, verify through official channels, and report it immediately.";
  }
  if (riskLevel === "Medium") {
    return "Proceed carefully. Confirm sender authenticity, avoid clicking unknown links, and never share OTP/password details.";
  }
  return "No major risk indicators were found, but stay alert and verify unexpected requests before taking action.";
}

function analyzeMessageContent(message) {
  const lowerMessage = message.toLowerCase();
  const detectedKeywords = suspiciousMessageKeywords.filter((keyword) =>
    lowerMessage.includes(keyword)
  );
  const detectedUrls = extractUrls(message);

  let score = 0;
  const threatTags = new Set();

  score += detectedKeywords.length * 2;
  score += detectedUrls.length > 0 ? 2 : 0;

  if (
    detectedKeywords.includes("urgent") &&
    (detectedKeywords.includes("login") || detectedKeywords.includes("verify"))
  ) {
    score += 3;
    threatTags.add("phishing");
  }

  if (
    detectedKeywords.includes("bank") ||
    detectedKeywords.includes("otp") ||
    detectedKeywords.includes("password")
  ) {
    score += 2;
    threatTags.add("fraud");
  }

  if (detectedUrls.length > 0) {
    threatTags.add("suspicious link");
  }

  if (
    detectedKeywords.includes("click here") &&
    (detectedKeywords.includes("account blocked") || detectedKeywords.includes("verify"))
  ) {
    score += 2;
    threatTags.add("phishing");
  }

  let riskLevel = "Low";
  if (score >= 8) {
    riskLevel = "High";
  } else if (score >= 4) {
    riskLevel = "Medium";
  }

  if (threatTags.size === 0) {
    threatTags.add("none");
  }

  return {
    riskLevel,
    detectedKeywords,
    detectedUrls,
    threatType: Array.from(threatTags).join(", "),
    recommendation: getRecommendationByRisk(riskLevel),
  };
}

function parseDomain(url) {
  try {
    const normalizedUrl = url.startsWith("http") ? url : `https://${url}`;
    const parsed = new URL(normalizedUrl);
    return parsed.hostname.toLowerCase();
  } catch (error) {
    return "";
  }
}

function checkUrlSafety(url) {
  const lowerUrl = url.toLowerCase();
  const domain = parseDomain(url);
  let score = 0;
  const reasons = [];

  const detectedKeywords = suspiciousUrlKeywords.filter((keyword) =>
    lowerUrl.includes(keyword)
  );

  if (detectedKeywords.length > 0) {
    score += detectedKeywords.length;
    reasons.push("Suspicious keywords in URL");
  }

  if (lowerUrl.includes("@") || lowerUrl.includes("%40")) {
    score += 2;
    reasons.push("Contains obfuscation pattern");
  }

  if (domain && /\d+\.\d+\.\d+\.\d+/.test(domain)) {
    score += 2;
    reasons.push("Uses raw IP address");
  }

  if (suspiciousDomains.some((known) => domain.includes(known))) {
    score += 2;
    reasons.push("Shortened or suspicious domain detected");
  }

  if (suspiciousTlds.some((tld) => domain.endsWith(tld))) {
    score += 1;
    reasons.push("High-risk top-level domain");
  }

  if (domain.split(".").length > 3) {
    score += 1;
    reasons.push("Excessive subdomain structure");
  }

  let status = "Safe";
  let riskLevel = "Low";
  let threatType = "none";

  if (score >= 5) {
    status = "Unsafe";
    riskLevel = "High";
    threatType = "suspicious link";
  } else if (score >= 2) {
    status = "Warning";
    riskLevel = "Medium";
    threatType = "potential phishing";
  }

  return {
    status,
    riskLevel,
    threatType,
    reasons: reasons.length ? reasons : ["No critical issues found"],
    recommendation: getRecommendationByRisk(riskLevel),
  };
}

function saveReport(reportType, inputText, riskLevel, threatType, recommendation) {
  const createdAt = new Date().toISOString();
  const query = `
    INSERT INTO reports (report_type, input_text, risk_level, threat_type, recommendation, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  db.run(query, [reportType, inputText, riskLevel, threatType, recommendation, createdAt]);
}

app.post("/analyze-message", (req, res) => {
  const { message } = req.body;

  if (!message || typeof message !== "string" || !message.trim()) {
    return res
      .status(400)
      .json({ status: "fail", error: "A valid message is required." });
  }

  const normalizedMessage = message.trim();
  const result = analyzeMessageContent(normalizedMessage);
  saveReport(
    "message",
    normalizedMessage,
    result.riskLevel,
    result.threatType,
    result.recommendation
  );

  return res.json(result);
});

app.post("/check-link", (req, res) => {
  const { url } = req.body;

  if (!url || typeof url !== "string" || !url.trim()) {
    return res
      .status(400)
      .json({ status: "fail", error: "A valid URL is required." });
  }

  const normalizedUrl = url.trim();
  if (!parseDomain(normalizedUrl)) {
    return res.status(400).json({ status: "fail", error: "Invalid URL" });
  }

  const result = checkUrlSafety(normalizedUrl);
  saveReport(
    "link",
    normalizedUrl,
    result.riskLevel,
    result.threatType,
    result.recommendation
  );

  return res.json(result);
});

app.get("/reports", (_req, res) => {
  const query = `
    SELECT id, report_type, input_text, risk_level, threat_type, recommendation, created_at
    FROM reports
    ORDER BY datetime(created_at) DESC
    LIMIT 100
  `;

  db.all(query, [], (error, rows) => {
    if (error) {
      return res
        .status(500)
        .json({ status: "fail", error: "Failed to fetch reports." });
    }
    return res.json(rows);
  });
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use((err, _req, res, _next) => {
  console.error("Unhandled backend error:", err);
  res.status(500).json({ status: "fail", error: "Internal server error" });
});

function startServer() {
  return app.listen(PORT, () => {
    console.log(`ChatGuard backend running on http://localhost:${PORT}`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = { app, db, startServer };
