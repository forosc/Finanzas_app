/**
 * Dominio alineado al backend: `DataLoadRutaResponse` (Id, Ruta, SourceFolderRequested?, EjecutadoEnUtc).
 * POST/PUT suelen aceptar el mismo subconjunto editable: Ruta + SourceFolderRequested.
 */

/** @param {unknown} raw */
export function mapDataLoadRuta(raw) {
  if (raw == null || typeof raw !== "object") {
    return {
      id: 0,
      ruta: "",
      sourceFolderRequested: null,
      ejecutadoEnUtc: null,
      raw: {},
    };
  }
  const o = /** @type {Record<string, unknown>} */ (raw);
  const idVal = o.id ?? o.Id;
  const id = typeof idVal === "string" ? parseInt(idVal, 10) || 0 : Number(idVal) || 0;
  const ejecutado = o.ejecutadoEnUtc ?? o.EjecutadoEnUtc;
  return {
    id,
    ruta: String(o.ruta ?? o.Ruta ?? ""),
    sourceFolderRequested:
      o.sourceFolderRequested != null || o.SourceFolderRequested != null
        ? String(o.sourceFolderRequested ?? o.SourceFolderRequested ?? "")
        : null,
    ejecutadoEnUtc: ejecutado != null ? String(ejecutado) : null,
    raw: o,
  };
}

/**
 * Cuerpo para POST/PUT. Propiedades en camelCase (System.Text.Json en ASP.NET Core).
 * @param {{ ruta: string; sourceFolderRequested?: string | null }} domain
 */
export function toDataLoadRutaApiPayload(domain) {
  const ruta = (domain.ruta || "").trim();
  const src = (domain.sourceFolderRequested || "").trim();
  return {
    ruta,
    sourceFolderRequested: src.length > 0 ? src : null,
  };
}

/** @param {unknown} raw */
export function mapDataLoadFileRow(raw) {
  if (raw == null || typeof raw !== "object") {
    return {
      fileName: "",
      transaction: "",
      success: false,
      message: "",
      stagingRows: 0,
      publicRows: 0,
    };
  }
  const o = /** @type {Record<string, unknown>} */ (raw);
  return {
    fileName: String(o.fileName ?? o.FileName ?? ""),
    transaction: String(o.transaction ?? o.Transaction ?? ""),
    success: Boolean(o.success ?? o.Success),
    message: String(o.message ?? o.Message ?? ""),
    stagingRows: Number(o.stagingRows ?? o.StagingRows ?? 0),
    publicRows: Number(o.publicRows ?? o.PublicRows ?? 0),
  };
}

/** @param {unknown} raw */
export function mapDataLoadByTransaction(raw) {
  if (raw == null || typeof raw !== "object") {
    return { transaction: "", fileCount: 0, successCount: 0, errorCount: 0, success: false };
  }
  const o = /** @type {Record<string, unknown>} */ (raw);
  return {
    transaction: String(o.transaction ?? o.Transaction ?? ""),
    fileCount: Number(o.fileCount ?? o.FileCount ?? 0),
    successCount: Number(o.successCount ?? o.SuccessCount ?? 0),
    errorCount: Number(o.errorCount ?? o.ErrorCount ?? 0),
    success: Boolean(o.success ?? o.Success),
  };
}

/** @param {unknown} raw */
export function mapDataLoadRunResult(raw) {
  if (raw == null || typeof raw !== "object") {
    return {
      success: false,
      message: "",
      filesProcessed: 0,
      successCount: 0,
      errorCount: 0,
      stagingRows: 0,
      publicRows: 0,
      files: [],
      byTransaction: [],
      processedAtUtc: "",
    };
  }
  const o = /** @type {Record<string, unknown>} */ (raw);
  const files = o.files ?? o.Files;
  const byTx = o.byTransaction ?? o.ByTransaction;
  return {
    success: Boolean(o.success ?? o.Success),
    message: String(o.message ?? o.Message ?? ""),
    filesProcessed: Number(o.filesProcessed ?? o.FilesProcessed ?? 0),
    successCount: Number(o.successCount ?? o.SuccessCount ?? 0),
    errorCount: Number(o.errorCount ?? o.ErrorCount ?? 0),
    stagingRows: Number(o.stagingRows ?? o.StagingRows ?? 0),
    publicRows: Number(o.publicRows ?? o.PublicRows ?? 0),
    files: Array.isArray(files) ? files.map(mapDataLoadFileRow) : [],
    byTransaction: Array.isArray(byTx) ? byTx.map(mapDataLoadByTransaction) : [],
    processedAtUtc: String(o.processedAtUtc ?? o.ProcessedAtUtc ?? ""),
  };
}
