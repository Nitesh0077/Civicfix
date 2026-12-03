"use client";

import React, { useState } from "react";
import { Search, X, Filter, ChevronDown, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AdminMapFilterState {
  search: string;
  status: string;
  category: string;
  severity: string;
  department: string;
  date: string;
}

export const INITIAL_ADMIN_MAP_FILTERS: AdminMapFilterState = {
  search: "",
  status: "all",
  category: "all",
  severity: "all",
  department: "all",
  date: "all",
};

interface AdminMapFiltersProps {
  filters: AdminMapFilterState;
  onChange: (key: keyof AdminMapFilterState, value: string) => void;
  onClearAll: () => void;
  className?: string;
}

const STATUS_OPTIONS = [
  { label: "All Statuses", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Reviewed", value: "reviewed" },
  { label: "Assigned", value: "assigned" },
  { label: "In Progress", value: "in_progress" },
  { label: "Resolved", value: "resolved" },
];

const CATEGORY_OPTIONS = [
  { label: "All Categories", value: "all" },
  { label: "Road & Potholes", value: "Road & Potholes" },
  { label: "Garbage / Waste", value: "Garbage / Waste" },
  { label: "Street Lights", value: "Street Lights" },
  { label: "Water Supply", value: "Water Supply" },
  { label: "Drainage", value: "Drainage" },
  { label: "Other", value: "Other" },
];

const SEVERITY_OPTIONS = [
  { label: "All Severities", value: "all" },
  { label: "Low", value: "low" },
  { label: "Medium", value: "medium" },
  { label: "High", value: "high" },
];

const DEPARTMENT_OPTIONS = [
  { label: "All Departments", value: "all" },
  { label: "Roads", value: "Roads" },
  { label: "Sanitation", value: "Sanitation" },
  { label: "Electrical", value: "Electrical" },
  { label: "Water", value: "Water" },
  { label: "Drainage", value: "Drainage" },
  { label: "Other", value: "Other" },
];

const DATE_OPTIONS = [
  { label: "All Time", value: "all" },
  { label: "Today", value: "today" },
  { label: "Last 7 days", value: "last_7_days" },
  { label: "Last 30 days", value: "last_30_days" },
  { label: "Last 3 months", value: "last_3_months" },
];

export function AdminMapFilters({
  filters,
  onChange,
  onClearAll,
  className,
}: AdminMapFiltersProps) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  // Active chips array
  const activeChips: { key: keyof AdminMapFilterState; label: string }[] = [];
  if (filters.status !== "all") {
    const opt = STATUS_OPTIONS.find((o) => o.value === filters.status);
    activeChips.push({ key: "status", label: `Status: ${opt?.label || filters.status}` });
  }
  if (filters.category !== "all") {
    activeChips.push({ key: "category", label: `Category: ${filters.category}` });
  }
  if (filters.severity !== "all") {
    activeChips.push({
      key: "severity",
      label: `Severity: ${filters.severity.charAt(0).toUpperCase() + filters.severity.slice(1)}`,
    });
  }
  if (filters.department !== "all") {
    activeChips.push({ key: "department", label: `Dept: ${filters.department}` });
  }
  if (filters.date !== "all") {
    const opt = DATE_OPTIONS.find((o) => o.value === filters.date);
    activeChips.push({ key: "date", label: `Date: ${opt?.label || filters.date}` });
  }
  if (filters.search.trim()) {
    activeChips.push({ key: "search", label: `Search: "${filters.search}"` });
  }

  const hasActiveFilters = activeChips.length > 0;

  return (
    <div className={cn("space-y-3", className)}>
      {/* Search & Filter Bar */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5">
        {/* Search input */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-subtle pointer-events-none" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange("search", e.target.value)}
            placeholder="Search location or complaint..."
            aria-label="Search location or complaint"
            className="w-full h-9 pl-9 pr-8 text-xs rounded-xl border border-line bg-surface text-text placeholder:text-text-subtle focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 transition-[border-color,box-shadow] duration-300 shadow-2xs"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onChange("search", "")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Mobile Filter Button */}
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          className="lg:hidden h-9 px-3 text-xs font-semibold rounded-xl border border-line bg-surface text-text hover:bg-surface-muted transition-colors inline-flex items-center justify-center gap-2 shadow-2xs cursor-pointer"
        >
          <Filter className="w-3.5 h-3.5 text-brand-600" />
          <span>Filters</span>
          {activeChips.length > 0 && (
            <span className="w-5 h-5 rounded-full bg-brand-600 text-white text-xs font-bold flex items-center justify-center">
              {activeChips.length}
            </span>
          )}
        </button>

        {/* Desktop Dropdowns */}
        <div className="hidden lg:flex items-center gap-2 flex-wrap">
          {/* Status Dropdown */}
          <div className="relative">
            <select
              value={filters.status}
              onChange={(e) => onChange("status", e.target.value)}
              aria-label="Filter by Status"
              className="h-9 pl-3 pr-7 text-xs font-medium rounded-lg border border-line bg-surface text-text hover:border-slate-300 appearance-none focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 cursor-pointer shadow-2xs"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.value === "all" ? "Status: All" : opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-subtle pointer-events-none" />
          </div>

          {/* Category Dropdown */}
          <div className="relative">
            <select
              value={filters.category}
              onChange={(e) => onChange("category", e.target.value)}
              aria-label="Filter by Category"
              className="h-9 pl-3 pr-7 text-xs font-medium rounded-lg border border-line bg-surface text-text hover:border-slate-300 appearance-none focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 cursor-pointer shadow-2xs"
            >
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.value === "all" ? "Category: All" : opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-subtle pointer-events-none" />
          </div>

          {/* Severity Dropdown */}
          <div className="relative">
            <select
              value={filters.severity}
              onChange={(e) => onChange("severity", e.target.value)}
              aria-label="Filter by Severity"
              className="h-9 pl-3 pr-7 text-xs font-medium rounded-lg border border-line bg-surface text-text hover:border-slate-300 appearance-none focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 cursor-pointer shadow-2xs"
            >
              {SEVERITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.value === "all" ? "Severity: All" : opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-subtle pointer-events-none" />
          </div>

          {/* Department Dropdown */}
          <div className="relative">
            <select
              value={filters.department}
              onChange={(e) => onChange("department", e.target.value)}
              aria-label="Filter by Department"
              className="h-9 pl-3 pr-7 text-xs font-medium rounded-lg border border-line bg-surface text-text hover:border-slate-300 appearance-none focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 cursor-pointer shadow-2xs"
            >
              {DEPARTMENT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.value === "all" ? "Department: All" : opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-subtle pointer-events-none" />
          </div>

          {/* Date Dropdown */}
          <div className="relative">
            <select
              value={filters.date}
              onChange={(e) => onChange("date", e.target.value)}
              aria-label="Filter by Date"
              className="h-9 pl-3 pr-7 text-xs font-medium rounded-lg border border-line bg-surface text-text hover:border-slate-300 appearance-none focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 cursor-pointer shadow-2xs"
            >
              {DATE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.value === "all" ? "Date: All" : opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-subtle pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Active Filter Chips Row (Section 9) */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-xs font-semibold text-text-muted">Active:</span>
          {activeChips.map((chip) => (
            <span
              key={chip.key}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-surface-muted text-text border border-line"
            >
              <span>{chip.label}</span>
              <button
                type="button"
                onClick={() => onChange(chip.key, chip.key === "search" ? "" : "all")}
                aria-label={`Remove filter ${chip.label}`}
                className="hover:text-rose-600 transition-colors cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}

          <button
            type="button"
            onClick={onClearAll}
            className="text-xs font-semibold text-primary hover:underline px-1.5 cursor-pointer ml-1"
          >
            Clear All
          </button>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter Map Issues"
          className="fixed inset-0 z-50 lg:hidden flex justify-end"
        >
          <div
            onClick={() => setMobileDrawerOpen(false)}
            className="fixed inset-0 bg-black/45 backdrop-blur-sm transition-opacity"
          />

          <div className="frosted-panel glass-overlay relative w-full max-w-xs h-full flex flex-col z-10 animate-in duration-300 p-4 space-y-4 overflow-y-auto border-l border-line">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h3 className="font-bold text-sm text-text">Filter Map Issues</h3>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close filter drawer"
                className="p-1.5 rounded-md text-text-subtle hover:text-text hover:bg-surface-muted"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Status */}
            <div className="space-y-1">
              <label htmlFor="mobile-map-status" className="text-xs font-semibold text-text-muted">Status</label>
              <select
                id="mobile-map-status"
                value={filters.status}
                onChange={(e) => onChange("status", e.target.value)}
                className="w-full h-9 px-3 text-xs rounded-lg border border-line bg-surface text-text"
              >
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Category */}
            <div className="space-y-1">
              <label htmlFor="mobile-map-category" className="text-xs font-semibold text-text-muted">Category</label>
              <select
                id="mobile-map-category"
                value={filters.category}
                onChange={(e) => onChange("category", e.target.value)}
                className="w-full h-9 px-3 text-xs rounded-lg border border-line bg-surface text-text"
              >
                {CATEGORY_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Severity */}
            <div className="space-y-1">
              <label htmlFor="mobile-map-severity" className="text-xs font-semibold text-text-muted">Severity</label>
              <select
                id="mobile-map-severity"
                value={filters.severity}
                onChange={(e) => onChange("severity", e.target.value)}
                className="w-full h-9 px-3 text-xs rounded-lg border border-line bg-surface text-text"
              >
                {SEVERITY_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Department */}
            <div className="space-y-1">
              <label htmlFor="mobile-map-department" className="text-xs font-semibold text-text-muted">Department</label>
              <select
                id="mobile-map-department"
                value={filters.department}
                onChange={(e) => onChange("department", e.target.value)}
                className="w-full h-9 px-3 text-xs rounded-lg border border-line bg-surface text-text"
              >
                {DEPARTMENT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Date */}
            <div className="space-y-1">
              <label htmlFor="mobile-map-date" className="text-xs font-semibold text-text-muted">Reported Date</label>
              <select
                id="mobile-map-date"
                value={filters.date}
                onChange={(e) => onChange("date", e.target.value)}
                className="w-full h-9 px-3 text-xs rounded-lg border border-line bg-surface text-text"
              >
                {DATE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-4 border-t border-line flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setMobileDrawerOpen(false);
                }}
                className="flex-1 h-9 text-xs font-semibold rounded-lg border border-line bg-surface text-text hover:bg-surface-muted"
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                className="flex-1 h-9 text-xs font-semibold rounded-lg bg-primary text-primary-foreground"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminMapFilters;
