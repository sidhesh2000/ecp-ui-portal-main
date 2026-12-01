import { a as axios, A as AxiosHeaders } from './index-BQnXp0iK.js';

var define_process_env_default = { };
const getAnalyticsBaseUrl = () => {
  const baseUrl = window.appConfig?.ANALYTICS_BASE_URL || define_process_env_default.ANALYTICS_BASE_URL;
  if (!window.appConfig?.ANALYTICS_BASE_URL && define_process_env_default.ANALYTICS_BASE_URL && typeof window !== "undefined") {
    setTimeout(() => {
      const retryUrl = window.appConfig?.ANALYTICS_BASE_URL;
      if (retryUrl) {
        analyticsApi.defaults.baseURL = retryUrl;
      }
    }, 100);
  }
  return baseUrl;
};
const analyticsApi = axios.create({
  baseURL: getAnalyticsBaseUrl(),
  withCredentials: false
  // Analytics typically doesn't need credentials
});
analyticsApi.interceptors.request.use(
  (config) => {
    config.headers = config.headers ?? new AxiosHeaders();
    if (!config.headers.has("Content-Type")) {
      config.headers.set("Content-Type", "application/json");
    }
    config.headers.set("Accept", "application/json");
    config.headers.set("X-Analytics-Client", "ecp-portal");
    return config;
  },
  (error) => Promise.reject(error)
);
analyticsApi.interceptors.response.use(
  // Success response handler
  (response) => response,
  // Error response handler for analytics (less aggressive than main API)
  async (error) => {
    return Promise.reject(error);
  }
);

export { analyticsApi as default };
