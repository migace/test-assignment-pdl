import type { TagProps } from "@zvoove/unity-ui";
import type { EmployeeStatus } from "../../../mocked/types/employee";

type StatusConfig = {
  /** Tag color token from the Unity UI palette. */
  color: NonNullable<TagProps["color"]>;
  /** i18n key for the human-readable status label. */
  labelKey: string;
};

/**
 * Maps each {@link EmployeeStatus} to a Tag color and a translation key.
 *
 * Covers all five statuses from the type — note that `bewerber-cockpit` exists
 * in the data but is intentionally absent from the status filter options.
 */
export const EMPLOYEE_STATUS: Record<EmployeeStatus, StatusConfig> = {
  mitarbeiter: { color: "green", labelKey: "employees.status.mitarbeiter" },
  bewerber: { color: "steel-blue", labelKey: "employees.status.bewerber" },
  ehemalig: { color: "neutral", labelKey: "employees.status.ehemalig" },
  zukuenftig: { color: "yellow", labelKey: "employees.status.zukuenftig" },
  "bewerber-cockpit": {
    color: "pink",
    labelKey: "employees.status.bewerberCockpit",
  },
};
