"use client";

import React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type DepartmentSortOption =
  | "name"
  | "most_complaints"
  | "most_pending"
  | "highest_resolution_rate";

interface DepartmentFiltersProps {
  statusFilter: string;
  onStatusFilterChange: (status: string) => void;
  sortOption: DepartmentSortOption;
  onSortOptionChange: (sort: DepartmentSortOption) => void;
  className?: string;
}

const STATUS_OPTIONS = [
  { label: "All Statuses", value: "all" },
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

const SORT_OPTIONS: { label: string; value: DepartmentSortOption }[] = [
  { label: "Name", value: "name" },
  { label: "Most Complaints", value: "most_complaints" },
  { label: "Most Pending", value: "most_pending" },
  { label: "Highest Resolution Rate", value: "highest_resolution_rate" },
];

export function DepartmentFilters({
  statusFilter,
  onStatusFilterChange,
  sortOption,
  onSortOptionChange,
  className,
}: DepartmentFiltersProps) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 text-xs",
        className
      )}
    >
      {/* Status Segmented Buttons / Dropdown */}
      <div className="flex items-center gap-1.5 p-1 rounded-xl bg-muted border border-border">
        {STATUS_OPTIONS.map((opt) => {
          const isSelected = statusFilter === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onStatusFilterChange(opt.value)}
              className={cn(
                "px-3 py-1 rounded-lg text-xs font-semibold transition-colors duration-300 cursor-pointer",
                isSelected
                  ? "bg-surface text-text shadow-2xs"
                  : "text-text-muted hover:text-text"
              )}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Sort By Dropdown */}
      <div className="flex items-center gap-2">
        <span className="text-text-muted font-medium shrink-0">Sort by:</span>
        <div className="relative">
          <select
            value={sortOption}
            onChange={(e) => onSortOptionChange(e.target.value as DepartmentSortOption)}
            aria-label="Sort departments"
            className="h-8 pl-3 pr-7 text-xs font-semibold rounded-lg border border-line bg-surface text-text hover:border-foreground/25 appearance-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary cursor-pointer shadow-2xs"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-subtle pointer-events-none" />
        </div>
      </div>
    </div>
  );
}

export default DepartmentFilters;
