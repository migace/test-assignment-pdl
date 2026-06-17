import { useTranslation } from "react-i18next";
import { Card, Grid, Icon, Stack, Tag, Typography } from "@zvoove/unity-ui";

import type { DashboardKpi } from "../../../mocked/types/dashboard";

type KpiCardsProps = {
  kpis: DashboardKpi[];
};

/**
 * Responsive grid of KPI cards: 4 columns on desktop, 2 on tablet, 1 on mobile.
 * Each card shows an icon, label, value and a colored trend tag.
 */
export function KpiCards({ kpis }: KpiCardsProps) {
  const { t } = useTranslation();

  return (
    <Grid columns={{ minimum: 1, mobile: 2, desktop: 4 }} gap="md" width="100%">
      {kpis.map((kpi) => (
        <Grid.Item key={kpi.id}>
          <Card variant="outlined" padding="lg" height="100%">
            <Stack direction="column" gap="sm">
              <Stack direction="row" gap="sm" align="center" justify="space-between">
                <Icon name={kpi.icon} size="lg" color="on-surface-variant" />
                <Tag label={kpi.change} color={kpi.changeColor} variant="ghost" size="sm" />
              </Stack>
              <Stack direction="column" gap="xs2">
                <Typography variant="display" size="sm" as="p">
                  {kpi.value}
                </Typography>
                <Typography variant="label" size="md" color="on-surface-variant">
                  {t(kpi.labelKey)}
                </Typography>
              </Stack>
            </Stack>
          </Card>
        </Grid.Item>
      ))}
    </Grid>
  );
}
