import apiClient from "api/apiClient";

export async function getLoadConfigurationDiagnostics() {
  const { data } = await apiClient.get("/api/load-configuration/diagnostics");
  return data;
}
