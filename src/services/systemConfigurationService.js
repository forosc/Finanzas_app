import apiClient from "api/apiClient";

/**
 * @returns {Promise<{ id: string; name: string; normalizedName: string }[]>}
 */
export async function getSystemRoles() {
  const { data } = await apiClient.get("/api/system-configuration/roles");
  return Array.isArray(data) ? data : [];
}
