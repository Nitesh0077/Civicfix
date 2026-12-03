"use client";

import React from "react";
import { MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

interface MapIssueCountProps {
  count: number;
  totalCount?: number;
  className?: string;
}

export function MapIssueCount({
  count,
  totalCount,
  className,
}: MapIssueCountProps) {
  const isFiltered = totalCount !== undefined && count < totalCount;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "bg-[#133E30]/82 backdrop-blur-md text-white border border-white/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_16px_rgba(0,0,0,0.2)] rounded-xl px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-2",
        className
      )}
    >
      <span className="w-2 h-2 rounded-full bg-emerald-400" />
      <span>
        {count} {count === 1 ? "reported issue" : "reported issues"}
      </span>
      {isFiltered && (
        <span className="text-slate-400 text-xs font-normal">
          (filtered from {totalCount})
        </span>
      )}
    </div>
  );
}

export default MapIssueCount;
