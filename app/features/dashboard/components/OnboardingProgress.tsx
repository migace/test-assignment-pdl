import { useTranslation } from "react-i18next";
import {
  Card,
  Divider,
  Icon,
  ProgressIndicator,
  Stack,
  Typography,
} from "@zvoove/unity-ui";

import type { DashboardOnboardingStep } from "../../../mocked/types/dashboard";

type OnboardingProgressProps = {
  steps: DashboardOnboardingStep[];
};

/**
 * Onboarding progress section: a labeled linear progress bar per step.
 */
export function OnboardingProgress({ steps }: OnboardingProgressProps) {
  const { t } = useTranslation();

  return (
    <Card variant="outlined" padding="none" height="100%">
      <Stack padding="md" direction="row" gap="sm" align="center">
        <Icon name="checks" size="md" weight="light" />
        <Typography variant="title" size="md">
          {t("dashboard.sections.onboarding")}
        </Typography>
      </Stack>
      <Divider />
      <Stack direction="column" gap="lg" padding="md" width="100%">
        {steps.map((step) => (
          <Stack key={step.labelKey} direction="column" gap="xs" width="100%">
            <Stack direction="row" justify="space-between" align="center" width="100%">
              <Typography variant="body" size="md">
                {t(step.labelKey)}
              </Typography>
              <Typography variant="label" size="sm" color="on-surface-variant">
                {step.value}%
              </Typography>
            </Stack>
            <ProgressIndicator value={step.value} variant="linear" />
          </Stack>
        ))}
      </Stack>
    </Card>
  );
}
