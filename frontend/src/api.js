import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api/auth";

// withCredentials lets the browser send/receive the httpOnly refresh-token cookie
const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

// In-memory access token. Deliberately NOT in localStorage, so it can't be
// read by injected/malicious JS the way localStorage can (helps limit XSS impact).
// It resets on page refresh, which is why we call /refresh-token on app load.
let accessToken = null;

export function setAccessToken(token) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// If a request fails with 403 (expired access token), try refreshing once
// and retry the original request before giving up.
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 403 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const { data } = await api.post("/refresh-token");
        setAccessToken(data.accessToken);
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        setAccessToken(null);
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export default api;
