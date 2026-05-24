import axios from "axios";

const baseURL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5062").replace(/\/+$/, "");

const apiClient = axios.create({
  baseURL,
  timeout: 120_000,
  headers: {
    "Content-Type": "application/json",
    "X-App-Name": import.meta.env.VITE_APP_NAME ?? "app_inventory_web",
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401) {
      console.warn("[api] 401 No autorizado. El flujo de login aún no está activo.");
    } else if (status === 403) {
      console.warn("[api] 403 Prohibido.");
    } else if (status === 404) {
      console.warn("[api] 404 No encontrado:", error.config?.url);
    } else if (status != null && status >= 500) {
      console.warn("[api] Error del servidor (5xx).");
    }
    return Promise.reject(error);
  }
);

export default apiClient;
