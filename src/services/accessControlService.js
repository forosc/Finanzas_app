import apiClient from "api/apiClient";

/**
 * @returns {Promise<{ roleName: string; funcionId: number; resourceKey: string; httpMethod: string; routePattern: string; controllerName: string; actionName: string; canView: boolean }[]>}
 */
export async function getRolFuncionesByRole(roleName) {
  const { data } = await apiClient.get(
    `/api/access-control/rol-funciones/${encodeURIComponent(roleName)}`
  );
  return Array.isArray(data) ? data : [];
}

/**
 * @param {{ roleName: string; items: { funcionId: number; canView: boolean }[] }} body
 */
export async function postConfigureRolFunciones(body) {
  const { data } = await apiClient.post("/api/access-control/rol-funciones", body);
  return data;
}
