"use client";

import React from "react";
import { FileText, CheckCircle2, Percent, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface AnalyticsKpiCardsProps {
  stats?: {
    totalComplaints?: number;
    resolvedComplaints?: number;
    resolutionRate?: number;
    avgResolutionDays?: number;
  };
  totalComplaints?: number;
  resolved?: number;
  resolutionRate?: number;
  avgDays?: number;
  className?: string;
}

export function AnalyticsKpiCards({
  stats,
  totalComplaints: propTotal,
  resolved: propResolved,
  resolutionRate: propRate,
  avgDays: propAvg,
  className,
}: AnalyticsKpiCardsProps) {
  const total = stats?.totalComplaints ?? propTotal ?? 0;
  const resolved = stats?.resolvedComplaints ?? propResolved ?? 0;
  const rate = stats?.resolutionRate ?? propRate ?? 0;
  const days = stats?.avgResolutionDays ?? propAvg ?? 0;

  const cards = [
    {
      id: "total",
      label: "Total Complaints",
      value: total.toLocaleString(),
      subtext: "Logged across all categories",
      icon: FileText,
      iconBg: "bg-gradient-to-br from-slate-500 to-slate-700 text-white shadow-xs",
    },
    {
      id: "resolved",
      label: "Resolved Complaints",
      value: resolved.toLocaleString(),
      subtext: "Successfully verified & closed",
      icon: CheckCircle2,
      iconBg: "bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-xs",
    },
    {
      id: "rate",
      label: "Resolution Rate",
      value: `${rate.toFixed(1)}%`,
      subtext: "Remediation completion index",
      icon: Percent,
      iconBg: "bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-xs",
    },
    {
      id: "time",
      label: "Avg. Resolution Time",
      value: `${days.toFixed(1)} days`,
      subtext: "Mean turnaround duration",
      icon: Clock,
      iconBg: "bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-xs",
    },
  ];

  return (
    <div
      className={cn(
        "grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4",
        className
      )}
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.id}
            className="glass-card p-4 sm:p-5 rounded-2xl border border-line hover:shadow-hover hover:-translate-y-0.5 transition-[transform,box-shadow,border-color] duration-250 flex items-center justify-between gap-3"
          >
            <div className="space-y-1 min-w-0">
              <span className="text-xs font-semibold text-text-muted block truncate">
                {card.label}
              </span>
              <p className="text-2xl sm:text-3xl font-semibold tracking-tight text-text leading-none tabular-nums font-sans">
                {card.value}
              </p>
              <span className="text-xs text-text-subtle block truncate pt-0.5">
                {card.subtext}
              </span>
            </div>

            <div
              className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                card.iconBg
              )}
              aria-hidden="true"
            >
              <Icon className="w-5 h-5 stroke-[1.9]" />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default AnalyticsKpiCards;
