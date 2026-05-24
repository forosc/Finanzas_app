import apiClient from "api/apiClient";
import { mapCargaDataPage, mapCargaTableList } from "mappers/cargasMappers";

export async function getCargasTables() {
  const { data } = await apiClient.get("/api/cargas");
  return mapCargaTableList(data);
}

/**
 * @param {string} tableKey
 * @param {number} page 1-based
 * @param {number} pageSize
 * @param {number | null} [cleanFileLoadId]
 */
export async function getCargasDataPage(tableKey, page, pageSize, cleanFileLoadId = null) {
  const params = { page, pageSize };
  if (cleanFileLoadId != null) params.cleanFileLoadId = cleanFileLoadId;
  const { data } = await apiClient.get(`/api/cargas/${encodeURIComponent(tableKey)}`, { params });
  return mapCargaDataPage(data);
}
