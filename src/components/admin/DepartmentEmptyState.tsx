"use client";

import React from "react";
import { Building2, RotateCcw } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";

interface DepartmentEmptyStateProps {
  onClearFilters: () => void;
  className?: string;
}

export function DepartmentEmptyState({
  onClearFilters,
  className,
}: DepartmentEmptyStateProps) {
  return (
    <EmptyState
      icon={Building2}
      title="No departments found"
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

export default DepartmentEmptyState;
