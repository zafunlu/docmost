import { useState } from "react";
import {
  ActionIcon,
  Alert,
  Button,
  Group,
  Space,
  Text,
  TextInput,
  Tooltip,
} from "@mantine/core";
import { IconCheck, IconCopy, IconInfoCircle } from "@tabler/icons-react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import SettingsTitle from "@/components/settings/settings-title.tsx";
import { getAppName, getAppUrl } from "@/lib/config.ts";
import { CopyButton } from "@/components/common/copy-button.tsx";
import { useGetApiKeysQuery } from "@/features/api-key/queries/api-key-query.ts";
import { ApiKeyList } from "@/features/api-key/components/api-key-list.tsx";
import { CreateApiKeyModal } from "@/features/api-key/components/create-api-key-modal.tsx";
import { ApiKeyCreatedModal } from "@/features/api-key/components/api-key-created-modal.tsx";
import { ICreatedApiKey } from "@/features/api-key/types/api-key.types";

export default function ApiKeys() {
  const { t } = useTranslation();
  const { data: apiKeys, isLoading } = useGetApiKeysQuery();
  const [createModalOpened, setCreateModalOpened] = useState(false);
  const [createdApiKey, setCreatedApiKey] = useState<ICreatedApiKey | null>(
    null,
  );

  const mcpUrl = `${getAppUrl()}/mcp`;

  return (
    <>
      <Helmet>
        <title>
          {t("API keys")} - {getAppName()}
        </title>
      </Helmet>

      <SettingsTitle title={t("API keys")} />

      <Text size="sm" c="dimmed" mb="md">
        {t(
          "API keys authenticate external tools — including the MCP server — as your user. Treat them like passwords.",
        )}
      </Text>

      <Alert
        variant="light"
        color="blue"
        mb="md"
        p="sm"
        icon={<IconInfoCircle />}
      >
        <Text size="sm" fw={500} mb={4}>
          {t("MCP server URL")}
        </Text>
        <Group gap="xs" wrap="nowrap">
          <TextInput value={mcpUrl} readOnly style={{ flex: 1 }} />
          <CopyButton value={mcpUrl} timeout={2000}>
            {({ copied, copy }) => (
              <Tooltip label={copied ? t("Copied") : t("Copy")} withArrow>
                <ActionIcon
                  color={copied ? "teal" : "gray"}
                  variant="subtle"
                  onClick={copy}
                  aria-label={t("Copy")}
                >
                  {copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
                </ActionIcon>
              </Tooltip>
            )}
          </CopyButton>
        </Group>
        <Text size="sm" c="dimmed" mt="xs">
          {t(
            "Connect an MCP client to this URL using one of your API keys as a Bearer token.",
          )}
        </Text>
      </Alert>

      <Group justify="flex-end" mb="md">
        <Button onClick={() => setCreateModalOpened(true)}>
          {t("Create API Key")}
        </Button>
      </Group>

      <ApiKeyList apiKeys={apiKeys || []} isLoading={isLoading} />

      <Space h="md" />

      <CreateApiKeyModal
        opened={createModalOpened}
        onClose={() => setCreateModalOpened(false)}
        onSuccess={(apiKey) => setCreatedApiKey(apiKey)}
      />

      <ApiKeyCreatedModal
        apiKey={createdApiKey}
        onClose={() => setCreatedApiKey(null)}
      />
    </>
  );
}
