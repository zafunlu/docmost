import { ActionIcon, Table, Text, Tooltip } from "@mantine/core";
import { IconTrash } from "@tabler/icons-react";
import { modals } from "@mantine/modals";
import { useTranslation } from "react-i18next";
import { formattedDate } from "@/lib/time";
import { IApiKey } from "@/features/api-key/types/api-key.types";
import { useRevokeApiKeyMutation } from "@/features/api-key/queries/api-key-query.ts";

interface ApiKeyListProps {
  apiKeys: IApiKey[];
  isLoading: boolean;
}

export function ApiKeyList({ apiKeys, isLoading }: ApiKeyListProps) {
  const { t } = useTranslation();
  const revokeApiKeyMutation = useRevokeApiKeyMutation();

  const openRevokeModal = (apiKey: IApiKey) =>
    modals.openConfirmModal({
      title: t("Revoke API key"),
      children: (
        <Text size="sm">
          {t(
            'Are you sure you want to revoke "{{name}}"? Any client using this key will immediately lose access. This action is irreversible.',
            { name: apiKey.name },
          )}
        </Text>
      ),
      centered: true,
      labels: { confirm: t("Revoke"), cancel: t("Cancel") },
      confirmProps: { color: "red" },
      onConfirm: () => revokeApiKeyMutation.mutate(apiKey.id),
    });

  if (!isLoading && apiKeys.length === 0) {
    return (
      <Text size="sm" c="dimmed">
        {t("You don't have any API keys yet.")}
      </Text>
    );
  }

  return (
    <Table verticalSpacing="sm" highlightOnHover>
      <Table.Thead>
        <Table.Tr>
          <Table.Th>{t("Name")}</Table.Th>
          <Table.Th>{t("Created")}</Table.Th>
          <Table.Th>{t("Last used")}</Table.Th>
          <Table.Th>{t("Expires")}</Table.Th>
          <Table.Th />
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {apiKeys.map((apiKey) => (
          <Table.Tr key={apiKey.id}>
            <Table.Td>{apiKey.name}</Table.Td>
            <Table.Td>{formattedDate(new Date(apiKey.createdAt))}</Table.Td>
            <Table.Td>
              {apiKey.lastUsedAt
                ? formattedDate(new Date(apiKey.lastUsedAt))
                : t("Never")}
            </Table.Td>
            <Table.Td>
              {apiKey.expiresAt
                ? formattedDate(new Date(apiKey.expiresAt))
                : t("Never")}
            </Table.Td>
            <Table.Td align="right">
              <Tooltip label={t("Revoke")} withArrow>
                <ActionIcon
                  variant="subtle"
                  color="red"
                  onClick={() => openRevokeModal(apiKey)}
                  aria-label={t("Revoke")}
                >
                  <IconTrash size={16} />
                </ActionIcon>
              </Tooltip>
            </Table.Td>
          </Table.Tr>
        ))}
      </Table.Tbody>
    </Table>
  );
}
