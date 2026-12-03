"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type ComplaintPriorityType =
  | "critical"
  | "urgent"
  | "high"
  | "medium"
  | "low"
  | string;

export interface PriorityBadgeProps {
  priority: ComplaintPriorityType;
  showSla?: boolean;
  showDot?: boolean;
  className?: string;
}

const PRIORITY_CONFIG: Record<
  string,
  { label: string; badgeClass: string; dotClass: string }
> = {
  critical: {
    label: "Critical",
    badgeClass: "bg-status-urgent-bg text-status-urgent-fg border-status-urgent-border",
    dotClass: "bg-status-urgent-dot",
  },
  urgent: {
    label: "Urgent",
    badgeClass: "bg-status-urgent-bg text-status-urgent-fg border-status-urgent-border",
    dotClass: "bg-status-urgent-dot",
  },
  high: {
    label: "High",
    badgeClass: "bg-status-rejected-bg text-status-rejected-fg border-status-rejected-border",
    dotClass: "bg-status-rejected-dot",
  },
  medium: {
    label: "Medium",
    badgeClass: "bg-status-pending-bg text-status-pending-fg border-status-pending-border",
    dotClass: "bg-status-pending-dot",
  },
  low: {
    label: "Low",
    badgeClass: "bg-status-progress-bg text-status-progress-fg border-status-progress-border",
    dotClass: "bg-status-progress-dot",
  },
};

export function PriorityBadge({
  priority,
  showSla = false,
  showDot = true,
  className,
}: PriorityBadgeProps) {
  const normalized = String(priority || "").toLowerCase();
  const config = PRIORITY_CONFIG[normalized] || {
    label: String(priority || "Medium"),
    badgeClass: "bg-surface-muted text-text-muted border-line",
    dotClass: "bg-text-subtle",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium border transition-colors select-none",
        config.badgeClass,
        className
      )}
    >
      {showDot && (
        <span
          className={cn(
            "inline-flex rounded-full h-1.5 w-1.5 shrink-0",
            config.dotClass
          )}
        />
      )}
      <span>{config.label}</span>
      {showSla && <span className="opacity-75 font-normal text-xs ml-0.5">Priority</span>}
    </span>
  );
}

export const ComplaintPriorityPill = PriorityBadge;
export default PriorityBadge;
