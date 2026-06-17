import { Chip, PopUpMenu, type PopUpMenuItem } from "@zvoove/unity-ui";

import type { EmployeeFilterOption } from "../../../mocked/types/employee";

type FilterChipProps = {
  /** Category label shown when nothing is selected. */
  label: string;
  options: EmployeeFilterOption[];
  /** Currently selected option value, or undefined. */
  selectedValue?: string;
  /** Called with the clicked option value (toggle handled by the parent hook). */
  onSelect: (value: string) => void;
};

/**
 * A single chip-based filter menu: a filter Chip that opens a single-select
 * PopUpMenu of options. When an option is selected the chip shows it and turns
 * primary; clicking the active option again deselects it (toggle).
 */
export function FilterChip({
  label,
  options,
  selectedValue,
  onSelect,
}: FilterChipProps) {
  const items: PopUpMenuItem[] = options.map((option) => ({
    id: option.value,
    label: option.label,
  }));

  const selectedOption = options.find((o) => o.value === selectedValue);
  const isActive = Boolean(selectedOption);

  return (
    <PopUpMenu
      items={items}
      selectable="single"
      selectedItem={selectedValue}
      onItemClick={(item) => onSelect(item.id)}
    >
      <Chip
        type="filter"
        label={selectedOption ? `${label}: ${selectedOption.label}` : label}
        variant={isActive ? "primary" : "secondary"}
        showDropdownIcon
      />
    </PopUpMenu>
  );
}
