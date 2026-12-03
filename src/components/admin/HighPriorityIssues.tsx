"use client";

import React from "react";
import Link from "next/link";
import { Flame, MapPin, Building2, ExternalLink } from "lucide-react";
import { MockComplaint } from "@/types/complaint.types";
import { getComplaintDepartment } from "@/lib/complaints-utils";
import { cn } from "@/lib/utils";

interface HighPriorityIssuesProps {
  complaints: MockComplaint[];
  selectedId?: string;
  onSelectComplaint: (complaint: MockComplaint) => void;
  className?: string;
}

export function HighPriorityIssues({
  complaints,
  selectedId,
  onSelectComplaint,
  className,
}: HighPriorityIssuesProps) {
  // Filter for high priority/severity complaints, top 5
  const highPriorityList = complaints
    .filter(
      (c) =>
        c.severity === "high" ||
        (c.priority && c.priority.toLowerCase() === "high")
    )
    .slice(0, 5);

  return (
    <div
      className={cn(
        "p-4 rounded-2xl border border-line bg-surface shadow-2xs space-y-3.5",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-line pb-2.5">
        <div className="flex items-center gap-2 text-rose-600">
          <Flame className="w-4 h-4 fill-current stroke-none" />
          <h3 className="text-xs font-bold  text-text">
            High Priority Issues ({highPriorityList.length})
          </h3>
        </div>
        <span className="text-xs font-semibold text-rose-700 dark:text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded-full border border-rose-500/20">
          Immediate Action
        </span>
      </div>

      {/* List */}
      {highPriorityList.length === 0 ? (
        <div className="py-6 text-center text-xs text-text-muted space-y-1">
          <p className="font-semibold text-text">No high priority issues</p>
          <p className="text-xs">No urgent complaints match the current filters.</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {highPriorityList.map((item) => {
            const dept = item.department || getComplaintDepartment(item.category);
            const isSelected = selectedId === item.id;

            return (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectComplaint(item)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectComplaint(item);
                  }
                }}
                className={cn(
                  "p-3 rounded-xl border border-line bg-surface hover:bg-surface-muted/80 transition-colors duration-300 cursor-pointer space-y-2 group shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                  isSelected
                    ? "border-primary ring-2 ring-primary/20 bg-primary/5"
                    : "border-l-3 border-l-rose-500"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-xs font-bold text-text group-hover:text-brand-600 transition-colors">
                      {item.id}
                    </span>
                    <h4 className="text-xs font-semibold text-text line-clamp-1 mt-0.5">
                      {item.title || item.issue}
                    </h4>
                  </div>

                  <Link
                    href={`/admin/complaints/${item.id}`}
                    onClick={(e) => e.stopPropagation()}
                    className="shrink-0 h-6 px-2 text-xs font-semibold rounded-md border border-line bg-surface text-text hover:bg-brand-600 hover:text-white hover:border-brand-600 transition-colors inline-flex items-center gap-1 shadow-2xs"
                  >
                    <span>Review</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </Link>
                </div>

                <div className="flex flex-wrap items-center justify-between text-xs text-text-muted pt-1 border-t border-line/80 gap-1">
                  <div className="flex items-center gap-1 max-w-[150px] truncate" title={item.location}>
                    <MapPin className="w-3 h-3 text-text-subtle shrink-0" />
                    <span className="truncate">{item.location}</span>
                  </div>

                  <div className="flex items-center gap-1 font-medium text-text-muted">
                    <Building2 className="w-3 h-3 text-text-subtle shrink-0" />
                    <span>{dept}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default HighPriorityIssues;
