/**
 * Evita mostrar mensajes crudos de Axios ("Request failed with status code 404").
 * @param {unknown} e
 * @param {{ fallback: string; unauthorized?: string; notFound?: string }} opts
 */
export function userFacingHttpMessage(e, opts) {
  const { fallback, unauthorized, notFound } = opts;
  const st = e?.response?.status;
  if (st === 401 && unauthorized) return unauthorized;
  if (st === 404 && notFound) return notFound;
  const m = e?.message ? String(e.message) : "";
  if (m.includes("status code") || m.toLowerCase().includes("network error")) return fallback;
  return m || fallback;
}
