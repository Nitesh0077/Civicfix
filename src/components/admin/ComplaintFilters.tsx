"use client";

import React, { useState, useEffect } from "react";
import { Filter, X, ChevronDown, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ComplaintFilterValues {
  status: string;
  category: string;
  severity: string;
  date: string;
  department: string;
  sort: string;
}

interface ComplaintFiltersProps {
  filters: ComplaintFilterValues;
  onFilterChange: (key: keyof ComplaintFilterValues, value: string) => void;
  onResetFilters: () => void;
  className?: string;
}

export const CATEGORY_OPTIONS = [
  { label: "All Categories", value: "all" },
  { label: "Road & Potholes", value: "Road & Potholes" },
  { label: "Garbage / Waste", value: "Garbage / Waste" },
  { label: "Street Lights", value: "Street Lights" },
  { label: "Water Supply", value: "Water Supply" },
  { label: "Drainage", value: "Drainage" },
  { label: "Other", value: "Other" },
];

export const STATUS_OPTIONS = [
  { label: "All Statuses", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "In Progress", value: "in_progress" },
  { label: "Resolved", value: "resolved" },
];

export const SEVERITY_OPTIONS = [
  { label: "All Severities", value: "all" },
  { label: "Low", value: "low" },
  { label: "Medium", value: "medium" },
  { label: "High", value: "high" },
];

export const DATE_OPTIONS = [
  { label: "All Time", value: "all" },
  { label: "Today", value: "today" },
  { label: "Last 7 days", value: "last_7_days" },
  { label: "Last 30 days", value: "last_30_days" },
  { label: "Last 3 months", value: "last_3_months" },
];

export const DEPARTMENT_OPTIONS = [
  { label: "All Departments", value: "all" },
  { label: "Unassigned", value: "unassigned" },
  { label: "Roads", value: "Roads" },
  { label: "Sanitation", value: "Sanitation" },
  { label: "Electrical", value: "Electrical" },
  { label: "Water", value: "Water" },
  { label: "Drainage", value: "Drainage" },
  { label: "Parks", value: "Parks" },
  { label: "Other", value: "Other" },
];

export const SORT_OPTIONS = [
  { label: "Newest", value: "newest" },
  { label: "Oldest", value: "oldest" },
  { label: "Highest Severity", value: "highest_severity" },
  { label: "Recently Updated", value: "recently_updated" },
];

export function ComplaintFilters({
  filters,
  onFilterChange,
  onResetFilters,
  className,
}: ComplaintFiltersProps) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Count active non-default filters
  const activeCount = [
    filters.status !== "all",
    filters.category !== "all",
    filters.severity !== "all",
    filters.date !== "all",
    filters.department !== "all",
  ].filter(Boolean).length;

  // Close drawer on escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileDrawerOpen) {
        setMobileDrawerOpen(false);
      }
    };
    if (mobileDrawerOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileDrawerOpen]);

  return (
    <div className={cn("space-y-3", className)}>
      {/* Mobile Drawer Trigger & Sort */}
      <div className="flex items-center justify-between gap-3 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          className="flex-1 flex items-center justify-center gap-2 h-10 px-4 text-xs font-semibold rounded-xl border border-line bg-surface text-text hover:bg-surface-muted transition-colors shadow-2xs"
          aria-haspopup="dialog"
          aria-expanded={mobileDrawerOpen}
        >
          <Filter className="w-3.5 h-3.5 text-text-muted" />
          <span>Filters</span>
          {activeCount > 0 && (
            <span className="w-5 h-5 rounded-full bg-brand-600 text-white text-xs font-bold flex items-center justify-center">
              {activeCount}
            </span>
          )}
        </button>

        {/* Sort on Mobile */}
        <div className="relative flex-1">
          <label htmlFor="mobile-sort-select" className="sr-only">
            Sort by
          </label>
          <select
            id="mobile-sort-select"
            value={filters.sort}
            onChange={(e) => onFilterChange("sort", e.target.value)}
            className="w-full h-10 pl-3 pr-8 text-xs font-medium rounded-xl border border-line bg-surface text-text appearance-none focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 transition-[border-color,box-shadow] duration-300 shadow-2xs cursor-pointer"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                Sort: {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-subtle pointer-events-none" />
        </div>
      </div>

      {/* Desktop Filter Row */}
      <div className="hidden lg:flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Status Select */}
          <div className="relative">
            <label htmlFor="desktop-status-filter" className="sr-only">
              Filter by Status
            </label>
            <select
              id="desktop-status-filter"
              value={filters.status}
              onChange={(e) => onFilterChange("status", e.target.value)}
              className="h-9 pl-3 pr-7 text-xs font-medium rounded-lg border border-line bg-surface text-text hover:border-slate-300 appearance-none focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 transition-[border-color,box-shadow] duration-300 cursor-pointer shadow-2xs"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.value === "all" ? "Status: All" : opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-subtle pointer-events-none" />
          </div>

          {/* Category Select */}
          <div className="relative">
            <label htmlFor="desktop-category-filter" className="sr-only">
              Filter by Category
            </label>
            <select
              id="desktop-category-filter"
              value={filters.category}
              onChange={(e) => onFilterChange("category", e.target.value)}
              className="h-9 pl-3 pr-7 text-xs font-medium rounded-lg border border-line bg-surface text-text hover:border-slate-300 appearance-none focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 transition-[border-color,box-shadow] duration-300 cursor-pointer shadow-2xs"
            >
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.value === "all" ? "Category: All" : opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-subtle pointer-events-none" />
          </div>

          {/* Severity Select */}
          <div className="relative">
            <label htmlFor="desktop-severity-filter" className="sr-only">
              Filter by Severity
            </label>
            <select
              id="desktop-severity-filter"
              value={filters.severity}
              onChange={(e) => onFilterChange("severity", e.target.value)}
              className="h-9 pl-3 pr-7 text-xs font-medium rounded-lg border border-line bg-surface text-text hover:border-slate-300 appearance-none focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 transition-[border-color,box-shadow] duration-300 cursor-pointer shadow-2xs"
            >
              {SEVERITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.value === "all" ? "Severity: All" : opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-subtle pointer-events-none" />
          </div>

          {/* Department Select */}
          <div className="relative">
            <label htmlFor="desktop-dept-filter" className="sr-only">
              Filter by Department
            </label>
            <select
              id="desktop-dept-filter"
              value={filters.department}
              onChange={(e) => onFilterChange("department", e.target.value)}
              className="h-9 pl-3 pr-7 text-xs font-medium rounded-lg border border-line bg-surface text-text hover:border-slate-300 appearance-none focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 transition-[border-color,box-shadow] duration-300 cursor-pointer shadow-2xs"
            >
              {DEPARTMENT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.value === "all" ? "Department: All" : opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-subtle pointer-events-none" />
          </div>

          {/* Date Range Select */}
          <div className="relative">
            <label htmlFor="desktop-date-filter" className="sr-only">
              Filter by Date
            </label>
            <select
              id="desktop-date-filter"
              value={filters.date}
              onChange={(e) => onFilterChange("date", e.target.value)}
              className="h-9 pl-3 pr-7 text-xs font-medium rounded-lg border border-line bg-surface text-text hover:border-slate-300 appearance-none focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 transition-[border-color,box-shadow] duration-300 cursor-pointer shadow-2xs"
            >
              {DATE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.value === "all" ? "Date: All" : opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-subtle pointer-events-none" />
          </div>

          {/* Reset Filters button if any filter active */}
          {activeCount > 0 && (
            <button
              type="button"
              onClick={onResetFilters}
              className="h-9 px-3 inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>

        {/* Sort by Select */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-text-muted shrink-0">Sort by:</span>
          <div className="relative">
            <label htmlFor="desktop-sort-filter" className="sr-only">
              Sort order
            </label>
            <select
              id="desktop-sort-filter"
              value={filters.sort}
              onChange={(e) => onFilterChange("sort", e.target.value)}
              className="h-9 pl-3 pr-7 text-xs font-semibold rounded-lg border border-line bg-surface text-text hover:border-slate-300 appearance-none focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 transition-[border-color,box-shadow] duration-300 cursor-pointer shadow-2xs"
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

      {/* Mobile Filter Drawer / Modal */}
      {mobileDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter Complaints"
          className="fixed inset-0 z-50 lg:hidden flex justify-end"
        >
          {/* Backdrop */}
          <div
            onClick={() => setMobileDrawerOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity animate-in fade-in"
          />

          {/* Drawer Sheet */}
          <div className="relative w-full max-w-xs sm:max-w-sm bg-surface h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-200">
            {/* Header */}
            <div className="p-4 border-b border-line flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-brand-600" />
                <h3 className="text-base font-bold text-text">Filter Complaints</h3>
              </div>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                aria-label="Close filter drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Form */}
            <div className="p-4 space-y-4 flex-1 overflow-y-auto">
              {/* Status */}
              <div className="space-y-1.5">
                <label
                  htmlFor="drawer-status"
                  className="text-xs font-medium text-text-muted"
                >
                  Status
                </label>
                <select
                  id="drawer-status"
                  value={filters.status}
                  onChange={(e) => onFilterChange("status", e.target.value)}
                  className="w-full h-10 px-3 text-sm rounded-xl border border-line bg-surface text-text focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Category */}
              <div className="space-y-1.5">
                <label
                  htmlFor="drawer-category"
                  className="text-xs font-medium text-text-muted"
                >
                  Category
                </label>
                <select
                  id="drawer-category"
                  value={filters.category}
                  onChange={(e) => onFilterChange("category", e.target.value)}
                  className="w-full h-10 px-3 text-sm rounded-xl border border-line bg-surface text-text focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
                >
                  {CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Severity */}
              <div className="space-y-1.5">
                <label
                  htmlFor="drawer-severity"
                  className="text-xs font-medium text-text-muted"
                >
                  Severity
                </label>
                <select
                  id="drawer-severity"
                  value={filters.severity}
                  onChange={(e) => onFilterChange("severity", e.target.value)}
                  className="w-full h-10 px-3 text-sm rounded-xl border border-line bg-surface text-text focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
                >
                  {SEVERITY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Department */}
              <div className="space-y-1.5">
                <label
                  htmlFor="drawer-dept"
                  className="text-xs font-medium text-text-muted"
                >
                  Department
                </label>
                <select
                  id="drawer-dept"
                  value={filters.department}
                  onChange={(e) => onFilterChange("department", e.target.value)}
                  className="w-full h-10 px-3 text-sm rounded-xl border border-line bg-surface text-text focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
                >
                  {DEPARTMENT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date */}
              <div className="space-y-1.5">
                <label
                  htmlFor="drawer-date"
                  className="text-xs font-medium text-text-muted"
                >
                  Reported Date
                </label>
                <select
                  id="drawer-date"
                  value={filters.date}
                  onChange={(e) => onFilterChange("date", e.target.value)}
                  className="w-full h-10 px-3 text-sm rounded-xl border border-line bg-surface text-text focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
                >
                  {DATE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="p-4 border-t border-line bg-surface-muted flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onResetFilters();
                  setMobileDrawerOpen(false);
                }}
                className="flex-1 h-10 text-xs font-semibold rounded-xl border border-line bg-surface text-text hover:bg-slate-100 transition-colors"
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="flex-1 h-10 text-xs font-semibold rounded-xl bg-brand-600 text-white hover:bg-brand-700 transition-colors shadow-2xs"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ComplaintFilters;
