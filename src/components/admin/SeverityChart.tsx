"use client";

import React from "react";
import { AlertTriangle } from "lucide-react";
import { AnalyticsSeverityStat } from "@/types/analytics.types";
import { cn } from "@/lib/utils";

interface SeverityChartProps {
  severities: AnalyticsSeverityStat[];
  className?: string;
}

export function SeverityChart({ severities, className }: SeverityChartProps) {
  return (
    <div
      className={cn(
        "p-5 rounded-2xl border border-line bg-surface shadow-rest space-y-4",
        className
      )}
    >
      <div className="space-y-0.5 border-b border-line pb-3">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-brand-600" />
          <h2 className="text-sm font-bold text-text tracking-tight">
            Severity Distribution
          </h2>
        </div>
        <p className="text-xs text-text-muted">
          Urgency triage breakdown of citizen complaints
        </p>
      </div>

      {/* 3 Compact Metric Cards */}
      <div className="grid grid-cols-3 gap-3">
        {severities.map((item) => {
          const isHigh = item.level === "High";
          const isMedium = item.level === "Medium";

          const bgClass = isHigh
            ? "bg-status-urgent-bg border-status-urgent-border"
            : isMedium
            ? "bg-status-pending-bg border-status-pending-border"
            : "bg-surface-muted border-line";

          const textClass = isHigh
            ? "text-status-urgent-fg"
            : isMedium
            ? "text-status-pending-fg"
            : "text-text-muted";

          return (
            <div
              key={item.level}
              className={cn(
                "p-3 rounded-xl border text-center space-y-1 transition-colors duration-300",
                bgClass
              )}
            >
              <span className={cn("text-xs font-bold block", textClass)}>
                {item.level} Severity
              </span>
              <p className="text-2xl sm:text-3xl font-semibold tracking-tight text-text tabular-nums">
                {item.percentage.toFixed(0)}%
              </p>
              <span className="text-xs text-text-muted block tabular-nums">
                {item.count.toLocaleString()} issues
              </span>
            </div>
          );
        })}
      </div>

      {/* Segmented Bar Track */}
      <div className="h-3 w-full rounded-full bg-surface-muted border border-line/60 overflow-hidden flex">
        {severities.map((item) => (
          <div
            key={item.level}
            style={{ width: `${item.percentage}%`, backgroundColor: item.color }}
            className="h-full transition-[width] duration-300 first:rounded-l-full last:rounded-r-full"
            title={`${item.level}: ${item.percentage.toFixed(1)}%`}
          />
        ))}
      </div>
    </div>
  );
}

export default SeverityChart;
