import axios from "axios";

const DEFAULT_API_URL = import.meta.env.PROD
  ? "https://developerstinder.onrender.com"
  : "http://localhost:3000";

const configuredApiUrl = import.meta.env.VITE_API_URL;
const isLocalApiUrl =
  configuredApiUrl?.includes("localhost") ||
  configuredApiUrl?.includes("127.0.0.1");

export const API_BASE_URL = (
  import.meta.env.PROD && isLocalApiUrl ? DEFAULT_API_URL : configuredApiUrl || DEFAULT_API_URL
).replace(/\/+$/, "");

export const getOAuthUrl = (provider) => {
  const url = new URL(`${API_BASE_URL}/auth/${provider}`);

  if (typeof window !== "undefined") {
    url.searchParams.set("redirect_to", window.location.origin);
  }

  return url.toString();
};

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
