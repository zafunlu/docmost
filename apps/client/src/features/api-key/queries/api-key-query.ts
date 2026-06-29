import {
  useMutation,
  useQuery,
  UseQueryResult,
} from "@tanstack/react-query";
import {
  IApiKey,
  ICreateApiKey,
  ICreatedApiKey,
} from "@/features/api-key/types/api-key.types";
import {
  createApiKey,
  getApiKeys,
  revokeApiKey,
} from "@/features/api-key/services/api-key-service";
import { notifications } from "@mantine/notifications";
import { queryClient } from "@/main.tsx";
import { useTranslation } from "react-i18next";

const API_KEYS_QUERY_KEY = ["api-keys", "oss"];

export function useGetApiKeysQuery(): UseQueryResult<IApiKey[], Error> {
  return useQuery({
    queryKey: API_KEYS_QUERY_KEY,
    queryFn: () => getApiKeys(),
  });
}

export function useCreateApiKeyMutation() {
  const { t } = useTranslation();
  return useMutation<ICreatedApiKey, Error, ICreateApiKey>({
    mutationFn: (data) => createApiKey(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: API_KEYS_QUERY_KEY });
    },
    onError: (err: any) => {
      notifications.show({
        message: err?.response?.data?.message || t("Failed to create API key"),
        color: "red",
      });
    },
  });
}

export function useRevokeApiKeyMutation() {
  const { t } = useTranslation();
  return useMutation<void, Error, string>({
    mutationFn: (apiKeyId) => revokeApiKey(apiKeyId),
    onSuccess: () => {
      notifications.show({ message: t("API key revoked") });
      queryClient.invalidateQueries({ queryKey: API_KEYS_QUERY_KEY });
    },
    onError: (err: any) => {
      notifications.show({
        message: err?.response?.data?.message || t("Failed to revoke API key"),
        color: "red",
      });
    },
  });
}
