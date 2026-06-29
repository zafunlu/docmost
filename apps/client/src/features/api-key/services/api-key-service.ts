import api from "@/lib/api-client";
import {
  IApiKey,
  ICreateApiKey,
  ICreatedApiKey,
} from "@/features/api-key/types/api-key.types";

export async function createApiKey(
  data: ICreateApiKey,
): Promise<ICreatedApiKey> {
  const req = await api.post<ICreatedApiKey>("/api-keys/create", data);
  return req.data;
}

export async function getApiKeys(): Promise<IApiKey[]> {
  const req = await api.post<IApiKey[]>("/api-keys/list");
  return req.data;
}

export async function revokeApiKey(apiKeyId: string): Promise<void> {
  await api.post("/api-keys/revoke", { apiKeyId });
}
