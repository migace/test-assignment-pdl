import { useTranslation } from "react-i18next";
import { Grid, InfoBox, Stack } from "@zvoove/unity-ui";

import { ErrorState } from "../../components/feedback/ErrorState";
import { useDashboard } from "../../mocked/hooks/useDashboard";
import { ActivityFeed } from "./components/ActivityFeed";
import { DashboardHeader } from "./components/DashboardHeader";
import { DashboardSkeleton } from "./components/DashboardSkeleton";
import { KpiCards } from "./components/KpiCards";
import { OnboardingProgress } from "./components/OnboardingProgress";
import { UpcomingEvents } from "./components/UpcomingEvents";

/**
 * Dashboard page. Orchestrates data loading and composes the presentational
 * sections. Handles loading (skeleton) and error (retry) states.
 */
export function Dashboard() {
  const { t } = useTranslation();
  const { dashboard, isLoading, error, refetch } = useDashboard();

  if (error) return <ErrorState onRetry={refetch} />;
  if (isLoading || !dashboard) return <DashboardSkeleton />;

  return (
    <Stack direction="column" gap="lg" padding="lg" width="100%">
      <DashboardHeader />

      <InfoBox
        variant="subtle"
        icon="info"
        message={t(dashboard.announcementKey)}
      />

      <KpiCards kpis={dashboard.kpis} />

      <Grid columns={{ minimum: 1, tablet: 2 }} gap="md" width="100%">
        <Grid.Item>
          <ActivityFeed activities={dashboard.activities} />
        </Grid.Item>
        <Grid.Item>
          <UpcomingEvents events={dashboard.upcomingEvents} />
        </Grid.Item>
      </Grid>

      <OnboardingProgress steps={dashboard.onboardingProgress} />
    </Stack>
  );
}
