"use client";

import React from "react";
import { Filter, RotateCcw, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AnalyticsFilterValues {
  category: string;
  department: string;
  severity: string;
}

export const INITIAL_ANALYTICS_FILTERS: AnalyticsFilterValues = {
  category: "all",
  department: "all",
  severity: "all",
};

interface AnalyticsFiltersProps {
  filters: AnalyticsFilterValues;
  onChange: (key: keyof AnalyticsFilterValues, value: string) => void;
  onReset: () => void;
  className?: string;
}

const CATEGORY_FILTER_OPTIONS = [
  { label: "All Categories", value: "all" },
  { label: "Road & Potholes", value: "Road & Potholes" },
  { label: "Garbage / Waste", value: "Garbage / Waste" },
  { label: "Street Lights", value: "Street Lights" },
  { label: "Water Supply", value: "Water Supply" },
  { label: "Drainage", value: "Drainage" },
  { label: "Other", value: "Other" },
];

const DEPARTMENT_FILTER_OPTIONS = [
  { label: "All Departments", value: "all" },
  { label: "Roads", value: "Roads" },
  { label: "Sanitation", value: "Sanitation" },
  { label: "Electrical", value: "Electrical" },
  { label: "Water", value: "Water" },
  { label: "Drainage", value: "Drainage" },
  { label: "Other", value: "Other" },
];

const SEVERITY_FILTER_OPTIONS = [
  { label: "All Severities", value: "all" },
  { label: "Low", value: "Low" },
  { label: "Medium", value: "Medium" },
  { label: "High", value: "High" },
];

export function AnalyticsFilters({
  filters,
  onChange,
  onReset,
  className,
}: AnalyticsFiltersProps) {
  const isFiltered =
    filters.category !== "all" ||
    filters.department !== "all" ||
    filters.severity !== "all";

  return (
    <div
      className={cn(
        "p-3 sm:p-3.5 rounded-2xl border border-line bg-surface shadow-2xs flex flex-wrap items-center justify-between gap-3 text-xs",
        className
      )}
    >
      <div className="flex items-center gap-2 text-text-muted shrink-0 font-medium">
        <Filter className="w-3.5 h-3.5 text-brand-600" />
        <span>Filter Data:</span>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {/* Category Filter */}
        <div className="relative">
          <select
            value={filters.category}
            onChange={(e) => onChange("category", e.target.value)}
            aria-label="Filter analytics by Category"
            className="h-8 pl-2.5 pr-7 text-xs font-medium rounded-lg border border-line bg-surface text-text hover:border-slate-300 appearance-none focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 cursor-pointer shadow-2xs"
          >
            {CATEGORY_FILTER_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-subtle pointer-events-none" />
        </div>

        {/* Department Filter */}
        <div className="relative">
          <select
            value={filters.department}
            onChange={(e) => onChange("department", e.target.value)}
            aria-label="Filter analytics by Department"
            className="h-8 pl-2.5 pr-7 text-xs font-medium rounded-lg border border-line bg-surface text-text hover:border-slate-300 appearance-none focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 cursor-pointer shadow-2xs"
          >
            {DEPARTMENT_FILTER_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-subtle pointer-events-none" />
        </div>

        {/* Severity Filter */}
        <div className="relative">
          <select
            value={filters.severity}
            onChange={(e) => onChange("severity", e.target.value)}
            aria-label="Filter analytics by Severity"
            className="h-8 pl-2.5 pr-7 text-xs font-medium rounded-lg border border-line bg-surface text-text hover:border-slate-300 appearance-none focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 cursor-pointer shadow-2xs"
          >
            {SEVERITY_FILTER_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-subtle pointer-events-none" />
        </div>

        {/* Reset button */}
        {isFiltered && (
          <button
            type="button"
            onClick={onReset}
            className="h-8 px-2.5 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        )}
      </div>
    </div>
  );
}

export default AnalyticsFilters;
