import apiClient from "api/apiClient";
import { mapNotificationsCatalog, mapNotificationsCapturedPage } from "mappers/notificationsMappers";

function pick(obj, ...keys) {
  for (const k of keys) {
    if (obj && obj[k] !== undefined && obj[k] !== null) return obj[k];
  }
  return undefined;
}

/** @param {Record<string, unknown>} raw */
function normalizeNotificacion(raw) {
  if (!raw || typeof raw !== "object") return null;
  return {
    id: String(pick(raw, "id", "Id") ?? ""),
    tipoEvento: String(pick(raw, "tipoEvento", "TipoEvento") ?? ""),
    titulo: String(pick(raw, "titulo", "Titulo") ?? ""),
    mensaje: String(pick(raw, "mensaje", "Mensaje") ?? ""),
    severidad: String(pick(raw, "severidad", "Severidad") ?? ""),
    estado: String(pick(raw, "estado", "Estado") ?? ""),
    leida: Boolean(pick(raw, "leida", "Leida")),
    fechaEvento: String(pick(raw, "fechaEvento", "FechaEvento") ?? ""),
    recursoRelacionado: pick(raw, "recursoRelacionado", "RecursoRelacionado") ?? null,
    metadataJson: pick(raw, "metadataJson", "MetadataJson") ?? null,
    createdBy: pick(raw, "createdBy", "CreatedBy") ?? null,
    createdAtUtc: String(pick(raw, "createdAtUtc", "CreatedAtUtc") ?? ""),
    updatedBy: pick(raw, "updatedBy", "UpdatedBy") ?? null,
    updatedAtUtc: String(pick(raw, "updatedAtUtc", "UpdatedAtUtc") ?? ""),
  };
}

/**
 * @param {{
 *   tipoEvento?: string;
 *   severidad?: string;
 *   estado?: string;
 *   leida?: boolean;
 *   q?: string;
 *   fromUtc?: string;
 *   toUtc?: string;
 *   page?: number;
 *   pageSize?: number;
 * }} [params]
 */
/** Catálogo de valores para filtros (`GET /api/notifications/catalog`). */
export async function getNotificationsCatalog() {
  const { data } = await apiClient.get("/api/notifications/catalog");
  return mapNotificationsCatalog(data);
}

/**
 * Eventos capturados por el middleware (`GET /api/notifications/captured`).
 * @param {{ page?: number; pageSize?: number; [key: string]: unknown }} [params]
 */
export async function getNotificationsCaptured(params = {}) {
  const { data } = await apiClient.get("/api/notifications/captured", { params });
  return mapNotificationsCapturedPage(data);
}

export async function getNotificaciones(params = {}) {
  const { data } = await apiClient.get("/api/notifications", { params });
  const rawItems = pick(data, "items", "Items");
  const items = Array.isArray(rawItems) ? rawItems.map((r) => normalizeNotificacion(r)).filter(Boolean) : [];
  return {
    items,
    page: Number(pick(data, "page", "Page") ?? 1),
    pageSize: Number(pick(data, "pageSize", "PageSize") ?? 25),
    totalCount: Number(pick(data, "totalCount", "TotalCount") ?? 0),
    totalPages: Number(pick(data, "totalPages", "TotalPages") ?? 0),
  };
}

/** @param {string} id */
export async function getNotificacionById(id) {
  const { data } = await apiClient.get(`/api/notifications/${encodeURIComponent(id)}`);
  return normalizeNotificacion(data);
}

/** @param {Record<string, unknown>} body CrearNotificacionRequest */
export async function postNotificacion(body) {
  const { data } = await apiClient.post("/api/notifications", body);
  return normalizeNotificacion(data);
}

/** @param {string} id @param {Record<string, unknown>} body ActualizarNotificacionRequest */
export async function putNotificacion(id, body) {
  const { data } = await apiClient.put(`/api/notifications/${encodeURIComponent(id)}`, body);
  return normalizeNotificacion(data);
}

/** @param {string} id */
export async function deleteNotificacion(id) {
  await apiClient.delete(`/api/notifications/${encodeURIComponent(id)}`);
}
