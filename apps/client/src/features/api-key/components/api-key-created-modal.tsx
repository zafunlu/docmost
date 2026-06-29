import {
  ActionIcon,
  Alert,
  Code,
  Group,
  Modal,
  Stack,
  Text,
  Tooltip,
} from "@mantine/core";
import { IconAlertTriangle, IconCheck, IconCopy } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";
import { CopyButton } from "@/components/common/copy-button.tsx";
import { ICreatedApiKey } from "@/features/api-key/types/api-key.types";

interface ApiKeyCreatedModalProps {
  apiKey: ICreatedApiKey | null;
  onClose: () => void;
}

export function ApiKeyCreatedModal({
  apiKey,
  onClose,
}: ApiKeyCreatedModalProps) {
  const { t } = useTranslation();

  return (
    <Modal
      opened={!!apiKey}
      onClose={onClose}
      title={t("API key created")}
      closeButtonProps={{ "aria-label": t("Close") }}
      size="lg"
    >
      <Stack gap="md">
        <Alert
          variant="light"
          color="yellow"
          icon={<IconAlertTriangle />}
          p="sm"
        >
          <Text size="sm">
            {t(
              "Copy this key now. For security reasons it will not be shown again.",
            )}
          </Text>
        </Alert>

        <Group gap="xs" wrap="nowrap" align="flex-start">
          <Code
            block
            style={{ flex: 1, wordBreak: "break-all", whiteSpace: "pre-wrap" }}
          >
            {apiKey?.token}
          </Code>
          <CopyButton value={apiKey?.token ?? ""} timeout={2000}>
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
      </Stack>
    </Modal>
  );
}
