import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5002",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

function normalizeApiError(error) {
  if (error.code === "ECONNABORTED") {
    return {
      code: "TIMEOUT",
      message: "Timeout",
    };
  }

  if (!error.response) {
    return {
      code: "BACKEND_DISCONNECTED",
      message: "Backend disconnected",
    };
  }

  const { status, data } = error.response;
  const serverMessage = data?.error || data?.message || "Server error";

  if (status === 400) {
    return {
      code: "VALIDATION_ERROR",
      message: serverMessage,
    };
  }

  if (status >= 500) {
    return {
      code: "SERVER_ERROR",
      message: "Server error",
    };
  }

  return {
    code: "REQUEST_FAILED",
    message: serverMessage,
  };
}

function throwNormalizedError(error) {
  const normalized = normalizeApiError(error);
  throw normalized;
}

export const analyzeMessage = async (message) => {
  try {
    const response = await api.post("/analyze-message", { message });
    console.log("analyze-message response:", response.data);
    return response.data;
  } catch (error) {
    console.error("analyze-message error:", error);
    throwNormalizedError(error);
  }
};

export const checkLink = async (url) => {
  try {
    const response = await api.post("/check-link", { url });
    console.log("check-link response:", response.data);
    return response.data;
  } catch (error) {
    console.error("check-link error:", error);
    throwNormalizedError(error);
  }
};

export const getReports = async () => {
  try {
    const response = await api.get("/reports");
    console.log("reports response:", response.data);
    return response.data;
  } catch (error) {
    console.error("reports error:", error);
    throwNormalizedError(error);
  }
};

export const checkHealth = async () => {
  try {
    const response = await api.get("/health");
    console.log("health response:", response.data);
    return response.data?.status === "ok";
  } catch (error) {
    console.error("health error:", error);
    throwNormalizedError(error);
  }
};

export default api;
