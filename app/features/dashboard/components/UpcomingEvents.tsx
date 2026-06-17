import { useTranslation } from "react-i18next";
import {
  Card,
  Divider,
  Icon,
  List,
  Stack,
  Tag,
  Typography,
} from "@zvoove/unity-ui";

import type { DashboardUpcomingEvent } from "../../../mocked/types/dashboard";

type UpcomingEventsProps = {
  events: DashboardUpcomingEvent[];
};

/**
 * Upcoming events rendered with the List component: title, date and a colored
 * category tag.
 */
export function UpcomingEvents({ events }: UpcomingEventsProps) {
  const { t } = useTranslation();

  const items = events.map((event) => ({
    id: event.id,
    content: (
      <Stack
        direction="row"
        gap="sm"
        align="center"
        justify="space-between"
        width="100%"
      >
        <Stack direction="column" gap="xs2">
          <Typography variant="body" size="md">
            {t(event.titleKey)}
          </Typography>
          <Typography variant="label" size="sm" color="on-surface-variant">
            {event.date}
          </Typography>
        </Stack>
        <Tag
          label={t(event.tagLabelKey)}
          color={event.tagColor}
          variant="ghost"
          size="sm"
        />
      </Stack>
    ),
  }));

  return (
    <Card variant="outlined" padding="none" height="100%">
      <Stack padding="md" direction="row" gap="sm" align="center">
        <Icon name="calendar" size="md" weight="light" />
        <Typography variant="title" size="md">
          {t("dashboard.sections.upcoming")}
        </Typography>
      </Stack>
      <Divider />
      <List items={items} />
    </Card>
  );
}
