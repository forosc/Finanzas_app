import { filterCatalogKeysForDisplay } from "./catalogosMappers";

/** @param {unknown} raw */
function mapReportViewRaw(raw) {
  if (raw == null || typeof raw !== "object") return null;
  const o = /** @type {Record<string, unknown>} */ (raw);
  const key = String(o.key ?? o.Key ?? "").trim();
  const nombre = String(o.nombre ?? o.Nombre ?? o.name ?? o.Name ?? "").trim();
  const endpoint = String(o.endpoint ?? o.Endpoint ?? "").trim();
  const descripcion = String(o.descripcion ?? o.Descripcion ?? o.description ?? o.Description ?? "").trim();
  const requestPath = normalizeReportRequestPath(endpoint, key);
  if (!requestPath) return null;
  return {
    key,
    nombre: nombre || key || endpoint || "—",
    endpoint,
    descripcion,
    requestPath,
  };
}

/**
 * Ruta GET lista blanca: `/api/reports/{segmento}`.
 * @param {string} endpoint
 * @param {string} key
 */
export function normalizeReportRequestPath(endpoint, key) {
  let ep = (endpoint || "").trim().split("?")[0].split("#")[0];
  const k = (key || "").trim();

  if (ep.startsWith("http://") || ep.startsWith("https://")) {
    try {
      ep = new URL(ep).pathname;
    } catch {
      ep = "";
    }
  }

  if (ep.startsWith("/api/reports/")) return ep;

  const segment = ep
    .replace(/^\//, "")
    .replace(/^api\/reports\//i, "")
    .replace(/^reports\//i, "");

  if (segment) return `/api/reports/${segment}`;

  if (k) return `/api/reports/${encodeURIComponent(k)}`;

  return "";
}

/** @param {unknown} raw */
export function mapReportViews(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.map(mapReportViewRaw).filter(Boolean);
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

export function todayISODate() {
  const d = new Date();
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function dateDaysAgoISODate(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function defaultPeriodoQ() {
  const d = new Date();
  const q = Math.floor(d.getMonth() / 3) + 1;
  return `${d.getFullYear()}-Q${q}`;
}

/** Normaliza `periodoQ` al contrato `YYYY-QN` (p. ej. `2026-q2` → `2026-Q2`). */
export function normalizePeriodoQForApi(value) {
  const s = String(value ?? "").trim();
  if (!s) return "";
  const m = /^(\d{4})-q(\d)$/i.exec(s);
  if (m) return `${m[1]}-Q${Number(m[2])}`;
  return s;
}

/** Primer mes del trimestre `YYYY-QN` → `{ mes, anio }` o `null` (reproceso trazabilidad §5.10). */
export function periodoQToMesAnioContable(periodoQ) {
  const s = normalizePeriodoQForApi(periodoQ || "");
  const m = /^(\d{4})-Q([1-4])$/i.exec(s);
  if (!m) return null;
  const anio = Number(m[1]);
  const q = Number(m[2]);
  if (!Number.isFinite(anio) || anio < 2000 || anio > 2100) return null;
  const mes = (q - 1) * 3 + 1;
  return { mes, anio };
}

/** Último mes del trimestre en `yyyyMM` (reproceso FIFO por periodo §5.10). */
export function periodoQToYyyyMmLastMonthOfQuarter(periodoQ) {
  const base = periodoQToMesAnioContable(periodoQ);
  if (!base) return "";
  const lastMes = base.mes + 2;
  return `${base.anio}${String(lastMes).padStart(2, "0")}`;
}

/** Query `periodo` en `GET /api/reports/conciliacion` (§5.4.2): solo dígitos; usar 6 como yyyyMM. */
export function normalizePeriodoYyMmForApi(value) {
  const d = String(value ?? "")
    .trim()
    .replace(/\D/g, "");
  if (d.length === 0) return "";
  return d.length <= 6 ? d : d.slice(0, 6);
}

/** Periodo contable `yyyyMM` (mes actual) — default informe conciliación y MB52. */
export function defaultPeriodoContableYyMm() {
  const d = new Date();
  return `${d.getFullYear()}${pad2(d.getMonth() + 1)}`;
}

/**
 * Parámetros por ruta de informe (contrato 5.4).
 * @param {string} requestPath
 */
export function getReportParamProfile(requestPath) {
  const p = (requestPath || "").toLowerCase();

  if (p.includes("/operations")) {
    return {
      id: "operations",
      fields: [
        { name: "from", label: "Desde", type: "date" },
        { name: "to", label: "Hasta", type: "date" },
      ],
      pagination: false,
    };
  }

  if (p.includes("/obsolescencia/material")) {
    return {
      id: "obsolescencia_material",
      fields: [
        { name: "material", label: "Material", type: "text" },
        {
          name: "anio",
          label: "Año",
          type: "number",
          min: 2000,
          max: 2100,
        },
      ],
      pagination: true,
    };
  }

  if (p.includes("/obsolescencia")) {
    return {
      id: "obsolescencia",
      fields: [
        {
          name: "anio",
          label: "Año",
          type: "number",
          min: 2000,
          max: 2100,
        },
      ],
      pagination: true,
    };
  }

  if (p.includes("/conciliacion")) {
    return {
      id: "conciliacion",
      fields: [
        {
          name: "periodo",
          label: "Periodo (yyyyMM)",
          type: "text",
          placeholder: "202509",
        },
        {
          name: "codsap",
          label: "Código SAP",
          type: "text",
          placeholder: "Material",
        },
      ],
      pagination: true,
    };
  }

  const trazabilidadFifoFields = [
    {
      name: "q",
      label: "Búsqueda (texto o código SAP)",
      type: "text",
      placeholder: "Ej. 1000009 o palabra clave",
    },
    {
      name: "periodoQ",
      label: "Trimestre (YYYY-QN)",
      type: "text",
      placeholder: "2026-Q2",
    },
  ];

  const compromisosFields = [
    { name: "q", label: "Consulta / texto", type: "text" },
    {
      name: "periodoQ",
      label: "Periodo (YYYY-QN)",
      type: "text",
      placeholder: "2026-Q2",
    },
  ];

  if (p.includes("/trazabilidad")) {
    return {
      id: "trazabilidad",
      fields: trazabilidadFifoFields,
      pagination: true,
    };
  }

  if (p.includes("/fifo")) {
    return {
      id: "fifo",
      fields: trazabilidadFifoFields,
      pagination: true,
    };
  }

  if (p.includes("/compromisos")) {
    return {
      id: "compromisos",
      fields: compromisosFields,
      pagination: true,
    };
  }

  return {
    id: "generic",
    fields: [],
    pagination: true,
  };
}

/** @param {{ id: string }} profile */
export function defaultReportParamValues(profile) {
  const y = String(new Date().getFullYear());
  switch (profile.id) {
    case "operations":
      return { from: dateDaysAgoISODate(30), to: todayISODate() };
    case "obsolescencia_material":
      return { material: "", anio: y };
    case "obsolescencia":
      return { anio: y };
    case "trazabilidad":
    case "fifo":
    case "compromisos":
      return { q: "", periodoQ: defaultPeriodoQ() };
    case "conciliacion":
      return {
        codsap: "",
        periodo: defaultPeriodoContableYyMm(),
      };
    default:
      return {};
  }
}

/**
 * @param {{ id: string; pagination: boolean }} profile
 * @param {Record<string, string>} paramValues
 * @param {number} pageIndex 0-based
 * @param {number} pageSize
 */
export function buildReportQueryParams(profile, paramValues, pageIndex, pageSize) {
  const pv = paramValues || {};
  /** @type {Record<string, string | number>} */
  const params = {};

  switch (profile.id) {
    case "operations":
      if (pv.from) params.from = pv.from;
      if (pv.to) params.to = pv.to;
      break;
    case "obsolescencia_material":
      if (pv.material != null && String(pv.material).trim() !== "") {
        params.material = String(pv.material).trim();
      }
      if (pv.anio != null && String(pv.anio).trim() !== "") {
        params.anio = Number(pv.anio);
      }
      break;
    case "obsolescencia":
      if (pv.anio != null && String(pv.anio).trim() !== "") {
        params.anio = Number(pv.anio);
      }
      break;
    case "trazabilidad":
    case "fifo":
    case "compromisos":
      if (pv.q != null && String(pv.q).trim() !== "") params.q = String(pv.q).trim();
      if (pv.periodoQ != null && String(pv.periodoQ).trim() !== "") {
        params.periodoQ = normalizePeriodoQForApi(pv.periodoQ);
      }
      break;
    case "conciliacion": {
      // Listado paginado: solo `periodo` (+ paginación). Con `codsap` relleno, `runReport` usa
      // `GET /api/admin/hechos-material/balance-mb5l/{codsap}` (§5.10), no este GET.
      const p = normalizePeriodoYyMmForApi(pv.periodo);
      if (p.length === 6) params.periodo = p;
      break;
    }
    default:
      break;
  }

  if (profile.pagination) {
    params.page = pageIndex + 1;
    params.pageSize = pageSize;
  }

  return params;
}

/**
 * Normaliza respuesta paginada o lista plana.
 * @param {unknown} raw
 */
export function extractReportPage(raw) {
  if (Array.isArray(raw)) {
    const items = raw;
    return {
      items,
      page: 1,
      pageSize: items.length,
      totalCount: items.length,
      totalPages: 1,
      raw,
    };
  }
  if (raw == null || typeof raw !== "object") {
    return {
      items: [],
      page: 1,
      pageSize: 10,
      totalCount: 0,
      totalPages: 0,
      raw,
    };
  }
  const o = /** @type {Record<string, unknown>} */ (raw);
  const items =
    o.items ?? o.Items ?? o.rows ?? o.Rows ?? o.data ?? o.Data ?? o.results ?? o.Results ?? [];
  const list = Array.isArray(items) ? items : [];
  return {
    items: list,
    page: Number(o.page ?? o.Page ?? 1),
    pageSize: Number(o.pageSize ?? o.PageSize ?? 10),
    totalCount: Number(o.totalCount ?? o.TotalCount ?? list.length),
    totalPages: Number(o.totalPages ?? o.TotalPages ?? 1),
    raw,
  };
}

/**
 * Si no hay `items`, usa el objeto como una sola fila (p. ej. operaciones agregadas).
 * @param {unknown} raw
 */
export function extractReportRowsForTable(raw) {
  const page = extractReportPage(raw);
  if (page.items.length > 0) return page;
  if (raw != null && typeof raw === "object" && !Array.isArray(raw)) {
    const o = /** @type {Record<string, unknown>} */ (raw);
    if (
      o.items == null &&
      o.Items == null &&
      o.rows == null &&
      o.Rows == null &&
      o.data == null &&
      o.Data == null &&
      o.results == null &&
      o.Results == null
    ) {
      return {
        items: [o],
        page: 1,
        pageSize: 1,
        totalCount: 1,
        totalPages: 1,
        raw,
      };
    }
  }
  return page;
}

/** Normaliza nombre de columna para reglas de ocultación (minúsculas, sin `_`). */
export function normalizeReportTableColumnKey(key) {
  return String(key ?? "")
    .trim()
    .toLowerCase()
    .replace(/_/g, "");
}

/** Claves que a veces no matchean `…Id` / `_id` pero son IDs técnicos en informes. */
const REPORT_EXTRA_HIDDEN_COLUMN_KEYS = new Set([
  "conciliaid",
  "idconciliacion",
  "materialid",
  "cleanfileloadid",
  "balanceid",
  "cuentaid",
  "umbid",
  "monedaid",
  "trazabilidadid",
  "capafifoid",
  "fifoid",
  "compromisoid",
  "pedidoid",
  "documentoid",
  "lineaid",
  "detalleid",
  "movimientoid",
  "centroid",
  "almacenid",
  "proveedorid",
  "loteid",
  "ordenid",
  "entregaid",
  "registroid",
  "transaccionid",
  "hechoid",
  "inventarioid",
  "stockid",
  "vistaid",
  "reportid",
  "esquemaid",
  "rowid",
  "tid",
  "xid",
  "sessionid",
  "usuariointernoid",
  "involucradoid",
]);

/**
 * Columnas visibles en tablas de informes (diagnóstico): sin IDs técnicos (criterio alineado con 5.4.1).
 * @param {string[]} keys
 */
export function filterReportColumnKeysForDisplay(keys) {
  if (!Array.isArray(keys)) return [];
  return filterCatalogKeysForDisplay(keys).filter(
    (k) => !REPORT_EXTRA_HIDDEN_COLUMN_KEYS.has(normalizeReportTableColumnKey(k))
  );
}
