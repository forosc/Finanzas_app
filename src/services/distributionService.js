import apiClient from "api/apiClient";
import { mapDistribucionPublicResult, mapDistributionDomains } from "mappers/distributionMappers";

/** `GET /api/distribution/domains` */
export async function getDistributionDomains() {
  const { data } = await apiClient.get("/api/distribution/domains");
  return mapDistributionDomains(data);
}

/**
 * `POST /api/distribution/public`
 * @param {{ mes: number; anio: number; force?: boolean; domain?: string }} body
 */
export async function postDistribucionPublic(body) {
  const { data } = await apiClient.post("/api/distribution/public", body);
  return mapDistribucionPublicResult(data);
}
