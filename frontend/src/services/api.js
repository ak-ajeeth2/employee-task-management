
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

let isRedirecting = false;

// Attach JWT token automatically
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    // Track the token used for this request
    config._sessionToken = token;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Handle authentication errors globally
api.interceptors.response.use(
  (response) => response,

  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || "";

    const isAuthRequest =
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/register");

    const currentToken = localStorage.getItem("token");
    const requestToken = error.config?._sessionToken;

    if (
      status === 401 &&
      !isAuthRequest &&
      currentToken &&
      requestToken === currentToken &&
      !isRedirecting
    ) {
      isRedirecting = true;

      // Clear invalid authentication session
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      // Redirect to login page
      const basePath = import.meta.env.BASE_URL;

      window.location.replace(
        `${basePath.replace(/\/$/, "")}/login`
      );
    }

    return Promise.reject(error);
  }
);

export default api;
