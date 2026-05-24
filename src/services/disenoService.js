import apiClient from "api/apiClient";

/** Diseño UI — todas las llamadas vía Axios (`apiClient`), no `fetch()`. */

/**
 * @returns {Promise<{ clave: string; descripcion: string | null; orden: number }[]>}
 */
export async function getDisenoPaginas() {
  const { data } = await apiClient.get("/api/diseno/paginas");
  return Array.isArray(data) ? data : [];
}

/**
 * @param {string} clavePagina ej. "dashboard", "global", "diagnostico_carga"
 * @param {{ locale?: string; includeGlobal?: boolean }} [opts]
 * @returns {Promise<{ pagina: string; locale: string; resources: Record<string, { tipo: string; valorTexto: string | null; urlMedia: string | null; iconoMaterial: string | null }> }>}
 */
export async function getDisenoPagina(clavePagina, opts = {}) {
  const { locale = "es", includeGlobal = true } = opts;
  const { data } = await apiClient.get(`/api/diseno/pagina/${encodeURIComponent(clavePagina)}`, {
    params: { locale, includeGlobal },
  });
  return data;
}

/**
 * Admin (JWT + rol): crear página de diseño. Contrato: `.cursor/rules/api-core-endpoints-contract.mdc` 5.8.1.
 * @param {{ clave: string; descripcion?: string | null; orden?: number }} body
 */
export async function postDisenoPagina(body) {
  const { data } = await apiClient.post("/api/admin/diseno/paginas", body);
  return data;
}

/**
 * @param {string} clavePagina
 * @param {{ descripcion?: string | null; orden?: number }} body
 */
export async function putDisenoPagina(clavePagina, body) {
  const { data } = await apiClient.put(
    `/api/admin/diseno/paginas/${encodeURIComponent(clavePagina)}`,
    body
  );
  return data;
}

/** @param {string} clavePagina */
export async function deleteDisenoPagina(clavePagina) {
  await apiClient.delete(`/api/admin/diseno/paginas/${encodeURIComponent(clavePagina)}`);
}

/**
 * @param {string} clavePagina
 * @param {{ slotKey: string; tipo: string; valorTexto?: string | null; urlMedia?: string | null; iconoMaterial?: string | null; orden?: number }} body
 */
export async function postDisenoRecurso(clavePagina, body) {
  const { data } = await apiClient.post(
    `/api/admin/diseno/paginas/${encodeURIComponent(clavePagina)}/recursos`,
    body
  );
  return data;
}

/**
 * @param {string} recursoId GUID del recurso
 * @param {{ tipo?: string; valorTexto?: string | null; urlMedia?: string | null; iconoMaterial?: string | null; orden?: number; slotKey?: string }} body
 */
export async function putDisenoRecurso(recursoId, body) {
  const { data } = await apiClient.put(`/api/admin/diseno/recursos/${encodeURIComponent(recursoId)}`, body);
  return data;
}

/** @param {string} recursoId */
export async function deleteDisenoRecurso(recursoId) {
  await apiClient.delete(`/api/admin/diseno/recursos/${encodeURIComponent(recursoId)}`);
}
