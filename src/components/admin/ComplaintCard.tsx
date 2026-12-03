"use client";

import React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { MapPin, Calendar, ArrowRight } from "lucide-react";
import { MockComplaint } from "@/types/complaint.types";
import { StatusBadge } from "@/components/shared/status-badge";
import { PriorityBadge } from "@/components/shared/priority-badge";
import { cn } from "@/lib/utils";

interface ComplaintCardProps {
  complaint: MockComplaint;
  isSelected: boolean;
  onToggleSelect: (id: string) => void;
  className?: string;
}

function getStatusRailColor(status: string): string {
  const norm = (status || "").toLowerCase().replace(/[\s-]/g, "_");
  switch (norm) {
    case "resolved":
      return "bg-status-resolved-dot";
    case "in_progress":
    case "progress":
      return "bg-status-progress-dot";
    case "rejected":
      return "bg-status-rejected-dot";
    case "urgent":
    case "critical":
      return "bg-status-urgent-dot";
    case "pending":
    default:
      return "bg-status-pending-dot";
  }
}

export function ComplaintCard({
  complaint,
  isSelected,
  onToggleSelect,
  className,
}: ComplaintCardProps) {
  const filters = useSearchParams().toString();
  const detailHref = "/admin/complaints/" + complaint.id + (filters ? "?" + filters : "");
  const railColor = getStatusRailColor(complaint.status);

  return (
    <div
      className={cn(
        "glass-card group relative pl-5 pr-4 py-4 rounded-2xl border border-line hover:shadow-hover hover:-translate-y-0.5 transition-[transform,box-shadow,border-color] duration-200 space-y-3 overflow-hidden",
        isSelected && "bg-brand-50/20 dark:bg-brand-950/20 ring-2 ring-brand-600",
        className
      )}
    >
      {/* Left status color rail */}
      <div
        className={cn("absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl", railColor)}
        aria-hidden="true"
      />

      {/* Top Bar: Checkbox + ID + Badges */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={() => onToggleSelect(complaint.id)}
              aria-label={`Select complaint ${complaint.id}`}
              className="w-4 h-4 rounded-md border-line text-brand-600 focus:ring-brand-500 cursor-pointer accent-brand-600"
            />
          </label>
          <Link
            href={detailHref}
            className="font-mono text-xs font-bold text-text hover:text-brand-600 transition-colors"
          >
            {complaint.ticketId || (complaint.id.startsWith("CF-") ? complaint.id : `CF-${complaint.id.slice(0, 6).toUpperCase()}`)}
          </Link>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap justify-end">
          <PriorityBadge priority={complaint.priority || complaint.severity || "medium"} />
          <StatusBadge status={complaint.status} />
        </div>
      </div>

      {/* Issue Title */}
      <div>
        <h4 className="text-sm font-semibold text-text leading-snug line-clamp-1">
          {complaint.title || complaint.issue}
        </h4>
        <p className="text-xs text-text-muted mt-0.5 truncate">
          {complaint.category}
        </p>
      </div>

      {/* Meta: Location & Date */}
      <div className="pt-1 flex flex-wrap items-center justify-between text-xs text-text-muted gap-2 border-t border-line/60">
        <div className="flex items-center gap-1 min-w-0">
          <MapPin className="w-3.5 h-3.5 shrink-0 text-text-subtle" />
          <span className="truncate max-w-[160px] sm:max-w-[200px]" title={complaint.location}>
            {complaint.location}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <Calendar className="w-3.5 h-3.5 text-text-subtle" />
          <span>{complaint.date}</span>
        </div>
      </div>

      {/* Action Button */}
      <div className="pt-1">
        <Link
          href={detailHref}
          className="w-full h-8 px-3 text-xs font-semibold rounded-xl bg-surface-muted hover:bg-brand-600 text-text hover:text-white border border-line transition-colors duration-300 flex items-center justify-center gap-1.5 group-hover:bg-brand-600 group-hover:text-white"
        >
          <span>Review</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}

export default ComplaintCard;
