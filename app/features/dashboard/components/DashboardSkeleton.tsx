import { Card, Grid, Skeleton, Stack } from "@zvoove/unity-ui";

/** Loading placeholder mirroring the dashboard layout. */
export function DashboardSkeleton() {
  return (
    <Stack direction="column" gap="lg" padding="lg" width="100%">
      {/* Header */}
      <Stack
        direction="row"
        justify="space-between"
        align="center"
        width="100%"
      >
        <Stack direction="column" gap="xs">
          <Skeleton width={220} height={28} />
          <Skeleton width={320} height={16} />
        </Stack>
        <Skeleton width={180} height={40} borderRadius="full" />
      </Stack>

      <Skeleton width="100%" height={56} borderRadius="md" />

      {/* KPI cards */}
      <Grid
        columns={{ minimum: 1, mobile: 2, desktop: 4 }}
        gap="md"
        width="100%"
      >
        {Array.from({ length: 4 }).map((_, index) => (
          <Grid.Item key={index}>
            <Card variant="outlined" padding="lg">
              <Stack direction="column" gap="sm">
                <Skeleton width={32} height={32} borderRadius="md" />
                <Skeleton width={64} height={32} />
                <Skeleton width={100} height={16} />
              </Stack>
            </Card>
          </Grid.Item>
        ))}
      </Grid>

      <Grid columns={{ minimum: 1, tablet: 2 }} gap="md" width="100%">
        {Array.from({ length: 2 }).map((_, index) => (
          <Grid.Item key={index}>
            <Card variant="outlined" padding="lg">
              <Stack direction="column" gap="md">
                <Skeleton width={160} height={20} />
                {Array.from({ length: 4 }).map((__, row) => (
                  <Skeleton key={row} width="100%" height={40} />
                ))}
              </Stack>
            </Card>
          </Grid.Item>
        ))}
      </Grid>
    </Stack>
  );
}
