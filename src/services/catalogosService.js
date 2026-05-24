import apiClient from "api/apiClient";
import { mapCatalogosIndex, mapCatalogoPage, mapCuentaContableRow } from "mappers/catalogosMappers";

/** Índice de tipos de catálogo (`GET /api/catalogos`). */
export async function getCatalogosIndex() {
  const { data } = await apiClient.get("/api/catalogos");
  return mapCatalogosIndex(data);
}

/**
 * Página de filas de un catálogo (`GET /api/catalogos/{segmento}`).
 * @param {string} segmento - segmento de ruta (ej. materiales, centros)
 * @param {number} page - 1-based
 * @param {number} pageSize
 * @param {string} [displayName] - etiqueta para la UI
 */
export async function getCatalogoPage(segmento, page, pageSize, displayName = "") {
  const { data } = await apiClient.get(`/api/catalogos/${encodeURIComponent(segmento)}`, {
    params: { page, pageSize },
  });
  return mapCatalogoPage(data, segmento, displayName);
}

const CUENTAS_PAGE_SIZE = 200;

/**
 * Lista completa de cuentas contables (`GET /api/catalogos/cuentas`), paginando en cliente.
 * @param {number} [maxRows]
 * @returns {Promise<{ cuentaId: string; numeroCuenta: string; nombreCuenta: string }[]>}
 */
export async function getCuentasContablesAll(maxRows = 5000) {
  /** @type {{ cuentaId: string; numeroCuenta: string; nombreCuenta: string }[]} */
  const out = [];
  let page = 1;
  let totalCount = 0;
  do {
    const pack = await getCatalogoPage("cuentas", page, CUENTAS_PAGE_SIZE, "cuentas");
    totalCount = pack.totalCount;
    for (const raw of pack.data) {
      if (out.length >= maxRows) break;
      const row = mapCuentaContableRow(raw);
      if (row.cuentaId || row.numeroCuenta) out.push(row);
    }
    if (pack.data.length === 0) break;
    page += 1;
  } while (out.length < totalCount && out.length < maxRows);
  return out;
}
