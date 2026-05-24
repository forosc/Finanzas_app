/** @param {unknown} v */
function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

/** @param {unknown} raw */
export function mapHechoMaterialTipoCatalogItem(raw) {
  if (raw == null || typeof raw !== "object") {
    return {
      tipoKey: "",
      nombreMostrar: "",
      descripcion: "",
      admiteComplemento: false,
      admiteComplementoPorPeriodo: false,
      admiteDistinctCargasPeriodo: false,
      plantillasRutaRelativas: [],
      plantillasOperativas: null,
    };
  }
  const o = /** @type {Record<string, unknown>} */ (raw);
  const plant = o.plantillasRutaRelativas ?? o.PlantillasRutaRelativas ?? [];
  const plantOp = o.plantillasOperativas ?? o.PlantillasOperativas ?? null;
  return {
    tipoKey: String(
      o.tipoKey ?? o.TipoKey ?? o.tipoHecho ?? o.TipoHecho ?? o.slug ?? o.Slug ?? ""
    ).trim(),
    nombreMostrar: String(o.nombreMostrar ?? o.NombreMostrar ?? "").trim(),
    descripcion: String(o.descripcion ?? o.Descripcion ?? "").trim(),
    admiteComplemento: Boolean(o.admiteComplemento ?? o.AdmiteComplemento),
    admiteComplementoPorPeriodo: Boolean(
      o.admiteComplementoPorPeriodo ?? o.AdmiteComplementoPorPeriodo
    ),
    admiteDistinctCargasPeriodo: Boolean(
      o.admiteDistinctCargasPeriodo ?? o.AdmiteDistinctCargasPeriodo
    ),
    plantillasRutaRelativas: Array.isArray(plant) ? plant.map((x) => String(x)) : [],
    plantillasOperativas: Array.isArray(plantOp)
      ? plantOp.map((x) => String(x))
      : plantOp == null
        ? null
        : [],
  };
}

/**
 * Resuelve `tipoKey` para POST `…/recalcular-por-periodo` según catálogo (§5.10).
 * @param {{ tipoKey: string; plantillasOperativas?: string[] | null }[]} tipos
 * @param {"trazabilidad"|"fifo"} reportKind
 */
export function pickHechoMaterialTipoKeyForReportRecalc(tipos, reportKind) {
  const hasPorPeriodo = (t) =>
    (Array.isArray(t.plantillasOperativas) ? t.plantillasOperativas : []).some((p) =>
      String(p ?? "").toLowerCase().includes("recalcular-por-periodo")
    );

  if (reportKind === "trazabilidad") {
    const exact = tipos.find((t) => t.tipoKey === "trazabilidad-mb5t-z0360");
    if (exact) return exact.tipoKey;
    const byPlant = tipos.find((t) => hasPorPeriodo(t) && /trazabilidad/i.test(t.tipoKey));
    if (byPlant) return byPlant.tipoKey;
    const byKey = tipos.find((t) => /trazabilidad-mb5t/i.test(t.tipoKey));
    return byKey?.tipoKey ?? "trazabilidad-mb5t-z0360";
  }
  if (reportKind === "fifo") {
    const exact = tipos.find((t) => t.tipoKey === "fifo-capas");
    if (exact) return exact.tipoKey;
    const byPlant = tipos.find((t) => hasPorPeriodo(t) && /fifo-capas|fifo/i.test(t.tipoKey));
    if (byPlant) return byPlant.tipoKey;
    return tipos.find((t) => /fifo-capas/i.test(t.tipoKey))?.tipoKey ?? "fifo-capas";
  }
  return "";
}

/** @param {unknown} raw */
export function mapHechosMaterialCatalogoTiposList(raw) {
  if (Array.isArray(raw)) {
    return raw.map(mapHechoMaterialTipoCatalogItem).filter((x) => x.tipoKey.length > 0);
  }
  if (raw != null && typeof raw === "object") {
    const o = /** @type {Record<string, unknown>} */ (raw);
    const list = o.items ?? o.Items ?? o.data ?? o.Data ?? [];
    if (Array.isArray(list)) {
      return list.map(mapHechoMaterialTipoCatalogItem).filter((x) => x.tipoKey.length > 0);
    }
  }
  return [];
}

/** @param {unknown} raw */
/**
 * Respuesta `GET /api/admin/hechos-material/balance-mb5l/{codigoSap}` → una fila para la tabla del informe.
 * @param {unknown} raw
 * @param {number} pageSize
 */
export function mapBalanceMb5lDetailToReportTablePage(raw, pageSize) {
  const ps = Number.isFinite(pageSize) && pageSize > 0 ? pageSize : 25;
  if (raw == null || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      items: [],
      page: 1,
      pageSize: ps,
      totalCount: 0,
      totalPages: 0,
      raw,
    };
  }
  const o = /** @type {Record<string, unknown>} */ (raw);
  const codigoSap = String(
    o.codigoSapMaterial ?? o.CodigoSapMaterial ?? o.codigoSap ?? o.CodigoSap ?? ""
  ).trim();
  const row = {
    ...o,
    codigoSap: codigoSap || undefined,
  };
  return {
    items: [row],
    page: 1,
    pageSize: ps,
    totalCount: 1,
    totalPages: 1,
    raw,
  };
}

/** Texto legible desde respuesta `POST .../recalcular-conciliacion` (JSON o texto). */
export function formatRecalcularConciliacionResponseMessage(raw) {
  if (raw == null) return "";
  if (typeof raw === "string") {
    const t = raw.trim().replace(/^\uFEFF/, "");
    return t;
  }
  if (typeof raw === "object" && !Array.isArray(raw)) {
    const o = /** @type {Record<string, unknown>} */ (raw);
    const msg =
      o.message ??
      o.Message ??
      o.detail ??
      o.Detail ??
      o.mensaje ??
      o.Mensaje ??
      o.resultado ??
      o.Resultado;
    if (typeof msg === "string" && msg.trim()) return msg.trim();
  }
  return "";
}

export function mapComplementoPorPeriodoResult(raw) {
  if (raw == null || typeof raw !== "object") {
    return {
      periodo: "",
      cuentaId: "",
      filasInsertadas: 0,
      materialesFaltanteBodega: 0,
      materialesSinDelta: 0,
    };
  }
  const o = /** @type {Record<string, unknown>} */ (raw);
  return {
    periodo: String(o.periodo ?? o.Periodo ?? ""),
    cuentaId: String(o.cuentaId ?? o.CuentaId ?? ""),
    filasInsertadas: num(o.filasInsertadas ?? o.FilasInsertadas),
    materialesFaltanteBodega: num(o.materialesFaltanteBodega ?? o.MaterialesFaltanteBodega),
    materialesSinDelta: num(o.materialesSinDelta ?? o.MaterialesSinDelta),
  };
}
