import { useTranslation } from "react-i18next";
import { Button, PopUpMenu, type PopUpMenuItem } from "@zvoove/unity-ui";

import type { Employee } from "../../../mocked/types/employee";

type EmployeeRowActionsProps = {
  employee: Employee;
  onEdit?: (employee: Employee) => void;
  onView?: (employee: Employee) => void;
  onDelete?: (employee: Employee) => void;
};

/**
 * Per-row action menu (edit, view details, delete) rendered as a PopUpMenu
 * triggered by an icon button.
 */
export function EmployeeRowActions({
  employee,
  onEdit,
  onView,
  onDelete,
}: EmployeeRowActionsProps) {
  const { t } = useTranslation();

  const items: PopUpMenuItem[] = [
    { id: "edit", label: t("employees.actions.edit"), icon: "edit" },
    { id: "view", label: t("employees.actions.view"), icon: "show" },
    { id: "divider", label: "", isDivider: true },
    { id: "delete", label: t("employees.actions.delete"), icon: "delete" },
  ];

  const handleItemClick = (item: PopUpMenuItem) => {
    switch (item.id) {
      case "edit":
        onEdit?.(employee);
        break;
      case "view":
        onView?.(employee);
        break;
      case "delete":
        onDelete?.(employee);
        break;
    }
  };

  return (
    <PopUpMenu
      items={items}
      placement="bottom-right"
      onItemClick={handleItemClick}
    >
      <Button
        variant="text"
        icon="more-vertical"
        hideLabel
        aria-label={t("employees.actions.menu")}
      >
        {t("employees.actions.menu")}
      </Button>
    </PopUpMenu>
  );
}
