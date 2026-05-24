/** @param {unknown} v */
function str(v) {
  if (v == null) return "";
  return String(v).trim();
}

/** @param {unknown} v */
function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

/** @param {unknown} raw */
export function mapOrquestadorResponse(raw) {
  if (raw == null || typeof raw !== "object") {
    return { tipo: 0, nombreTransaccion: "", resultado: null };
  }
  const o = /** @type {Record<string, unknown>} */ (raw);
  return {
    tipo: num(o.tipo ?? o.Tipo),
    nombreTransaccion: str(o.nombreTransaccion ?? o.NombreTransaccion),
    resultado: o.resultado ?? o.Resultado ?? null,
  };
}
