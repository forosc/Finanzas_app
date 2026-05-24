/**
 * Lectura de recursos `diseno` (texto/markdown) expuestos por `GET /api/diseno/pagina/{clave}`.
 * @param {Record<string, unknown> | null | undefined} resources
 * @param {string} slotKey
 * @returns {string}
 */
export function pickDisenoTexto(resources, slotKey) {
  if (!resources || !slotKey) return "";
  const lower = String(slotKey).toLowerCase();
  const key = Object.keys(resources).find((k) => String(k).toLowerCase() === lower);
  if (!key) return "";
  const r = resources[key];
  const tipo = String(r?.tipo ?? r?.Tipo ?? "").toLowerCase();
  if (tipo && tipo !== "texto" && tipo !== "markdown") return "";
  const v = r?.valorTexto ?? r?.ValorTexto ?? "";
  return String(v || "").trim();
}

/**
 * Sustituye `{clave}` en un texto almacenado en BD (p. ej. "{count} tablas activas").
 * @param {string | null | undefined} template
 * @param {Record<string, string | number>} vars
 */
export function interpolateDisenoTemplate(template, vars = {}) {
  if (template == null) return "";
  let s = String(template);
  Object.entries(vars).forEach(([k, v]) => {
    s = s.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
  });
  return s;
}
