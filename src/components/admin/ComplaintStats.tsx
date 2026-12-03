"use client";

import React from "react";
import { FileText, AlertCircle, Clock, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ComplaintStatsProps {
  total: number;
  pending: number;
  inProgress: number;
  resolved: number;
  activeStatusFilter?: string;
  onSelectStatusFilter?: (status: string) => void;
  className?: string;
}

export function ComplaintStats({
  total,
  pending,
  inProgress,
  resolved,
  activeStatusFilter = "all",
  onSelectStatusFilter,
  className,
}: ComplaintStatsProps) {
  const cards = [
    {
      id: "all",
      label: "Total Complaints",
      value: total,
      icon: FileText,
      iconBg: "bg-muted text-foreground border-border",
      activeRing: "ring-2 ring-foreground/30 bg-muted/60",
    },
    {
      id: "pending",
      label: "Pending",
      value: pending,
      icon: AlertCircle,
      iconBg: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
      activeRing: "ring-2 ring-amber-500/40 bg-amber-500/10",
    },
    {
      id: "in_progress",
      label: "In Progress",
      value: inProgress,
      icon: Clock,
      iconBg: "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/20",
      activeRing: "ring-2 ring-sky-500/40 bg-sky-500/10",
    },
    {
      id: "resolved",
      label: "Resolved",
      value: resolved,
      icon: CheckCircle2,
      iconBg: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
      activeRing: "ring-2 ring-emerald-500/40 bg-emerald-500/10",
    },
  ];

  return (
    <div
      className={cn(
        "grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4",
        className
      )}
    >
      {cards.map((item) => {
        const Icon = item.icon;
        const isSelected = activeStatusFilter === item.id;

        return (
          <div
            key={item.id}
            onClick={() => onSelectStatusFilter && onSelectStatusFilter(item.id)}
            role={onSelectStatusFilter ? "button" : undefined}
            tabIndex={onSelectStatusFilter ? 0 : undefined}
            onKeyDown={(e) => {
              if ((e.key === "Enter" || e.key === " ") && onSelectStatusFilter) {
                e.preventDefault();
                onSelectStatusFilter(item.id);
              }
            }}
            className={cn(
              "p-4 rounded-2xl border border-line bg-surface shadow-2xs transition-colors duration-300 flex items-center justify-between gap-3",
              onSelectStatusFilter && "cursor-pointer hover:border-foreground/25",
              isSelected && item.activeRing
            )}
          >
            <div className="space-y-0.5">
              <span className="text-xs font-semibold text-text-muted">
                {item.label}
              </span>
              <p className="text-2xl sm:text-3xl font-semibold tracking-tight text-text leading-none">
                {item.value.toLocaleString()}
              </p>
            </div>

            <div
              className={cn(
                "w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border",
                item.iconBg
              )}
              aria-hidden="true"
            >
              <Icon className="w-4.5 h-4.5 stroke-[1.9]" />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default ComplaintStats;
