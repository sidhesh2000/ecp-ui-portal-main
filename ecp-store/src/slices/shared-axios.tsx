import axios, { AxiosHeaders, type InternalAxiosRequestConfig } from "axios";

// Function to get base URL with runtime config fallback
const getBaseUrl = (): string => {
  const baseUrl = (window as any).appConfig?.BASE_URL || process.env.BASE_URL;
  
  // If config not available yet, retry after short delay
  if (!baseUrl && typeof window !== 'undefined') {
    setTimeout(() => {
      const retryUrl = (window as any).appConfig?.BASE_URL;
      if (retryUrl) {
        api.defaults.baseURL = retryUrl;
      }
    }, 100);
  }
  
  return baseUrl;
};

// Create axios instance with baseURL
const api = axios.create({
  baseURL: getBaseUrl(),
  withCredentials: true,
});

/* =========================
   REQUEST INTERCEPTOR
========================= */
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem("token");

    // Axios v1+ safe headers
    config.headers = config.headers ?? new AxiosHeaders();

    // ✅ DO NOT override existing Content-Type
    if (!config.headers.has("Content-Type")) {
      config.headers.set("Content-Type", "application/json");
    }
    // config.headers.set('Content-Type', 'application/json;charset=utf-8');
    config.headers.set("Accept", "application/json;charset=utf-8");

    if (token) {
      config.headers.set("Authorization", `Bearer ${token}`);
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle 401 Unauthorized responses
api.interceptors.response.use(
  // Success response handler
  (response) => {
    window.dispatchEvent(new Event('SESSION_ACTIVITY_EVENT'));
    return response;
  },
  // Error response handler
  async (error) => {
    // Check if it's a 401 error and not a login request
    if (error.response?.status === 401) {
      const requestUrl = error.config?.url || "";

      // Exclude login API from 401 redirect to prevent infinite loops
      // Check for common login endpoints
      const isLoginRequest =
        requestUrl.includes("/auth/login") ||
        requestUrl.includes("/login") ||
        requestUrl.includes("/authenticate");

      if (!isLoginRequest) {
        // Redirect to login page with session expired message
        const loginUrl = "/?message=session-expired";

        // Check if we're in a browser environment
        if (typeof window !== "undefined") {
          localStorage.clear();
          window.location.href = loginUrl;
        }
      }
    }
    if(error.response?.status !== 401){
      window.dispatchEvent(new Event('SESSION_ACTIVITY_EVENT'));
    }
    // Return the rejected promise to maintain the error flow
    return Promise.reject(error);
  }
);

export default api;
