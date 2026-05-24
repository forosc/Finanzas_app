import apiClient from "api/apiClient";
import { mapConsultasBaseResponse } from "mappers/consultasBaseMappers";

/** @param {Record<string, unknown>} params */
function cleanQuery(params) {
  const out = {};
  Object.entries(params).forEach(([k, v]) => {
    if (v == null) return;
    if (typeof v === "string") {
      const trimmed = v.trim();
      if (!trimmed) return;
      out[k] = trimmed;
      return;
    }
    if (typeof v === "number") {
      if (!Number.isFinite(v)) return;
      out[k] = v;
      return;
    }
    out[k] = v;
  });
  return out;
}

/** @param {Record<string, unknown>} params */
async function getConsulta(path, params) {
  const { data } = await apiClient.get(path, { params: cleanQuery(params) });
  return mapConsultasBaseResponse(data);
}

/** @param {Record<string, unknown>} params */
export function getSapResumen(params) {
  return getConsulta("/api/consultasBase/sapresumen", params);
}

/** @param {Record<string, unknown>} params */
export function getAltasSuspenciones(params) {
  return getConsulta("/api/consultasBase/altassuspenciones", params);
}

/** @param {Record<string, unknown>} params */
export function getAltasSuspencionesBase(params) {
  return getConsulta("/api/consultasBase/altassuspenciones-base", params);
}

/** @param {Record<string, unknown>} params */
export function getAltasSuspencionesMovil(params) {
  return getConsulta("/api/consultasBase/vw-altassuspencionesmovil", params);
}
