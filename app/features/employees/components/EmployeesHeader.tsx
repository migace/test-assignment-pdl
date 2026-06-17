import { useTranslation } from "react-i18next";
import { Stack, Typography } from "@zvoove/unity-ui";

/** Page header for the employees page: title + description. */
export function EmployeesHeader() {
  const { t } = useTranslation();

  return (
    <Stack direction="column" gap="xs2">
      <Typography variant="headline" size="md" as="h1">
        {t("employees.title")}
      </Typography>
      <Typography variant="body" size="md" color="on-surface-variant">
        {t("employees.description")}
      </Typography>
    </Stack>
  );
}
