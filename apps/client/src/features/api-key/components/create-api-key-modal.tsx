import { Button, Group, Modal, NumberInput, Stack, TextInput } from "@mantine/core";
import { useForm } from "@mantine/form";
import { zod4Resolver } from "mantine-form-zod-resolver";
import { z } from "zod/v4";
import { useTranslation } from "react-i18next";
import { useCreateApiKeyMutation } from "@/features/api-key/queries/api-key-query.ts";
import { ICreatedApiKey } from "@/features/api-key/types/api-key.types";

const MAX_EXPIRY_DAYS = 365 * 5;

const formSchema = z.object({
  name: z.string().trim().min(1).max(255),
  expiresInDays: z
    .number()
    .int()
    .min(1)
    .max(MAX_EXPIRY_DAYS)
    .optional(),
});
type FormValues = z.infer<typeof formSchema>;

interface CreateApiKeyModalProps {
  opened: boolean;
  onClose: () => void;
  onSuccess: (apiKey: ICreatedApiKey) => void;
}

export function CreateApiKeyModal({
  opened,
  onClose,
  onSuccess,
}: CreateApiKeyModalProps) {
  const { t } = useTranslation();
  const createApiKeyMutation = useCreateApiKeyMutation();

  const form = useForm<FormValues>({
    validate: zod4Resolver(formSchema),
    initialValues: {
      name: "",
      expiresInDays: 365,
    },
  });

  const handleSubmit = async (data: FormValues) => {
    const created = await createApiKeyMutation.mutateAsync(data);
    form.reset();
    onClose();
    onSuccess(created);
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={t("Create API Key")}
      closeButtonProps={{ "aria-label": t("Close") }}
    >
      <form onSubmit={form.onSubmit(handleSubmit)}>
        <Stack>
          <TextInput
            withAsterisk
            label={t("Name")}
            placeholder={t("e.g Claude Code")}
            variant="filled"
            data-autofocus
            {...form.getInputProps("name")}
          />

          <NumberInput
            label={t("Expires in (days)")}
            description={t("Leave empty to use the default of 365 days")}
            placeholder="365"
            variant="filled"
            min={1}
            max={MAX_EXPIRY_DAYS}
            {...form.getInputProps("expiresInDays")}
          />
        </Stack>

        <Group justify="flex-end" mt="md">
          <Button
            type="submit"
            loading={createApiKeyMutation.isPending}
          >
            {t("Create")}
          </Button>
        </Group>
      </form>
    </Modal>
  );
}
