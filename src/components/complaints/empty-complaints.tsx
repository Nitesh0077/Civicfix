import React from "react";
import { FileQuestion, Plus, RefreshCw } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";

interface EmptyComplaintsProps {
  type: "empty" | "no_results";
  onClearFilters?: () => void;
  className?: string;
}

export function EmptyComplaints({
  type,
  onClearFilters,
  className,
}: EmptyComplaintsProps) {
  if (type === "empty") {
    return (
      <EmptyState
        icon={FileQuestion}
        title="No complaints yet"
        description="When you report an issue, it will appear here."
        action={{
          label: "Report an Issue",
          href: "/report",
          icon: Plus,
        }}
        className={className}
      />
    );
  }

  return (
    <EmptyState
      icon={FileQuestion}
      title="No complaints found"
      description="No complaints matched your search criteria or active filter tags."
      action={
        onClearFilters
          ? {
              label: "Reset Filters",
              onClick: onClearFilters,
              icon: RefreshCw,
            }
          : undefined
      }
      className={className}
    />
  );
}

export default EmptyComplaints;
