import { useMemo, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  Avatar,
  Stack,
  Table,
  type TableColumnProps,
  Typography,
} from "@zvoove/unity-ui";

import type { Employee } from "../../../mocked/types/employee";
import type { SortColumn, SortState } from "../hooks/useEmployeeFilters";
import { EMPLOYEE_COLUMNS, type EmployeeColumnId } from "../lib/columns";
import { EmployeeRowActions } from "./EmployeeRowActions";
import { EmployeeStatusTag } from "./EmployeeStatusTag";

type EmployeesTableProps = {
  employees: Employee[];
  loading: boolean;
  hiddenColumns: EmployeeColumnId[];
  sort: SortState | null;
  onSortChange: (sort: SortState | null) => void;
  /** Filter UI rendered in the table's filters slot. */
  toolbar?: ReactNode;
  /** Actions rendered in the table's actions slot (e.g. column visibility). */
  actions?: ReactNode;
  onEdit?: (employee: Employee) => void;
  onView?: (employee: Employee) => void;
  onDelete?: (employee: Employee) => void;
};

/**
 * Presentational employees table. Builds columns + rows from the data and wires
 * sorting through to the parent. All cell content uses Unity UI components.
 */
export function EmployeesTable({
  employees,
  loading,
  hiddenColumns,
  sort,
  onSortChange,
  toolbar,
  actions,
  onEdit,
  onView,
  onDelete,
}: Readonly<EmployeesTableProps>) {
  const { t } = useTranslation();

  const columns: TableColumnProps[] = useMemo(
    () =>
      EMPLOYEE_COLUMNS.map((column) => ({
        id: column.id,
        label: t(column.labelKey),
        orderable: column.orderable,
        align: column.align,
      })),
    [t],
  );

  const data = useMemo(
    () =>
      employees.map((employee) => ({
        id: employee.id,
        name: (
          <Stack direction="row" gap="sm" align="center">
            <Avatar
              name={`${employee.vorname} ${employee.nachname}`}
              image={employee.image}
              type={employee.image ? "image" : "initials"}
              size="sm"
            />
            <Typography variant="body" size="md">
              {employee.nachname}
            </Typography>
          </Stack>
        ),
        vorname: employee.vorname,
        beruf: employee.beruf,
        telefon: employee.telefon,
        plz: employee.plz,
        eintritt: employee.eintritt,
        ueberlassen: employee.ueberlassen,
        status: <EmployeeStatusTag status={employee.status} />,
        actions: (
          <EmployeeRowActions
            employee={employee}
            onEdit={onEdit}
            onView={onView}
            onDelete={onDelete}
          />
        ),
      })),
    [employees, onEdit, onView, onDelete],
  );

  return (
    <Table
      title={t("employees.table.title", { count: employees.length })}
      columns={columns}
      data={data}
      loading={loading}
      filters={toolbar}
      actions={actions}
      hiddenColumns={hiddenColumns}
      emptyState={t("employees.table.empty")}
      orderBy={
        sort ? { column: sort.column, direction: sort.direction } : undefined
      }
      onOrderByChange={({ columnId, direction }) => {
        onSortChange(
          direction === "none"
            ? null
            : { column: columnId as SortColumn, direction },
        );
      }}
    />
  );
}
