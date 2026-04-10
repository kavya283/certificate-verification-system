import axios from "axios";

// ================= BASE URL =================
const BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

// ================= AXIOS INSTANCE =================
const api = axios.create({
  baseURL: `${BASE_URL}/api`,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
  timeout: 10000,
});

// ================= REQUEST INTERCEPTOR =================
api.interceptors.request.use(
  (config) => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));

      // ✅ Attach token if exists
      if (user?.token) {
        config.headers.Authorization = `Bearer ${user.token}`;
      }
    } catch (err) {
      console.warn("Invalid user in localStorage");
      localStorage.removeItem("user"); // ✅ cleanup corrupted data
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ================= RESPONSE INTERCEPTOR =================
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;

    console.error("API Error:", error?.response?.data || error.message);

    // 🔒 Auto logout on unauthorized
    if (status === 401) {
      localStorage.removeItem("user");

      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    // ⚠️ Timeout handling
    if (error.code === "ECONNABORTED") {
      console.error("Request timeout");
    }

    // 🌐 Network/server down
    if (!error.response) {
      console.error("Network error or backend not running");
    }

    return Promise.reject(error);
  }
);

export default api;
