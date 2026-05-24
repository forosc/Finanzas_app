import apiClient from "api/apiClient";
import {
  formatRecalcularConciliacionResponseMessage,
  mapComplementoPorPeriodoResult,
  mapHechosMaterialCatalogoTiposList,
} from "mappers/hechosMaterialAdminMappers";
import {
  mapRecalcularFifoCardexResult,
  mapRecalcularTrazabilidadPorPeriodoResult,
} from "mappers/trazabilidadFifoAdminMappers";
import { normalizeReportResponseBody } from "services/reportsService";

/** `tipoHecho` por defecto para MB5L (coincide con catálogo y rutas admin). */
export const HECHOS_TIPO_BALANCE_MB5L = "balance-mb5l";

/** `GET /api/admin/hechos-material/catalogo-tipos` (§5.10). Requiere JWT. */
export async function getHechosMaterialCatalogoTipos() {
  const { data } = await apiClient.get("/api/admin/hechos-material/catalogo-tipos");
  return mapHechosMaterialCatalogoTiposList(data);
}

/**
 * `POST /api/admin/hechos-material/{tipoHecho}/complemento-por-periodo` (§5.10).
 * @param {string} tipoHecho p. ej. `balance-mb5l`
 * @param {{ periodo: string; cuentaId?: string | null; numeroCuenta?: string | null }} body
 */
/**
 * `GET /api/admin/hechos-material/{tipoHecho}/{idOrCodigoSap}` (§5.10) — p. ej. cURL con `balance-mb5l/1000009`.
 * Requiere JWT. `Accept: text/plain` como en Swagger.
 * @param {string} tipoHecho
 * @param {string} idOrCodigoSap UUID de fila o código SAP (MB5L)
 * @param {Record<string, string | number | undefined>} [query] opcional p. ej. `periodo` yyyyMM
 */
export async function getHechoMaterialByTipoAndId(tipoHecho, idOrCodigoSap, query = {}) {
  const seg = encodeURIComponent(String(tipoHecho).trim());
  const idSeg = encodeURIComponent(String(idOrCodigoSap).trim());
  const { data } = await apiClient.get(`/api/admin/hechos-material/${seg}/${idSeg}`, {
    params: query,
    headers: {
      Accept: "text/plain",
    },
  });
  return normalizeReportResponseBody(data);
}

export async function postComplementoPorPeriodo(tipoHecho, body) {
  const seg = encodeURIComponent(String(tipoHecho).trim());
  const { data } = await apiClient.post(
    `/api/admin/hechos-material/${seg}/complemento-por-periodo`,
    body
  );
  return mapComplementoPorPeriodoResult(data);
}

/**
 * `POST /api/admin/hechos-material/{tipoHecho}/recalcular-conciliacion` — body `{ periodo: yyyyMM }`.
 * Requiere JWT. `Accept: text/plain` (cuerpo puede ser JSON o texto según servidor).
 * @param {string} tipoHecho p. ej. `balance-mb5l`
 * @param {{ periodo: string }} body
 * @returns {Promise<unknown>} cuerpo normalizado (objeto o string)
 */
export async function postRecalcularConciliacion(tipoHecho, body) {
  const seg = encodeURIComponent(String(tipoHecho).trim());
  const { data } = await apiClient.post(
    `/api/admin/hechos-material/${seg}/recalcular-conciliacion`,
    body,
    {
      headers: {
        Accept: "text/plain",
      },
    }
  );
  const normalized = normalizeReportResponseBody(data);
  return { raw: normalized, message: formatRecalcularConciliacionResponseMessage(normalized) };
}

/**
 * `POST /api/admin/hechos-material/{tipoHecho}/recalcular-por-periodo` — trazabilidad MB5T+Z0360 (§5.10).
 * @param {string} tipoHecho p. ej. `trazabilidad-mb5t-z0360`
 * @param {{ mes: number; anio: number; materialId?: string | null; force?: boolean }} body
 */
export async function postHechosMaterialRecalcularTrazabilidadPorPeriodo(tipoHecho, body) {
  const seg = encodeURIComponent(String(tipoHecho).trim());
  const { data } = await apiClient.post(
    `/api/admin/hechos-material/${seg}/recalcular-por-periodo`,
    body
  );
  return mapRecalcularTrazabilidadPorPeriodoResult(data);
}

/**
 * `POST /api/admin/hechos-material/{tipoHecho}/recalcular-por-periodo` — FIFO capas (§5.10).
 * @param {string} tipoHecho p. ej. `fifo-capas`
 * @param {{ periodo: string; materialId?: string | null; force?: boolean }} body
 */
export async function postHechosMaterialRecalcularFifoPorPeriodo(tipoHecho, body) {
  const seg = encodeURIComponent(String(tipoHecho).trim());
  const { data } = await apiClient.post(
    `/api/admin/hechos-material/${seg}/recalcular-por-periodo`,
    body
  );
  return mapRecalcularFifoCardexResult(data);
}
