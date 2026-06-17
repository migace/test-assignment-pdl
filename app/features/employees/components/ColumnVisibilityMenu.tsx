import { useTranslation } from "react-i18next";
import { Button, PopUpMenu, type PopUpMenuItem } from "@zvoove/unity-ui";

import { EMPLOYEE_COLUMNS, type EmployeeColumnId } from "../lib/columns";

type ColumnVisibilityMenuProps = {
  hiddenColumns: EmployeeColumnId[];
  onChange: (hidden: EmployeeColumnId[]) => void;
};

const TOGGLEABLE = EMPLOYEE_COLUMNS.filter((column) => column.toggleable);

/**
 * Multi-select menu to show/hide table columns. The menu's selection represents
 * the *visible* toggleable columns; everything unselected goes to hiddenColumns.
 */
export function ColumnVisibilityMenu({
  hiddenColumns,
  onChange,
}: ColumnVisibilityMenuProps) {
  const { t } = useTranslation();

  const items: PopUpMenuItem[] = TOGGLEABLE.map((column) => ({
    id: column.id,
    label: t(column.labelKey),
    keepOpen: true,
  }));

  const visible = TOGGLEABLE.filter(
    (column) => !hiddenColumns.includes(column.id),
  ).map((column) => column.id);

  return (
    <PopUpMenu
      items={items}
      selectable="multiple"
      selectedItem={visible}
      placement="bottom-right"
      onItemClick={(_item, selected) => {
        const nextVisible = Array.isArray(selected)
          ? selected
          : selected
            ? [selected]
            : [];
        onChange(
          TOGGLEABLE.filter(
            (column) => !nextVisible.includes(column.id),
          ).map((column) => column.id),
        );
      }}
    >
      <Button variant="outlined" icon="columns" size="sm">
        {t("employees.filters.columns")}
      </Button>
    </PopUpMenu>
  );
}
