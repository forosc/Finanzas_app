/** @param {unknown} v */
function asNonEmptyString(v) {
  if (v == null) return "";
  const s = String(v).trim();
  return s;
}

/** @param {unknown} v */
function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

/** @param {unknown} v */
function strArr(v) {
  if (!Array.isArray(v)) return [];
  return v.map((x) => asNonEmptyString(x)).filter(Boolean);
}

/** @param {unknown} raw */
function mapDomainOption(raw) {
  if (typeof raw === "string") {
    const d = raw.trim();
    return { domain: d, label: d };
  }
  if (raw == null || typeof raw !== "object") {
    return { domain: "", label: "" };
  }
  const o = /** @type {Record<string, unknown>} */ (raw);
  const domain = asNonEmptyString(
    o.domain ?? o.Domain ?? o.key ?? o.Key ?? o.value ?? o.Value ?? o.name ?? o.Name ?? o.codigo ?? o.Codigo
  );
  const label = asNonEmptyString(
    o.label ?? o.Label ?? o.displayName ?? o.DisplayName ?? o.nombre ?? o.Nombre ?? o.description ?? o.Description
  );
  return { domain, label: label || domain };
}

/**
 * `GET /api/distribution/domains`
 * @param {unknown} raw
 */
export function mapDistributionDomains(raw) {
  let list = raw;
  if (raw != null && typeof raw === "object" && !Array.isArray(raw)) {
    const o = /** @type {Record<string, unknown>} */ (raw);
    list =
      o.domains ??
      o.Domains ??
      o.items ??
      o.Items ??
      o.data ??
      o.Data ??
      o.values ??
      o.Values ??
      [];
  }
  if (!Array.isArray(list)) return [];
  return list.map(mapDomainOption).filter((x) => x.domain.length > 0);
}

/** @param {unknown} raw */
function mapDistribucionItem(raw) {
  if (raw == null || typeof raw !== "object") {
    return {
      cleanFileLoadId: 0,
      fileName: "",
      domain: "",
      transaction: "",
      status: "",
      message: "",
      publicRows: 0,
    };
  }
  const o = /** @type {Record<string, unknown>} */ (raw);
  return {
    cleanFileLoadId: num(o.cleanFileLoadId ?? o.CleanFileLoadId),
    fileName: asNonEmptyString(o.fileName ?? o.FileName),
    domain: asNonEmptyString(o.domain ?? o.Domain),
    transaction: asNonEmptyString(o.transaction ?? o.Transaction),
    status: asNonEmptyString(o.status ?? o.Status),
    message: asNonEmptyString(o.message ?? o.Message),
    publicRows: num(o.publicRows ?? o.PublicRows),
  };
}

/** @param {unknown} raw */
function mapTableDetailRow(raw) {
  if (raw == null || typeof raw !== "object") {
    return {
      domain: "",
      tableName: "",
      status: "",
      sourceLoads: 0,
      resultCount: 0,
      message: "",
    };
  }
  const o = /** @type {Record<string, unknown>} */ (raw);
  return {
    domain: asNonEmptyString(o.domain ?? o.Domain),
    tableName: asNonEmptyString(o.tableName ?? o.TableName),
    status: asNonEmptyString(o.status ?? o.Status),
    sourceLoads: num(o.sourceLoads ?? o.SourceLoads),
    resultCount: num(o.resultCount ?? o.ResultCount),
    message: asNonEmptyString(o.message ?? o.Message),
  };
}

function emptyDistribucionPublicResult() {
  return {
    domainsProcessed: [],
    totalLoads: 0,
    processed: 0,
    skipped: 0,
    errors: 0,
    publicRows: 0,
    items: [],
    tablesTouched: 0,
    tableDetails: [],
    processedAtUtc: "",
  };
}

/**
 * `POST /api/distribution/public`
 * @param {unknown} raw
 */
export function mapDistribucionPublicResult(raw) {
  if (raw == null || typeof raw !== "object") {
    return emptyDistribucionPublicResult();
  }
  const o = /** @type {Record<string, unknown>} */ (raw);
  const itemsRaw = o.items ?? o.Items ?? [];
  const detailsRaw = o.tableDetails ?? o.TableDetails ?? [];
  return {
    domainsProcessed: strArr(o.domainsProcessed ?? o.DomainsProcessed),
    totalLoads: num(o.totalLoads ?? o.TotalLoads),
    processed: num(o.processed ?? o.Processed),
    skipped: num(o.skipped ?? o.Skipped),
    errors: num(o.errors ?? o.Errors),
    publicRows: num(o.publicRows ?? o.PublicRows),
    items: Array.isArray(itemsRaw) ? itemsRaw.map(mapDistribucionItem) : [],
    tablesTouched: num(o.tablesTouched ?? o.TablesTouched),
    tableDetails: Array.isArray(detailsRaw) ? detailsRaw.map(mapTableDetailRow) : [],
    processedAtUtc: asNonEmptyString(o.processedAtUtc ?? o.ProcessedAtUtc),
  };
}
