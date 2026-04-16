import { Badge } from "./ui/Badge";
import { type ComplaintStatus } from "../types";

export function StatusBadge({ status }: { status: ComplaintStatus }) {
  const tone =
    status === "Resolved"
      ? "mint"
      : status === "In Progress"
        ? "brand"
        : status === "Rejected"
          ? "red"
          : status === "Approved"
            ? "amber"
            : "slate";

  return <Badge tone={tone}>{status}</Badge>;
}

