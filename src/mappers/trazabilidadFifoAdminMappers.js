/** @param {unknown} v */
function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function bool(v) {
  return Boolean(v);
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** Si `q` es un GUID, devolverlo como `materialId` opcional para POST admin. */
export function optionalMaterialIdFromSearchText(q) {
  const t = String(q ?? "").trim();
  return UUID_RE.test(t) ? t : undefined;
}

/** @param {unknown} raw */
export function mapRecalcularTrazabilidadPorPeriodoResult(raw) {
  if (raw == null || typeof raw !== "object") {
    return {
      mes: 0,
      anio: 0,
      filasResumenTrazabilidad: 0,
      cargasConsideradas: 0,
      skippedAlreadyUpToDate: false,
      fingerprint: "",
    };
  }
  const o = /** @type {Record<string, unknown>} */ (raw);
  return {
    mes: num(o.mes ?? o.Mes),
    anio: num(o.anio ?? o.Anio),
    filasResumenTrazabilidad: num(o.filasResumenTrazabilidad ?? o.FilasResumenTrazabilidad),
    cargasConsideradas: num(o.cargasConsideradas ?? o.CargasConsideradas),
    skippedAlreadyUpToDate: bool(o.skippedAlreadyUpToDate ?? o.SkippedAlreadyUpToDate),
    fingerprint: String(o.fingerprint ?? o.Fingerprint ?? ""),
  };
}

/** @param {unknown} raw */
export function mapRecalcularFifoCardexResult(raw) {
  if (raw == null || typeof raw !== "object") {
    return {
      fechaCorteUtc: "",
      materialId: null,
      filasFifo: 0,
      materialesProcesados: 0,
      skippedAlreadyUpToDate: false,
      fingerprint: "",
      periodoContableYyyyMm: null,
    };
  }
  const o = /** @type {Record<string, unknown>} */ (raw);
  const mid = o.materialId ?? o.MaterialId;
  return {
    fechaCorteUtc: String(o.fechaCorteUtc ?? o.FechaCorteUtc ?? ""),
    materialId: mid != null ? String(mid) : null,
    filasFifo: num(o.filasFifo ?? o.FilasFifo),
    materialesProcesados: num(o.materialesProcesados ?? o.MaterialesProcesados),
    skippedAlreadyUpToDate: bool(o.skippedAlreadyUpToDate ?? o.SkippedAlreadyUpToDate),
    fingerprint: String(o.fingerprint ?? o.Fingerprint ?? ""),
    periodoContableYyyyMm:
      (o.periodoContableYyyyMm ?? o.PeriodoContableYyyyMm) != null
        ? String(o.periodoContableYyyyMm ?? o.PeriodoContableYyyyMm)
        : null,
  };
}
