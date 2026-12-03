"use client";

import * as React from "react";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ComplaintStatusType =
  | "pending"
  | "in_progress"
  | "progress"
  | "resolved"
  | "rejected"
  | "urgent"
  | "critical"
  | "all"
  | string;

export interface StatusBadgeProps {
  status: ComplaintStatusType;
  className?: string;
  showDot?: boolean;
}

export function StatusBadge({
  status,
  className,
  showDot = true,
}: StatusBadgeProps) {
  const normalized = String(status || "").toLowerCase().replace(/[\s-]/g, "_");

  switch (normalized) {
    case "pending":
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium border select-none transition-colors",
            "bg-status-pending-bg text-status-pending-fg border-status-pending-border",
            className
          )}
        >
          {showDot && <span className="w-1.5 h-1.5 rounded-full bg-status-pending-dot shrink-0" />}
          <span>Pending</span>
        </span>
      );

    case "in_progress":
    case "progress":
    case "assigned":
    case "reviewed":
    case "under_review":
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium border select-none transition-colors",
            "bg-status-progress-bg text-status-progress-fg border-status-progress-border",
            className
          )}
        >
          {showDot && <span className="w-1.5 h-1.5 rounded-full bg-status-progress-dot shrink-0" />}
          <span>{{ assigned: "Assigned", reviewed: "Reviewed", under_review: "Under review", in_progress: "In progress", progress: "In progress" }[normalized]}</span>
        </span>
      );

    case "resolved":
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium border select-none transition-colors",
            "bg-status-resolved-bg text-status-resolved-fg border-status-resolved-border",
            className
          )}
        >
          {showDot && <Check className="w-3 h-3 text-status-resolved-dot shrink-0 stroke-[2.5]" />}
          <span>Resolved</span>
        </span>
      );

    case "rejected":
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium border select-none transition-colors",
            "bg-status-rejected-bg text-status-rejected-fg border-status-rejected-border",
            className
          )}
        >
          {showDot && <X className="w-3 h-3 text-status-rejected-dot shrink-0 stroke-[2.5]" />}
          <span>Rejected</span>
        </span>
      );

    case "urgent":
    case "critical":
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium border select-none transition-colors",
            "bg-status-urgent-bg text-status-urgent-fg border-status-urgent-border",
            className
          )}
        >
          {showDot && <span className="w-1.5 h-1.5 rounded-full bg-status-urgent-dot shrink-0" />}
          <span>Critical</span>
        </span>
      );

    default:
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium border bg-muted text-muted-foreground border-border",
            className
          )}
        >
          <span>{status || "Pending"}</span>
        </span>
      );
  }
}

export const ComplaintStatusPill = StatusBadge;
export default StatusBadge;
