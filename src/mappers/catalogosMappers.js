/**
 * Índice `GET /api/catalogos`: cada ítem define un **segmento** usado en `GET /api/catalogos/{segmento}`.
 * Campos típicos backend: `Segmento`, `NombreMostrar` (u otros sinónimos).
 */

/** @param {unknown} raw */
function mapCatalogoIndexItem(raw) {
  if (typeof raw === "string") {
    const s = raw.trim();
    return { segmento: s, label: s, raw: { segmento: s } };
  }
  if (raw == null || typeof raw !== "object") {
    return { segmento: "", label: "", raw: {} };
  }
  const o = /** @type {Record<string, unknown>} */ (raw);
  const segmento = String(
    o.segmento ?? o.Segmento ?? o.tipo ?? o.Tipo ?? o.clave ?? o.Clave ?? o.key ?? o.Key ?? ""
  ).trim();
  const label = String(
    o.nombreMostrar ?? o.NombreMostrar ?? o.nombre ?? o.Nombre ?? o.name ?? o.Name ?? segmento
  ).trim();
  return {
    segmento,
    label: label || segmento,
    raw: o,
  };
}

/** @param {unknown} raw */
export function mapCatalogosIndex(raw) {
  let list = raw;
  if (raw != null && typeof raw === "object" && !Array.isArray(raw)) {
    const o = /** @type {Record<string, unknown>} */ (raw);
    list =
      o.types ??
      o.Types ??
      o.items ??
      o.Items ??
      o.catalogos ??
      o.Catalogos ??
      o.data ??
      o.Data ??
      [];
  }
  if (!Array.isArray(list)) return [];
  return list.map(mapCatalogoIndexItem).filter((x) => x.segmento.length > 0);
}

/**
 * Página `GET /api/catalogos/{segmento}?page&pageSize` (forma `PageResponse` u homóloga).
 * @param {unknown} raw
 * @param {string} segmento
 * @param {string} displayName
 */
/**
 * Fila de `GET /api/catalogos/cuentas` (complemento conciliación / hechos material).
 * @param {unknown} raw
 * @returns {{ cuentaId: string; numeroCuenta: string; nombreCuenta: string }}
 */
export function mapCuentaContableRow(raw) {
  if (raw == null || typeof raw !== "object") {
    return { cuentaId: "", numeroCuenta: "", nombreCuenta: "" };
  }
  const o = /** @type {Record<string, unknown>} */ (raw);
  return {
    cuentaId: String(o.cuentaId ?? o.CuentaId ?? "").trim(),
    numeroCuenta: String(o.numeroCuenta ?? o.NumeroCuenta ?? "").trim(),
    nombreCuenta: String(o.nombreCuenta ?? o.NombreCuenta ?? "").trim(),
  };
}

export function mapCatalogoPage(raw, segmento, displayName) {
  if (raw == null || typeof raw !== "object") {
    return {
      segmento,
      tableKey: segmento,
      tableName: displayName || segmento,
      totalCount: 0,
      page: 1,
      pageSize: 10,
      data: [],
    };
  }
  const o = /** @type {Record<string, unknown>} */ (raw);
  const items = o.items ?? o.Items ?? o.data ?? o.Data ?? [];
  return {
    segmento,
    tableKey: segmento,
    tableName: displayName || segmento,
    totalCount: Number(o.totalCount ?? o.TotalCount ?? 0),
    page: Number(o.page ?? o.Page ?? 1),
    pageSize: Number(o.pageSize ?? o.PageSize ?? 10),
    data: Array.isArray(items) ? items : [],
  };
}

/**
 * Columnas dinámicas: unión de todas las claves de objeto en las filas (orden estable).
 * @param {unknown[]} rows
 */
export function collectCatalogColumnKeys(rows) {
  const keys = new Set();
  rows.forEach((row) => {
    if (row != null && typeof row === "object" && !Array.isArray(row)) {
      Object.keys(row).forEach((k) => keys.add(k));
    }
  });
  return Array.from(keys).sort((a, b) => a.localeCompare(b, "es", { sensitivity: "base" }));
}

/**
 * Quita columnas de IDs técnicos (no orientadas al usuario final).
 * @param {string[]} keys
 */
export function filterCatalogKeysForDisplay(keys) {
  return keys.filter((k) => !isHiddenCatalogIdColumn(k));
}

/** @param {string} key */
function isHiddenCatalogIdColumn(key) {
  if (typeof key !== "string") return true;
  const t = key.trim();
  if (!t) return true;
  const lower = t.toLowerCase();
  if (lower === "id" || lower === "_id" || lower === "guid" || lower === "uuid") return true;
  if (lower === "identificador") return true;
  if (/_id$/i.test(t)) return true;
  // Propiedades tipo C#: MaterialId, CentroId, etc.
  if (/Id$/.test(t) && t.length > 2) return true;
  return false;
}
