import axios from "axios";

const DEFAULT_API_URL = import.meta.env.PROD
  ? "https://developerstinder.onrender.com"
  : "http://localhost:3000";

export const API_BASE_URL = (import.meta.env.VITE_API_URL || DEFAULT_API_URL).replace(/\/+$/, "");

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

export default api;
