"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ListFilter, MapPin, Building2, ChevronDown, ChevronUp, ExternalLink } from "lucide-react";
import { MockComplaint } from "@/types/complaint.types";
import { getComplaintDepartment } from "@/lib/complaints-utils";
import { cn } from "@/lib/utils";

interface AccessibleIssueListProps {
  complaints: MockComplaint[];
  selectedId?: string;
  onSelectComplaint: (complaint: MockComplaint) => void;
  className?: string;
}

export function AccessibleIssueList({
  complaints,
  selectedId,
  onSelectComplaint,
  className,
}: AccessibleIssueListProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div
      className={cn(
        "rounded-2xl border border-line bg-surface shadow-2xs overflow-hidden",
        className
      )}
    >
      {/* Header / Toggle button */}
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        aria-expanded={isExpanded}
        aria-controls="accessible-issues-container"
        className="w-full p-4 flex items-center justify-between text-left hover:bg-surface-muted/70 transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2">
          <ListFilter className="w-4 h-4 text-brand-600" />
          <div>
            <h3 className="text-sm font-bold text-text">
              Accessible Issue Directory ({complaints.length})
            </h3>
            <p className="text-xs text-text-muted">
              Tab-navigable list for screen readers and keyboard users
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-text-muted">
          <span>{isExpanded ? "Hide Directory" : "Show Directory"}</span>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </div>
      </button>

      {/* Expandable Content Table / List */}
      {isExpanded && (
        <div
          id="accessible-issues-container"
          className="border-t border-line p-4 divide-y divide-line max-h-96 overflow-y-auto"
        >
          {complaints.length === 0 ? (
            <p className="text-xs text-text-muted py-4 text-center">
              No issues match current filters.
            </p>
          ) : (
            complaints.map((item) => {
              const dept = item.department || getComplaintDepartment(item.category);
              const isSelected = selectedId === item.id;

              return (
                <div
                  key={item.id}
                  className={cn(
                    "py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs",
                    isSelected && "bg-primary/10 -mx-4 px-4 rounded-lg"
                  )}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-text">
                        {item.id}
                      </span>
                      <span className="text-text-muted">•</span>
                      <span className="font-semibold text-text truncate">
                        {item.title || item.issue}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted">
                      <span>{item.category}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-text-subtle" />
                        {item.location}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Building2 className="w-3 h-3 text-text-subtle" />
                        {dept}
                      </span>
                      <span>•</span>
                      <span className="capitalize font-medium text-text">
                        {item.severity} severity
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => onSelectComplaint(item)}
                      className="h-7 px-2.5 text-xs font-semibold rounded-lg border border-line bg-surface text-text hover:bg-surface-muted transition-colors cursor-pointer"
                    >
                      Focus Map
                    </button>

                    <Link
                      href={`/admin/complaints/${item.id}`}
                      className="h-7 px-2.5 text-xs font-semibold rounded-lg bg-brand-600 text-white hover:bg-brand-700 transition-colors inline-flex items-center gap-1 shadow-2xs"
                    >
                      <span>Review</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

export default AccessibleIssueList;
