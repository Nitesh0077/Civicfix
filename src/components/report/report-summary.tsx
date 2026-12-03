"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Tag, MapPin, Image as ImageIcon, AlertTriangle, Edit2, CheckCircle2 } from "lucide-react";
import { ReportIssueState, ComplaintSeverity } from "@/state/report-state";
import { REPORT_CATEGORIES } from "@/lib/constants/categories.constants";
import { PriorityBadge } from "@/components/shared/priority-badge";
import { cn } from "@/lib/utils";

interface ReportSummaryProps {
  state: ReportIssueState;
  severity: ComplaintSeverity;
  className?: string;
}

export function ReportSummary({ state, severity, className }: ReportSummaryProps) {
  const categoryObj = REPORT_CATEGORIES.find((c) => c.id === state.category);
  const categoryName = categoryObj?.name || state.category || "Not selected";
  const locationAddress =
    state.location?.address ||
    (typeof state.location?.latitude === "number" && typeof state.location?.longitude === "number"
      ? `${state.location.latitude.toFixed(4)}, ${state.location.longitude.toFixed(4)}`
      : "No location selected");
  const photoCount = state.photos?.length || 0;

  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card p-5 sm:p-6 shadow-none space-y-4",
        className
      )}
    >
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <div>
          <h3 className="text-sm sm:text-base font-semibold text-foreground tracking-tight">
            Review your report
          </h3>
          <p className="text-xs text-muted-foreground">
            Verify details before final submission
          </p>
        </div>
        <span className="font-mono text-xs font-medium px-2 py-0.5 rounded-md bg-muted text-foreground border border-border">
          Summary
        </span>
      </div>

      <div className="space-y-4 text-xs divide-y divide-border">
        {/* 1. Category */}
        <div className="flex items-start justify-between gap-3 pt-1">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-md bg-muted border border-border flex items-center justify-center text-foreground shrink-0 mt-0.5">
              <Tag className="w-3.5 h-3.5 text-primary" />
            </div>
            <div className="min-w-0">
              <span className="micro-label block">
                Category
              </span>
              <p className="text-sm font-semibold text-foreground truncate mt-0.5">
                {categoryName}
              </p>
              {state.suggestedDepartment && (
                <span className="text-xs font-mono text-muted-foreground block mt-0.5">
                  Suggested Dept: {state.suggestedDepartment}
                </span>
              )}
            </div>
          </div>
          <Link
            href="/report"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline transition-colors shrink-0 py-1"
            aria-label="Edit category"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>Edit</span>
          </Link>
        </div>

        {/* 2. Location */}
        <div className="flex items-start justify-between gap-3 pt-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-md bg-muted border border-border flex items-center justify-center text-foreground shrink-0 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-primary" />
            </div>
            <div className="min-w-0">
              <span className="micro-label block">
                Location
              </span>
              <p
                className="text-sm font-semibold text-foreground truncate max-w-[200px] sm:max-w-none mt-0.5"
                title={locationAddress}
              >
                {locationAddress}
              </p>
              {state.location?.landmark && (
                <p className="text-xs text-muted-foreground truncate mt-0.5">
                  Near: {state.location.landmark}
                </p>
              )}
            </div>
          </div>
          <Link
            href="/report/location"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline transition-colors shrink-0 py-1"
            aria-label="Edit location"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>Edit</span>
          </Link>
        </div>

        {/* 3. Photos */}
        <div className="flex items-start justify-between gap-3 pt-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-md bg-muted border border-border flex items-center justify-center text-foreground shrink-0 mt-0.5">
              <ImageIcon className="w-3.5 h-3.5 text-primary" />
            </div>
            <div className="min-w-0">
              <span className="micro-label block">
                Photos
              </span>
              <p className="text-sm font-semibold text-foreground mt-0.5">
                {photoCount > 0 ? `${photoCount} photo${photoCount > 1 ? "s" : ""} attached` : "None attached"}
              </p>
              {photoCount > 0 && (
                <div className="flex items-center gap-1.5 mt-2">
                  {state.photos.slice(0, 3).map((photo, i) => (
                    <div
                      key={photo.id || i}
                      className="w-8 h-8 rounded-md overflow-hidden bg-muted border border-border shrink-0"
                    >
                      <Image
                        src={photo.url}
                        alt={photo.name}
                        width={60}
                        height={60}
                        className="w-full h-full object-cover"
                        loading="lazy"
                        unoptimized
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          <Link
            href="/report/photo"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline transition-colors shrink-0 py-1"
            aria-label="Edit photos"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>Edit</span>
          </Link>
        </div>

        {/* 4. Urgency Level */}
        <div className="flex items-start justify-between gap-3 pt-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-md bg-muted border border-border flex items-center justify-center text-foreground shrink-0 mt-0.5">
              <AlertTriangle className="w-3.5 h-3.5 text-primary" />
            </div>
            <div className="min-w-0">
              <span className="micro-label block">
                Urgency Level
              </span>
              <div className="mt-1">
                <PriorityBadge priority={severity} />
              </div>
            </div>
          </div>
          <span className="text-xs font-mono text-muted-foreground py-1">Set below</span>
        </div>
      </div>
    </div>
  );
}

export default ReportSummary;
