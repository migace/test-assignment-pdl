import { useTranslation } from "react-i18next";
import { Button, InfoBox, Stack } from "@zvoove/unity-ui";

type ErrorStateProps = {
  /** Called when the user clicks the retry button. */
  onRetry?: () => void;
};

/**
 * Shared error placeholder with an optional retry action.
 * Used by both pages when a data hook reports an error.
 */
export function ErrorState({ onRetry }: ErrorStateProps) {
  const { t } = useTranslation();

  return (
    <Stack direction="column" gap="md" align="flex-start" padding="md">
      <InfoBox
        variant="error"
        icon="error"
        message={`${t("common.error.title")} — ${t("common.error.description")}`}
      />
      {onRetry && (
        <Button variant="outlined" icon="refresh" onClick={onRetry}>
          {t("common.error.retry")}
        </Button>
      )}
    </Stack>
  );
}
