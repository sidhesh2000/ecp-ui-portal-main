import { a as axios, A as AxiosHeaders } from './index-BQnXp0iK.js';

var define_process_env_default = { BASE_URL: "https://bff.us-central-1.tcsecp.com" };
const getBaseUrl = () => {
  const baseUrl = window.appConfig?.BASE_URL || define_process_env_default.BASE_URL;
  return baseUrl;
};
const api = axios.create({
  baseURL: getBaseUrl(),
  withCredentials: true
});
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    config.headers = config.headers ?? new AxiosHeaders();
    if (!config.headers.has("Content-Type")) {
      config.headers.set("Content-Type", "application/json");
    }
    config.headers.set("Accept", "application/json;charset=utf-8");
    if (token) {
      config.headers.set("Authorization", `Bearer ${token}`);
    }
    return config;
  },
  (error) => Promise.reject(error)
);
api.interceptors.response.use(
  // Success response handler
  (response) => {
    window.dispatchEvent(new Event("SESSION_ACTIVITY_EVENT"));
    return response;
  },
  // Error response handler
  async (error) => {
    if (error.response?.status === 401) {
      const requestUrl = error.config?.url || "";
      const isLoginRequest = requestUrl.includes("/auth/login") || requestUrl.includes("/login") || requestUrl.includes("/authenticate");
      if (!isLoginRequest) {
        const loginUrl = "/?message=session-expired";
        if (typeof window !== "undefined") {
          localStorage.clear();
          window.location.href = loginUrl;
        }
      }
    }
    if (error.response?.status !== 401) {
      window.dispatchEvent(new Event("SESSION_ACTIVITY_EVENT"));
    }
    return Promise.reject(error);
  }
);

export { api as default };
