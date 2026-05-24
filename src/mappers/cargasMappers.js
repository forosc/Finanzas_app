/** @param {unknown} raw */
export function mapCargaTableRow(raw) {
  if (raw == null || typeof raw !== "object") {
    return { key: "", name: "", schema: "", rowCount: 0 };
  }
  const o = /** @type {Record<string, unknown>} */ (raw);
  return {
    key: String(o.key ?? o.Key ?? ""),
    name: String(o.name ?? o.Name ?? o.nombreTabla ?? ""),
    schema: String(o.schema ?? o.Schema ?? ""),
    rowCount: Number(o.rowCount ?? o.RowCount ?? 0),
  };
}

/** @param {unknown[]} list */
export function mapCargaTableList(list) {
  if (!Array.isArray(list)) return [];
  return list.map(mapCargaTableRow);
}

/**
 * @param {unknown} raw
 * @returns {{ tableKey: string; tableName: string; totalCount: number; page: number; pageSize: number; data: unknown[] }}
 */
export function mapCargaDataPage(raw) {
  if (raw == null || typeof raw !== "object") {
    return { tableKey: "", tableName: "", totalCount: 0, page: 1, pageSize: 10, data: [] };
  }
  const o = /** @type {Record<string, unknown>} */ (raw);
  const data = o.data ?? o.Data;
  return {
    tableKey: String(o.tableKey ?? o.TableKey ?? ""),
    tableName: String(o.tableName ?? o.TableName ?? ""),
    totalCount: Number(o.totalCount ?? o.TotalCount ?? 0),
    page: Number(o.page ?? o.Page ?? 1),
    pageSize: Number(o.pageSize ?? o.PageSize ?? 10),
    data: Array.isArray(data) ? data : [],
  };
}
