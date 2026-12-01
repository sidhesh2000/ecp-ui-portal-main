import axios, { AxiosHeaders, type InternalAxiosRequestConfig } from "axios";

// Function to get analytics base URL with runtime config preference
const getAnalyticsBaseUrl = (): string => {
  const baseUrl = (window as any).appConfig?.ANALYTICS_BASE_URL || process.env.ANALYTICS_BASE_URL;
  
  // If config not available yet, retry after short delay
  if (!(window as any).appConfig?.ANALYTICS_BASE_URL && process.env.ANALYTICS_BASE_URL && typeof window !== 'undefined') {
    setTimeout(() => {
      const retryUrl = (window as any).appConfig?.ANALYTICS_BASE_URL;
      if (retryUrl) {
        analyticsApi.defaults.baseURL = retryUrl;
      }
    }, 100);
  }
  
  return baseUrl;
};

const analyticsApi = axios.create({
  baseURL: getAnalyticsBaseUrl(),
  withCredentials: false // Analytics typically doesn't need credentials
});

/* =========================
   REQUEST INTERCEPTOR
========================= */
analyticsApi.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Axios v1+ safe headers
    config.headers = config.headers ?? new AxiosHeaders();

    // Set content type for analytics requests
    if (!config.headers.has("Content-Type")) {
      config.headers.set("Content-Type", "application/json");
    }
    config.headers.set("Accept", "application/json");

    // Optional: Add any analytics-specific headers
    config.headers.set("X-Analytics-Client", "ecp-portal");

    return config;
  },
  (error) => Promise.reject(error)
);

/* =========================
   RESPONSE INTERCEPTOR
========================= */
analyticsApi.interceptors.response.use(
  // Success response handler
  (response) => response,
  // Error response handler for analytics (less aggressive than main API)
  async (error) => {
    // For analytics, we typically want to fail silently
    return Promise.reject(error);
  }
);

export default analyticsApi;