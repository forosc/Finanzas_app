/** @param {Record<string, unknown>} o @param {string[]} keys */
function readStringArray(o, keys) {
  for (const k of keys) {
    const v = o[k];
    if (Array.isArray(v)) return v.map((x) => String(x).trim()).filter(Boolean);
  }
  return [];
}

/** @param {string[]} arr */
function uniqStrings(arr) {
  const seen = new Set();
  const out = [];
  for (const x of arr) {
    const s = String(x).trim();
    if (!s || seen.has(s)) continue;
    seen.add(s);
    out.push(s);
  }
  return out;
}

/**
 * @param {unknown} block
 * @returns {{ parametroQuery: string; propiedadBodyCrear: string; propiedadBodyActualizar: string; valores: { codigo: string; etiqueta: string; descripcion: string }[] } | null}
 */
function parseDominio(block) {
  if (block == null || typeof block !== "object" || Array.isArray(block)) return null;
  const b = /** @type {Record<string, unknown>} */ (block);
  const valoresRaw = b.valores ?? b.Valores;
  if (!Array.isArray(valoresRaw)) return null;
  const valores = valoresRaw
    .map((item) => {
      if (item == null || typeof item !== "object") return null;
      const it = /** @type {Record<string, unknown>} */ (item);
      const codigo = String(it.codigo ?? it.Codigo ?? "").trim();
      if (!codigo) return null;
      return {
        codigo,
        etiqueta: String(it.etiqueta ?? it.Etiqueta ?? codigo).trim(),
        descripcion: String(it.descripcion ?? it.Descripcion ?? "").trim(),
      };
    })
    .filter(Boolean);

  const pq = String(b.parametroQuery ?? b.ParametroQuery ?? "").trim();
  const pc = String(b.propiedadBodyCrear ?? b.PropiedadBodyCrear ?? pq).trim();
  const pa = String(b.propiedadBodyActualizar ?? b.PropiedadBodyActualizar ?? pq).trim();

  return {
    parametroQuery: pq || "unknown",
    propiedadBodyCrear: pc || pq,
    propiedadBodyActualizar: pa || pq,
    valores: /** @type {{ codigo: string; etiqueta: string; descripcion: string }[]} */ (valores),
  };
}

/**
 * `GET /api/notifications/catalog` — forma actual: objetos `tipoEvento` / `severidad` / `estado` con `valores[]`.
 * Mantiene compatibilidad con respuestas antiguas (arrays planos de strings).
 * @param {unknown} raw
 */
export function mapNotificationsCatalog(raw) {
  const empty = {
    tipoEventos: [],
    severidades: [],
    estados: [],
    tipoEvento: null,
    severidad: null,
    estado: null,
    parametrosConsulta: [],
  };

  if (raw == null || typeof raw !== "object") {
    return empty;
  }
  const o = /** @type {Record<string, unknown>} */ (raw);

  const tipoEvento = parseDominio(o.tipoEvento ?? o.TipoEvento);
  const severidad = parseDominio(o.severidad ?? o.Severidad);
  const estado = parseDominio(o.estado ?? o.Estado);

  let tipoEventos = tipoEvento ? tipoEvento.valores.map((v) => v.codigo) : [];
  let severidades = severidad ? severidad.valores.map((v) => v.codigo) : [];
  let estados = estado ? estado.valores.map((v) => v.codigo) : [];

  tipoEventos = uniqStrings(tipoEventos.length ? tipoEventos : readStringArray(o, [
    "tipoEventos",
    "TipoEventos",
    "tiposEvento",
    "TiposEvento",
    "eventTypes",
    "EventTypes",
    "tipoEventoValues",
  ]));
  severidades = uniqStrings(severidades.length ? severidades : readStringArray(o, ["severidades", "Severidades", "severidadValues", "SeveridadValues"]));
  estados = uniqStrings(estados.length ? estados : readStringArray(o, ["estados", "Estados", "estadoValues", "EstadoValues"]));

  const nested = o.catalog ?? o.Catalog ?? o.data ?? o.Data;
  if (nested != null && typeof nested === "object" && !Array.isArray(nested)) {
    const n = /** @type {Record<string, unknown>} */ (nested);
    if (!tipoEventos.length) tipoEventos = readStringArray(n, ["tipoEventos", "TipoEventos", "tiposEvento"]);
    if (!severidades.length) severidades = readStringArray(n, ["severidades", "Severidades"]);
    if (!estados.length) estados = readStringArray(n, ["estados", "Estados"]);
  }

  const pcRaw = o.parametrosConsulta ?? o.ParametrosConsulta;
  const parametrosConsulta = Array.isArray(pcRaw)
    ? pcRaw.map((row) => {
        if (row == null || typeof row !== "object") return null;
        const r = /** @type {Record<string, unknown>} */ (row);
        return {
          nombre: String(r.nombre ?? r.Nombre ?? ""),
          tipo: String(r.tipo ?? r.Tipo ?? ""),
          descripcion: String(r.descripcion ?? r.Descripcion ?? ""),
          requerido: Boolean(r.requerido ?? r.Requerido),
          ejemplo: r.ejemplo ?? r.Ejemplo ?? null,
        };
      }).filter((x) => x && x.nombre)
    : [];

  return {
    tipoEventos: uniqStrings(tipoEventos),
    severidades: uniqStrings(severidades),
    estados: uniqStrings(estados),
    tipoEvento,
    severidad,
    estado,
    parametrosConsulta,
  };
}

/**
 * `GET /api/notifications/captured` — respuesta paginada u homóloga.
 * @param {unknown} raw
 */
export function mapNotificationsCapturedPage(raw) {
  if (Array.isArray(raw)) {
    return {
      items: raw,
      page: 1,
      pageSize: raw.length,
      totalCount: raw.length,
      totalPages: 1,
    };
  }
  if (raw == null || typeof raw !== "object") {
    return { items: [], page: 1, pageSize: 25, totalCount: 0, totalPages: 0 };
  }
  const o = /** @type {Record<string, unknown>} */ (raw);
  const itemsRaw = o.items ?? o.Items ?? o.data ?? o.Data ?? [];
  const items = Array.isArray(itemsRaw) ? itemsRaw : [];
  return {
    items,
    page: Number(o.page ?? o.Page ?? 1),
    pageSize: Number(o.pageSize ?? o.PageSize ?? 25),
    totalCount: Number(o.totalCount ?? o.TotalCount ?? items.length),
    totalPages: Number(o.totalPages ?? o.TotalPages ?? 0),
  };
}
