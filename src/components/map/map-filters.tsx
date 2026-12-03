"use client";

import React from "react";
import { X, RotateCcw } from "lucide-react";
import { MapSearch } from "./map-search";
import { cn } from "@/lib/utils";

export interface MapFilterState {
  category: string;
  status: string;
  severity: string;
  search: string;
}

export const INITIAL_MAP_FILTERS: MapFilterState = {
  category: "All",
  status: "All",
  severity: "All",
  search: "",
};

export const MAP_CATEGORY_OPTIONS = [
  "All",
  "Garbage / Waste",
  "Road & Potholes",
  "Street Lights",
  "Water Supply",
  "Drainage",
  "Other",
];

export const MAP_STATUS_OPTIONS = [
  { value: "All", label: "All Statuses" },
  { value: "Pending", label: "Pending" },
  { value: "In Progress", label: "In Progress" },
  { value: "Resolved", label: "Resolved" },
];

export const MAP_SEVERITY_OPTIONS = [
  { value: "All", label: "All Severities" },
  { value: "Low", label: "Low Severity" },
  { value: "Medium", label: "Medium Severity" },
  { value: "High", label: "High Severity" },
];

interface MapFiltersProps {
  filters: MapFilterState;
  onChangeFilter: <K extends keyof MapFilterState>(
    key: K,
    value: MapFilterState[K]
  ) => void;
  onClearFilters: () => void;
  activeFilterCount: number;
  className?: string;
}

export function MapFilters({
  filters,
  onChangeFilter,
  onClearFilters,
  activeFilterCount,
  className,
}: MapFiltersProps) {
  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3 w-full",
        className
      )}
    >
      {/* 1. Compact Search Box */}
      <div className="flex-1 min-w-[200px] max-w-sm">
        <MapSearch
          value={filters.search}
          onChange={(val) => onChangeFilter("search", val)}
          placeholder="Search location or issue"
        />
      </div>

      {/* 2. Compact Select Filters Group */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 flex-1 sm:flex-none">
        {/* Category Dropdown */}
        <div className="relative min-w-[130px] flex-1 sm:flex-none">
          <label htmlFor="map-filter-category" className="sr-only">
            Filter by Category
          </label>
          <select
            id="map-filter-category"
            value={filters.category}
            onChange={(e) => onChangeFilter("category", e.target.value)}
            className="w-full h-9.5 pl-3 pr-7 rounded-xl border border-line bg-surface text-xs text-text font-medium hover:border-slate-300 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20 cursor-pointer transition-colors"
          >
            {MAP_CATEGORY_OPTIONS.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "All" ? "All Categories" : cat}
              </option>
            ))}
          </select>
        </div>

        {/* Status Dropdown */}
        <div className="relative min-w-[120px] flex-1 sm:flex-none">
          <label htmlFor="map-filter-status" className="sr-only">
            Filter by Status
          </label>
          <select
            id="map-filter-status"
            value={filters.status}
            onChange={(e) => onChangeFilter("status", e.target.value)}
            className="w-full h-9.5 pl-3 pr-7 rounded-xl border border-line bg-surface text-xs text-text font-medium hover:border-slate-300 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20 cursor-pointer transition-colors"
          >
            {MAP_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Severity Dropdown */}
        <div className="relative min-w-[125px] flex-1 sm:flex-none">
          <label htmlFor="map-filter-severity" className="sr-only">
            Filter by Severity
          </label>
          <select
            id="map-filter-severity"
            value={filters.severity}
            onChange={(e) => onChangeFilter("severity", e.target.value)}
            className="w-full h-9.5 pl-3 pr-7 rounded-xl border border-line bg-surface text-xs text-text font-medium hover:border-slate-300 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20 cursor-pointer transition-colors"
          >
            {MAP_SEVERITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Clear Filters Button */}
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-surface hover:bg-surface-muted text-xs font-medium text-text-muted hover:text-text transition-colors cursor-pointer"
            aria-label="Clear active filters"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear Filters ({activeFilterCount})</span>
          </button>
        )}
      </div>
    </div>
  );
}
