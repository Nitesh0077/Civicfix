"use client";

import React from "react";
import { MockComplaint } from "@/types/complaint.types";
import { cn } from "@/lib/utils";
import { getCategoryColor } from "@/lib/constants/categories.constants";
import { CategoryIcon } from "@/components/shared/category-icon";

interface AdminMapMarkerProps {
  complaint?: MockComplaint;
  clusterCount?: number;
  isSelected?: boolean;
  mapX: number; // percentage 0-100
  mapY: number; // percentage 0-100
  onClick: (e: React.MouseEvent) => void;
  className?: string;
}

export function AdminMapMarker({
  complaint,
  clusterCount = 1,
  isSelected = false,
  mapX,
  mapY,
  onClick,
  className,
}: AdminMapMarkerProps) {
  // If this is a cluster of multiple items
  if (clusterCount > 1) {
    return (
      <div
        style={{ left: `${mapX}%`, top: `${mapY}%` }}
        className={cn(
          "absolute -translate-x-1/2 -translate-y-1/2 z-20 cursor-pointer group animate-marker-drop",
          className
        )}
        onClick={onClick}
      >
        <div className="relative flex items-center justify-center">
          <span className="motion-safe:animate-ping absolute inline-flex h-8 w-8 rounded-full bg-emerald-400 opacity-40 group-hover:opacity-75" />
          <div className="relative w-8 h-8 rounded-full bg-brand-600 text-white font-bold text-xs flex items-center justify-center border-2 border-white shadow-md group-hover:scale-110 transition-transform">
            {clusterCount}
          </div>
        </div>
        <div className="hidden group-hover:block absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2.5 py-1 rounded-lg bg-slate-900/90 text-white text-xs font-medium whitespace-nowrap shadow-md pointer-events-none">
          {clusterCount} complaints in this area
        </div>
      </div>
    );
  }

  if (!complaint) return null;

  const catColor = getCategoryColor(complaint.category);
  const isHighSeverity =
    complaint.severity === "high" ||
    complaint.priority === "high" ||
    (complaint.severity as string) === "urgent" ||
    (complaint.severity as string) === "critical";

  const statusPip = {
    pending: "bg-amber-500",
    in_progress: "bg-brand-500",
    resolved: "bg-emerald-500",
    rejected: "bg-rose-500",
  }[complaint.status] || "bg-amber-500";

  return (
    <div
      style={{ left: `${mapX}%`, top: `${mapY}%` }}
      className={cn(
        "absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group transition-[transform,colors] duration-300 animate-marker-drop",
        isSelected ? "z-30 scale-125" : "z-10 hover:scale-115 hover:z-25",
        className
      )}
      onClick={onClick}
      role="button"
      tabIndex={0}
      aria-label={`Complaint ${complaint.id}: ${complaint.title || complaint.issue}`}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick(e as unknown as React.MouseEvent);
        }
      }}
    >
      <div className="relative flex items-center justify-center">
        {/* High priority/severity pulsing ring */}
        {isHighSeverity && (
          <span className="absolute -inset-1 rounded-2xl border-2 border-red-500 animate-priority-ring pointer-events-none" />
        )}

        {/* Selected ring */}
        {isSelected && (
          <span className="absolute -inset-1.5 rounded-2xl border-2 border-brand-500 bg-brand-500/20 pointer-events-none" />
        )}

        {/* Marker Icon Button */}
        <div
          style={{ backgroundColor: catColor }}
          className={cn(
            "w-7 h-7 rounded-xl flex items-center justify-center text-white border-2 border-white/90 dark:border-slate-800 shadow-md transition-transform duration-300",
            isSelected && "ring-2 ring-brand-500"
          )}
        >
          <CategoryIcon category={complaint.category} className="w-3.5 h-3.5 stroke-[2.2]" />
        </div>

        {/* Status Dot Pip */}
        <span
          className={cn(
            "absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border border-white dark:border-slate-900 shadow-2xs",
            statusPip
          )}
        />
      </div>

      {/* Mini Tooltip on hover */}
      <div className="hidden group-hover:block absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2.5 py-1 rounded-lg bg-slate-900/90 text-white text-xs font-medium whitespace-nowrap shadow-md pointer-events-none z-30">
        <span className="font-mono font-bold">{complaint.id}</span>: {complaint.location}
      </div>
    </div>
  );
}

export default AdminMapMarker;
