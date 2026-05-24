/** @param {unknown} v */
function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

/** @param {unknown} raw */
function mapRows(raw) {
  let list = raw;
  if (raw != null && typeof raw === "object" && !Array.isArray(raw)) {
    const o = /** @type {Record<string, unknown>} */ (raw);
    list = o.items ?? o.Items ?? o.data ?? o.Data ?? o.result ?? o.Result ?? o.rows ?? o.Rows ?? [];
  }
  if (!Array.isArray(list)) return [];
  return list.map((item) => {
    if (item == null || typeof item !== "object" || Array.isArray(item)) {
      return { valor: item ?? "" };
    }
    return /** @type {Record<string, unknown>} */ (item);
  });
}

/** @param {unknown} raw */
export function mapConsultasBaseResponse(raw) {
  const rows = mapRows(raw);
  if (raw == null || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      rows,
      pagination: {
        page: 1,
        pageSize: rows.length || 200,
        totalCount: rows.length,
        totalPages: rows.length ? 1 : 0,
      },
    };
  }

  const o = /** @type {Record<string, unknown>} */ (raw);
  const page = Math.max(1, num(o.page ?? o.Page ?? o.currentPage ?? o.CurrentPage ?? 1));
  const pageSize = Math.max(
    1,
    num(o.pageSize ?? o.PageSize ?? o.itemsPerPage ?? o.ItemsPerPage ?? o.perPage ?? o.PerPage ?? 200)
  );
  const totalCount = Math.max(
    0,
    num(o.totalCount ?? o.TotalCount ?? o.total ?? o.Total ?? o.totalRows ?? o.TotalRows ?? rows.length)
  );
  const totalPagesRaw = num(o.totalPages ?? o.TotalPages);
  const totalPages = totalPagesRaw > 0 ? totalPagesRaw : Math.ceil(totalCount / pageSize);

  return {
    rows,
    pagination: {
      page,
      pageSize,
      totalCount,
      totalPages,
    },
  };
}
