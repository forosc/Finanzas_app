import apiClient from "api/apiClient";
import { mapReportViews } from "mappers/reportsMappers";

export async function getOperationsReport(params = {}) {
  const { data } = await apiClient.get("/api/reports/operations", { params });
  return data;
}

/** `GET /api/reports/views` — catálogo de vistas expuestas por el API. */
export async function getReportViews() {
  const { data } = await apiClient.get("/api/reports/views");
  return mapReportViews(data);
}

/**
 * Swagger documenta `Accept: text/plain`; Kestrel suele responder `Content-Type: application/json`
 * con el mismo cuerpo. No usar `responseType: "text"` aquí: fuerza texto crudo y rompe el parseo
 * frente a JSON nativo de Axios.
 * @param {unknown} data
 */
export function normalizeReportResponseBody(data) {
  if (typeof data !== "string") return data;
  const t = data.trim().replace(/^\uFEFF/, "");
  if (t === "" || t === "null") return null;
  if (t.startsWith("{") || t.startsWith("[")) {
    try {
      return JSON.parse(t);
    } catch {
      return data;
    }
  }
  return data;
}

/**
 * Ejecuta la vista (GET path devuelto por cada ítem, p. ej. `/api/reports/trazabilidad`).
 * @param {string} requestPath
 * @param {Record<string, string | number | boolean | undefined>} [params]
 */
export async function fetchReport(requestPath, params = {}) {
  const { data } = await apiClient.get(requestPath, {
    params,
    headers: {
      Accept: "text/plain",
    },
  });
  return normalizeReportResponseBody(data);
}
