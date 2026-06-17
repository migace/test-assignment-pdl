import { useTranslation } from "react-i18next";
import {
  Avatar,
  Card,
  Divider,
  Icon,
  List,
  Stack,
  Typography,
} from "@zvoove/unity-ui";

import type { DashboardActivity } from "../../../mocked/types/dashboard";

type ActivityFeedProps = {
  activities: DashboardActivity[];
};

/**
 * Recent activity feed rendered with the List component: an avatar, the actor's
 * name + action, and a relative timestamp.
 */
export function ActivityFeed({ activities }: ActivityFeedProps) {
  const { t } = useTranslation();

  const items = activities.map((activity) => ({
    id: activity.id,
    content: (
      <Stack direction="row" gap="sm" align="center" width="100%">
        <Avatar name={activity.name} type="initials" size="md" />
        <Stack direction="column" gap="xs2">
          <Typography variant="body" size="md">
            <strong>{activity.name}</strong> {t(activity.actionKey)}
          </Typography>
          <Typography variant="label" size="sm" color="on-surface-variant">
            {t(activity.timeKey)}
          </Typography>
        </Stack>
      </Stack>
    ),
  }));

  return (
    <Card variant="outlined" padding="none" height="100%">
      <Stack padding="md" direction="row" gap="sm" align="center">
        <Icon name="time" size="md" weight="light" />
        <Typography variant="title" size="md">
          {t("dashboard.sections.activity")}
        </Typography>
      </Stack>
      <Divider />
      <List items={items} />
    </Card>
  );
}
