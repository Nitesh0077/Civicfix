"use client";

import React from "react";
import { MockComplaintStatus } from "@/types/complaint.types";
import { cn } from "@/lib/utils";

interface ComplaintSummaryCounts {
  total: number;
  pending: number;
  inProgress: number;
  resolved: number;
}

interface ComplaintSummaryProps {
  counts: ComplaintSummaryCounts;
  activeStatusFilter?: string;
  onSelectStatus?: (status: string) => void;
  className?: string;
}

export function ComplaintSummary({
  counts,
  activeStatusFilter = "all",
  onSelectStatus,
  className,
}: ComplaintSummaryProps) {
  const items: {
    id: "all" | MockComplaintStatus;
    label: string;
    count: number;
    colorClasses: string;
    dotClass: string;
  }[] = [
    {
      id: "all",
      label: "Total",
      count: counts.total,
      colorClasses:
        activeStatusFilter === "all"
          ? "border-line-strong bg-surface text-text shadow-2xs font-semibold"
          : "border-line bg-surface-muted/70 hover:bg-surface text-text-muted",
      dotClass: "bg-text-subtle",
    },
    {
      id: "pending",
      label: "Pending",
      count: counts.pending,
      colorClasses:
        activeStatusFilter === "pending"
          ? "border-status-pending-border bg-status-pending-bg text-status-pending-fg shadow-2xs font-semibold ring-1 ring-status-pending-border"
          : "border-status-pending-border/60 bg-status-pending-bg/50 hover:bg-status-pending-bg text-status-pending-fg",
      dotClass: "bg-status-pending-dot",
    },
    {
      id: "in_progress",
      label: "In Progress",
      count: counts.inProgress,
      colorClasses:
        activeStatusFilter === "in_progress"
          ? "border-blue-400 bg-blue-50/80 text-blue-900 dark:bg-blue-950/50 dark:text-blue-200 dark:border-blue-700 shadow-2xs font-semibold ring-1 ring-blue-400/50"
          : "border-blue-200/80 bg-blue-50/40 hover:bg-blue-50 text-blue-800 dark:border-blue-900/60 dark:bg-blue-950/25 dark:text-blue-300 dark:hover:bg-blue-950/40",
      dotClass: "bg-blue-500",
    },
    {
      id: "resolved",
      label: "Resolved",
      count: counts.resolved,
      colorClasses:
        activeStatusFilter === "resolved"
          ? "border-status-resolved-border bg-status-resolved-bg text-status-resolved-fg shadow-2xs font-semibold ring-1 ring-status-resolved-border"
          : "border-status-resolved-border/60 bg-status-resolved-bg/50 hover:bg-status-resolved-bg text-status-resolved-fg",
      dotClass: "bg-status-resolved-dot",
    },
  ];

  return (
    <div
      role="region"
      aria-label="Complaints Status Summary"
      className={cn(
        "grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3",
        className
      )}
    >
      {items.map((item) => {
        const isClickable = Boolean(onSelectStatus);

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectStatus?.(item.id)}
            disabled={!isClickable}
            className={cn(
              "flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs transition-colors duration-300 text-left",
              item.colorClasses,
              isClickable && "cursor-pointer active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            )}
            title={`Filter by ${item.label}`}
          >
            <div className="flex items-center gap-2">
              <span className={cn("w-2 h-2 rounded-full shrink-0", item.dotClass)} />
              <span className="text-text-muted font-medium">{item.label}</span>
            </div>
            <span className="font-bold text-sm text-text tabular-nums">
              {item.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
