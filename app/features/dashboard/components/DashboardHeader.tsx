import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { Button, Stack, Typography } from "@zvoove/unity-ui";

/**
 * Page header: title, description and the primary action linking to the
 * employees page.
 */
export function DashboardHeader() {
  const { t } = useTranslation();

  return (
    <Stack
      direction={{ minimum: "column", tablet: "row" }}
      gap="md"
      align={{ minimum: "flex-start", tablet: "center" }}
      justify="space-between"
      width="100%"
    >
      <Stack direction="column" gap="xs2">
        <Typography variant="headline" size="md" as="h1">
          {t("dashboard.title")}
        </Typography>
        <Typography variant="body" size="md" color="on-surface-variant">
          {t("dashboard.description")}
        </Typography>
      </Stack>
      <Button variant="filled" icon="users" linkComponent={Link} to="/users">
        {t("dashboard.actions.viewEmployees")}
      </Button>
    </Stack>
  );
}
