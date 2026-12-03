"use client";

import React from "react";
import { Flame } from "lucide-react";
import { cn } from "@/lib/utils";

interface MapLegendProps {
  className?: string;
}

export function MapLegend({ className }: MapLegendProps) {
  return (
    <div
      role="region"
      aria-label="Map status legend"
      className={cn(
        "frosted-panel glass-overlay border border-line rounded-xl px-3.5 py-2 text-xs font-medium text-text flex flex-wrap items-center gap-3.5",
        className
      )}
    >
      <span className="text-text-muted font-semibold text-xs">
        Legend:
      </span>

      <div className="flex items-center gap-1.5">
        <span className="w-2.5 h-2.5 rounded-full bg-amber-500 ring-2 ring-amber-500/20" />
        <span>Pending</span>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="w-2.5 h-2.5 rounded-full bg-blue-500 ring-2 ring-blue-500/20" />
        <span>In Progress</span>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="w-2.5 h-2.5 rounded-full bg-brand-600 ring-2 ring-emerald-500/20" />
        <span>Resolved</span>
      </div>

      <div className="flex items-center gap-1 text-rose-600 dark:text-rose-400 font-semibold pl-1 border-l border-line">
        <span className="w-2.5 h-2.5 rounded-full bg-rose-500 ring-4 ring-rose-500/20 animate-pulse" />
        <span>High Priority</span>
      </div>
    </div>
  );
}

export default MapLegend;
