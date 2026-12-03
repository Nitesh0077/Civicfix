"use client";

import React from "react";
import { MapPin, ArrowRight, RefreshCw, FileQuestion } from "lucide-react";
import { MapIssue } from "@/types/location";
import { CategoryIcon } from "@/components/shared/category-icon";
import { cn } from "@/lib/utils";

interface IssueListProps {
  issues: MapIssue[];
  selectedIssueId?: string;
  onSelectIssue: (issue: MapIssue) => void;
  onClearFilters?: () => void;
  className?: string;
}

export function IssueList({
  issues,
  selectedIssueId,
  onSelectIssue,
  onClearFilters,
  className,
}: IssueListProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-line bg-surface p-4 sm:p-5 shadow-2xs flex flex-col h-full",
        className
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-line shrink-0">
        <div>
          <h3 className="text-sm sm:text-base font-bold text-text tracking-tight">
            Reported Issues
          </h3>
          <p className="text-xs text-text-muted">
            Showing {issues.length} {issues.length === 1 ? "issue" : "issues"}
          </p>
        </div>
      </div>

      {/* Issues List Container */}
      <div className="flex-1 overflow-y-auto divide-y divide-border pr-1 mt-1 min-h-[220px] max-h-[560px]">
        {issues.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-muted-foreground mx-auto">
              <FileQuestion className="w-5 h-5" />
            </div>
            <div className="space-y-0.5">
              <p className="text-xs font-semibold text-text">
                No issues found
              </p>
              <p className="text-xs text-text-muted">
                Try changing your filters or search.
              </p>
            </div>
            {onClearFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs font-medium text-foreground hover:bg-surface-muted transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3 h-3 text-muted-foreground" />
                <span>Clear Filters</span>
              </button>
            )}
          </div>
        ) : (
          issues.map((item) => {
            const isSelected = item.id === selectedIssueId;

            return (
              <div
                key={item.id}
                onClick={() => onSelectIssue(item)}
                className={cn(
                  "p-3 rounded-xl transition-colors duration-300 cursor-pointer my-1 group",
                  isSelected
                    ? "bg-primary/10 border border-primary/25 shadow-2xs"
                    : "hover:bg-surface-muted border border-transparent"
                )}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectIssue(item);
                  }
                }}
                aria-label={`Select ${item.title}`}
              >
                {/* Category & Status */}
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-text truncate">
                    <CategoryIcon category={item.category} className="w-3.5 h-3.5 text-primary shrink-0" />
                    <span className="truncate">{item.category}</span>
                  </span>

                  <span
                    className={cn(
                      "px-2 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider border shrink-0",
                      item.status === "Pending" &&
                        "bg-status-pending-bg text-status-pending-fg border-status-pending-border",
                      item.status === "In Progress" &&
                        "bg-status-progress-bg text-status-progress-fg border-status-progress-border",
                      item.status === "Resolved" &&
                        "bg-status-resolved-bg text-status-resolved-fg border-status-resolved-border"
                    )}
                  >
                    {item.status}
                  </span>
                </div>

                {/* Title */}
                <p className="text-xs text-text font-medium line-clamp-1 mb-1">
                  {item.title}
                </p>

                {/* Location */}
                <div className="flex items-center justify-between text-xs text-text-muted">
                  <span className="flex items-center gap-1 truncate max-w-[190px]">
                    <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                    <span className="truncate">{item.location}</span>
                  </span>

                  <span className="text-xs font-mono text-text-subtle shrink-0 group-hover:text-brand-600 flex items-center gap-0.5">
                    <span>{item.id}</span>
                    <ArrowRight className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
