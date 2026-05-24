/** @param {unknown} v */
function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

/** @param {unknown} raw */
export function mapMb52PeriodoContableState(raw) {
  if (raw == null || typeof raw !== "object") {
    return {
      cleanFileLoadId: 0,
      detectedTransaction: "",
      rowCount: 0,
      distinctPeriodosOrdenados: [],
      periodoRepresentativo: null,
      todasMismaPeriodo: false,
    };
  }
  const o = /** @type {Record<string, unknown>} */ (raw);
  const dist = o.distinctPeriodosOrdenados ?? o.DistinctPeriodosOrdenados ?? [];
  return {
    cleanFileLoadId: num(o.cleanFileLoadId ?? o.CleanFileLoadId),
    detectedTransaction: String(o.detectedTransaction ?? o.DetectedTransaction ?? ""),
    rowCount: num(o.rowCount ?? o.RowCount),
    distinctPeriodosOrdenados: Array.isArray(dist) ? dist.map((x) => (x == null ? null : String(x))) : [],
    periodoRepresentativo:
      o.periodoRepresentativo != null || o.PeriodoRepresentativo != null
        ? String(o.periodoRepresentativo ?? o.PeriodoRepresentativo)
        : null,
    todasMismaPeriodo: Boolean(o.todasMismaPeriodo ?? o.TodasMismaPeriodo),
  };
}

/** @param {unknown} raw */
export function mapMb52PeriodoContableUpdate(raw) {
  if (raw == null || typeof raw !== "object") {
    return { rowsUpdated: 0, periodoContable: "" };
  }
  const o = /** @type {Record<string, unknown>} */ (raw);
  return {
    rowsUpdated: num(o.rowsUpdated ?? o.RowsUpdated),
    periodoContable: String(o.periodoContable ?? o.PeriodoContable ?? ""),
  };
}

/** @param {unknown} raw */
export function mapMb52PeriodoContableClear(raw) {
  if (raw == null || typeof raw !== "object") {
    return { rowsUpdated: 0 };
  }
  const o = /** @type {Record<string, unknown>} */ (raw);
  return {
    rowsUpdated: num(o.rowsUpdated ?? o.RowsUpdated),
  };
}

/** @param {unknown} raw */
function mapMb52LoadCatalogItem(raw) {
  if (raw == null || typeof raw !== "object") {
    return { cleanFileLoadId: 0, fileName: "", periodoContable: null };
  }
  const o = /** @type {Record<string, unknown>} */ (raw);
  const id = num(o.cleanFileLoadId ?? o.CleanFileLoadId);
  const name = String(o.fileName ?? o.FileName ?? "");
  const pcRaw =
    o.periodoContable ??
    o.PeriodoContable ??
    o.periodo ??
    o.Periodo ??
    o.periodoRepresentativo ??
    o.PeriodoRepresentativo;
  const periodoContable = pcRaw == null || pcRaw === "" ? null : String(pcRaw).trim();
  return {
    cleanFileLoadId: id,
    fileName: name,
    periodoContable: periodoContable === "" ? null : periodoContable,
  };
}

/**
 * `GET /api/data-load/mb52/loads` — array o `{ items }` (5.2.1).
 * @param {unknown} raw
 * @returns {{ cleanFileLoadId: number; fileName: string; periodoContable: string | null }[]}
 */
export function mapMb52LoadCatalogList(raw) {
  if (raw == null) return [];
  if (Array.isArray(raw)) return raw.map(mapMb52LoadCatalogItem).filter((x) => x.cleanFileLoadId > 0);
  if (typeof raw === "object") {
    const o = /** @type {Record<string, unknown>} */ (raw);
    const items = o.items ?? o.Items;
    if (Array.isArray(items)) return items.map(mapMb52LoadCatalogItem).filter((x) => x.cleanFileLoadId > 0);
  }
  return [];
}

/**
 * Más reciente primero: `cleanFileLoadId` desc (contrato 5.2.1), luego `periodoContable` desc.
 * @param {{ cleanFileLoadId: number; fileName: string; periodoContable: string | null }[]} items
 */
export function sortMb52LoadCatalogNewestFirst(items) {
  const copy = [...items];
  copy.sort((a, b) => {
    if (b.cleanFileLoadId !== a.cleanFileLoadId) return b.cleanFileLoadId - a.cleanFileLoadId;
    const pa = a.periodoContable ?? "";
    const pb = b.periodoContable ?? "";
    if (pb !== pa) return pb.localeCompare(pa);
    return (a.fileName || "").localeCompare(b.fileName || "", undefined, { sensitivity: "base" });
  });
  return copy;
}
