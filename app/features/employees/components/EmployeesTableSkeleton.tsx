import { Skeleton, Stack } from "@zvoove/unity-ui";

type EmployeesTableSkeletonProps = {
  rows?: number;
};

/** Loading placeholder for the employees table body. */
export function EmployeesTableSkeleton({ rows = 8 }: EmployeesTableSkeletonProps) {
  return (
    <Stack direction="column" gap="sm" padding="md" width="100%">
      {Array.from({ length: rows }).map((_, index) => (
        <Stack key={index} direction="row" gap="md" align="center" width="100%">
          <Skeleton width={32} height={32} borderRadius="full" />
          <Skeleton width="22%" height={16} />
          <Skeleton width="18%" height={16} />
          <Skeleton width="18%" height={16} />
          <Skeleton width="14%" height={16} />
          <Skeleton width={80} height={24} borderRadius="full" />
        </Stack>
      ))}
    </Stack>
  );
}
