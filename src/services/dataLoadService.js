import apiClient from "api/apiClient";
import {
  mapDataLoadRuta,
  mapDataLoadRunResult,
  toDataLoadRutaApiPayload,
} from "mappers/dataLoadMappers";
import {
  mapMb52LoadCatalogList,
  mapMb52PeriodoContableClear,
  mapMb52PeriodoContableState,
  mapMb52PeriodoContableUpdate,
} from "mappers/mb52PeriodoMappers";

/** @returns {Promise<ReturnType<typeof mapDataLoadRuta>[]>} */
export async function getDataLoadRutas() {
  const { data } = await apiClient.get("/api/data-load/rutas");
  return Array.isArray(data) ? data.map(mapDataLoadRuta) : [];
}

/** @returns {Promise<ReturnType<typeof mapDataLoadRuta>>} */
export async function getDataLoadRuta(id) {
  const { data } = await apiClient.get(`/api/data-load/rutas/${encodeURIComponent(String(id))}`);
  return mapDataLoadRuta(data);
}

/** @returns {Promise<ReturnType<typeof mapDataLoadRuta>>} */
export async function postDataLoadRuta(domainLike) {
  const payload = toDataLoadRutaApiPayload(domainLike);
  const { data } = await apiClient.post("/api/data-load/rutas", payload);
  return mapDataLoadRuta(data);
}

/** @returns {Promise<ReturnType<typeof mapDataLoadRuta>>} */
export async function putDataLoadRuta(id, domainLike) {
  const payload = toDataLoadRutaApiPayload(domainLike);
  const { data } = await apiClient.put(`/api/data-load/rutas/${encodeURIComponent(String(id))}`, payload);
  return mapDataLoadRuta(data);
}

/** @returns {Promise<void>} */
export async function deleteDataLoadRuta(id) {
  await apiClient.delete(`/api/data-load/rutas/${encodeURIComponent(String(id))}`);
}

/** @returns {Promise<ReturnType<typeof mapDataLoadRunResult>>} */
export async function postDataLoadRun(rutaId) {
  const { data } = await apiClient.post("/api/data-load/run", { rutaId: Number(rutaId) });
  return mapDataLoadRunResult(data);
}

/** `GET /api/data-load/mb52/loads` — catálogo MB52 (5.2.1). */
export async function getMb52LoadsCatalog() {
  const { data } = await apiClient.get("/api/data-load/mb52/loads");
  return mapMb52LoadCatalogList(data);
}

/** `GET /api/data-load/mb52/loads/{cleanFileLoadId}/periodo-contable` (5.2.1). */
export async function getMb52PeriodoContable(cleanFileLoadId) {
  const id = encodeURIComponent(String(cleanFileLoadId));
  const { data } = await apiClient.get(`/api/data-load/mb52/loads/${id}/periodo-contable`);
  return mapMb52PeriodoContableState(data);
}

/**
 * `PUT /api/data-load/mb52/loads/{cleanFileLoadId}/periodo-contable`
 * @param {number|string} cleanFileLoadId
 * @param {{ periodoContable?: string | null; fechaContable?: string | null }} body
 */
export async function putMb52PeriodoContable(cleanFileLoadId, body) {
  const id = encodeURIComponent(String(cleanFileLoadId));
  const { data } = await apiClient.put(`/api/data-load/mb52/loads/${id}/periodo-contable`, body);
  return mapMb52PeriodoContableUpdate(data);
}

/** `DELETE /api/data-load/mb52/loads/{cleanFileLoadId}/periodo-contable` */
export async function deleteMb52PeriodoContable(cleanFileLoadId) {
  const id = encodeURIComponent(String(cleanFileLoadId));
  const { data } = await apiClient.delete(`/api/data-load/mb52/loads/${id}/periodo-contable`);
  return mapMb52PeriodoContableClear(data);
}
