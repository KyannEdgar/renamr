import type { ImageStatus } from "../../types";

export interface StatusBadgeProps {
  status: ImageStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`status status-${status}`}
      role="status"
      aria-label={`Status: ${status}`}
    >
      {status}
    </span>
  );
}
