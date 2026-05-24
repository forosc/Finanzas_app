import apiClient from "api/apiClient";
import { mapOrquestadorResponse } from "mappers/orquestadorMappers";

/**
 * @param {{ tipo: number; periodo: number }} body
 */
export async function postOrquestador(body) {
  const { data } = await apiClient.post("/api/orquestador", body);
  return mapOrquestadorResponse(data);
}
