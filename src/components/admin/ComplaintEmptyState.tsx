"use client";

import React from "react";
import { SearchX, RotateCcw } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";

interface ComplaintEmptyStateProps {
  onClearFilters: () => void;
  className?: string;
}

export function ComplaintEmptyState({
  onClearFilters,
  className,
}: ComplaintEmptyStateProps) {
  return (
    <EmptyState
      icon={SearchX}
      title="No complaints found"
      description="Try changing your search or filters."
      action={{
        label: "Clear Filters",
        onClick: onClearFilters,
        icon: RotateCcw,
      }}
      className={className}
    />
  );
}

export default ComplaintEmptyState;
