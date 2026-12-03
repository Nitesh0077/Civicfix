"use client";

import React from "react";
import { Calendar, Download, ChevronDown } from "lucide-react";
import { AnalyticsPeriod } from "@/types/analytics.types";
import { cn } from "@/lib/utils";

interface AnalyticsHeaderProps {
  selectedPeriod: AnalyticsPeriod;
  onPeriodChange: (period: AnalyticsPeriod) => void;
  onExport: () => void;
  className?: string;
}

export const PERIOD_OPTIONS: { label: string; value: AnalyticsPeriod }[] = [
  { label: "Last 7 Days", value: "7d" },
  { label: "Last 30 Days", value: "30d" },
  { label: "Last 3 Months", value: "3m" },
  { label: "Last 6 Months", value: "6m" },
  { label: "Last Year", value: "1y" },
];

export function AnalyticsHeader({
  selectedPeriod,
  onPeriodChange,
  onExport,
  className,
}: AnalyticsHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-1",
        className
      )}
    >
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text">
          Analytics
        </h1>
        <p className="text-sm text-text-muted mt-1">
          Understand civic issues and resolution trends.
        </p>
      </div>

      {/* Controls: Date Range Selector + Export Button */}
      <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
        {/* Compact Date Range Dropdown */}
        <div className="relative">
          <label htmlFor="analytics-period-select" className="sr-only">
            Select Date Range
          </label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted pointer-events-none" />
            <select
              id="analytics-period-select"
              value={selectedPeriod}
              onChange={(e) => onPeriodChange(e.target.value as AnalyticsPeriod)}
              className="h-9 pl-8.5 pr-8 text-xs font-semibold rounded-xl border border-line bg-surface text-text hover:bg-surface-muted appearance-none focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 transition-[border-color,box-shadow] duration-300 cursor-pointer shadow-2xs"
            >
              {PERIOD_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-subtle pointer-events-none" />
          </div>
        </div>

        {/* Export Report Button */}
        <button
          type="button"
          onClick={onExport}
          aria-label="Export Analytics Report to CSV"
          className="h-9 px-3.5 text-xs font-semibold rounded-xl bg-brand-600 text-white hover:bg-brand-700 active:scale-[0.98] transition-[transform,background-color] duration-300 inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Report</span>
        </button>
      </div>
    </div>
  );
}

export default AnalyticsHeader;
