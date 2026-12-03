"use client";

import React, { useState } from "react";
import { Filter, X, ArrowUpDown, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FilterState {
  status: string;
  category: string;
  dateRange: string;
  sortBy: string;
}

interface ComplaintFiltersProps {
  filters: FilterState;
  onChangeFilter: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
  onClearFilters: () => void;
  activeFilterCount: number;
  className?: string;
}

export const CATEGORY_OPTIONS = [
  "All",
  "Garbage / Waste",
  "Road & Potholes",
  "Street Lights",
  "Water Supply",
  "Drainage",
  "Other",
];

export const STATUS_OPTIONS = [
  { value: "all", label: "All Statuses" },
  { value: "pending", label: "Pending" },
  { value: "in_progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
];

export const DATE_OPTIONS = [
  { value: "all", label: "All Time" },
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 3 months" },
];

export const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "recently_updated", label: "Recently updated" },
];

export function ComplaintFilters({
  filters,
  onChangeFilter,
  onClearFilters,
  activeFilterCount,
  className,
}: ComplaintFiltersProps) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  return (
    <div className={cn("space-y-3", className)}>
      {/* Mobile Toggle Button */}
      <div className="flex sm:hidden items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(!mobileDrawerOpen)}
          className={cn(
            "flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer",
            activeFilterCount > 0
              ? "border-primary bg-primary/10 text-primary font-semibold"
              : "border-line bg-surface text-text hover:bg-surface-muted"
          )}
        >
          <Filter className="w-3.5 h-3.5" />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="w-4.5 h-4.5 rounded-full bg-brand-600 text-white text-xs flex items-center justify-center font-bold">
              {activeFilterCount}
            </span>
          )}
          <ChevronDown
            className={cn(
              "w-3.5 h-3.5 transition-transform duration-200",
              mobileDrawerOpen && "rotate-180"
            )}
          />
        </button>

        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onClearFilters}
            className="text-xs text-text-muted hover:text-text underline underline-offset-2 transition-colors py-1 cursor-pointer"
          >
            Reset
          </button>
        )}
      </div>

      {/* Filter Controls Row (Always visible on sm+, expandable on mobile) */}
      <div
        className={cn(
          "flex flex-col sm:flex-row sm:items-center sm:flex-wrap gap-2.5 sm:gap-3",
          !mobileDrawerOpen && "hidden sm:flex"
        )}
      >
        {/* 1. Status Filter */}
        <div className="relative min-w-[130px] flex-1 sm:flex-none">
          <label htmlFor="filter-status" className="sr-only">
            Status
          </label>
          <select
            id="filter-status"
            value={filters.status}
            onChange={(e) => onChangeFilter("status", e.target.value)}
            className="w-full h-9.5 pl-3 pr-8 rounded-xl border border-line bg-surface text-xs text-text font-medium hover:border-slate-300 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20 cursor-pointer transition-colors"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* 2. Category Filter */}
        <div className="relative min-w-[150px] flex-1 sm:flex-none">
          <label htmlFor="filter-category" className="sr-only">
            Category
          </label>
          <select
            id="filter-category"
            value={filters.category}
            onChange={(e) => onChangeFilter("category", e.target.value)}
            className="w-full h-9.5 pl-3 pr-8 rounded-xl border border-line bg-surface text-xs text-text font-medium hover:border-slate-300 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20 cursor-pointer transition-colors"
          >
            {CATEGORY_OPTIONS.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "All" ? "All Categories" : cat}
              </option>
            ))}
          </select>
        </div>

        {/* 3. Date Range Filter */}
        <div className="relative min-w-[130px] flex-1 sm:flex-none">
          <label htmlFor="filter-date" className="sr-only">
            Date
          </label>
          <select
            id="filter-date"
            value={filters.dateRange}
            onChange={(e) => onChangeFilter("dateRange", e.target.value)}
            className="w-full h-9.5 pl-3 pr-8 rounded-xl border border-line bg-surface text-xs text-text font-medium hover:border-slate-300 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20 cursor-pointer transition-colors"
          >
            {DATE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* 4. Sort By Filter */}
        <div className="relative min-w-[140px] flex-1 sm:flex-none sm:ml-auto">
          <label htmlFor="filter-sort" className="sr-only">
            Sort
          </label>
          <div className="relative flex items-center">
            <ArrowUpDown className="absolute left-3 w-3.5 h-3.5 text-text-subtle pointer-events-none" />
            <select
              id="filter-sort"
              value={filters.sortBy}
              onChange={(e) => onChangeFilter("sortBy", e.target.value)}
              className="w-full h-9.5 pl-8 pr-8 rounded-xl border border-line bg-surface text-xs text-text font-medium hover:border-slate-300 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20 cursor-pointer transition-colors"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Clear Filters Button (Desktop) */}
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={onClearFilters}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-medium text-text-muted hover:text-text hover:bg-surface-muted transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Clear ({activeFilterCount})</span>
          </button>
        )}
      </div>
    </div>
  );
}
