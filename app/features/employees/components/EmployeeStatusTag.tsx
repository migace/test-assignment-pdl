import { useTranslation } from "react-i18next";
import { Tag } from "@zvoove/unity-ui";

import type { EmployeeStatus } from "../../../mocked/types/employee";
import { EMPLOYEE_STATUS } from "../lib/status";

type EmployeeStatusTagProps = {
  status: EmployeeStatus;
};

/** Renders an employee status as a colored Tag with a translated label. */
export function EmployeeStatusTag({ status }: EmployeeStatusTagProps) {
  const { t } = useTranslation();
  const config = EMPLOYEE_STATUS[status];

  return <Tag label={t(config.labelKey)} color={config.color} variant="solid" size="sm" />;
}
