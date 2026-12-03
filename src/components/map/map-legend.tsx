import React from "react";
import { cn } from "@/lib/utils";

interface MapLegendProps {
  className?: string;
}

export function MapLegend({ className }: MapLegendProps) {
  return (
    <div
      aria-label="Map status legend"
      className={cn(
        "frosted-panel glass-overlay inline-flex items-center gap-3.5 px-3.5 py-2 rounded-xl border border-line text-xs font-medium text-text",
        className
      )}
    >
      <div className="flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
        <span className="text-xs text-text">Pending</span>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
        <span className="text-xs text-text">In Progress</span>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-brand-600 shrink-0" />
        <span className="text-xs text-text">Resolved</span>
      </div>
    </div>
  );
}
