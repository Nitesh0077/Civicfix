import React from "react";
import { MockComplaint } from "@/types/complaint.types";
import { Tag, MapPin, Calendar, Clock, AlertTriangle } from "lucide-react";
import { formatDate } from "@/lib/date";
import { cn } from "@/lib/utils";

interface ComplaintSummaryCardProps {
  complaint: MockComplaint;
  className?: string;
}

export function ComplaintSummaryCard({
  complaint,
  className,
}: ComplaintSummaryCardProps) {
  const reportedFormatted = complaint.date;
  const updatedFormatted = complaint.updatedAt
    ? formatDate(complaint.updatedAt)
    : reportedFormatted;

  return (
    <div
      className={cn(
        "rounded-2xl border border-line bg-surface p-5 sm:p-6 shadow-2xs space-y-5",
        className
      )}
    >
      {/* 1. Compact Key Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4 pb-5 border-b border-line">
        {/* Issue / Category */}
        <div className="space-y-1">
          <span className="text-xs font-medium text-text-muted flex items-center gap-1.5">
            <Tag className="w-3 h-3 text-brand-600" />
            <span>Issue</span>
          </span>
          <p className="text-sm font-semibold text-text truncate">
            {complaint.category || complaint.issue}
          </p>
        </div>

        {/* Location */}
        <div className="space-y-1 col-span-2 sm:col-span-2 lg:col-span-1">
          <span className="text-xs font-medium text-text-muted flex items-center gap-1.5">
            <MapPin className="w-3 h-3 text-brand-600" />
            <span>Location</span>
          </span>
          <p
            className="text-sm font-semibold text-text truncate"
            title={complaint.fullAddress || complaint.location}
          >
            {complaint.location}
          </p>
        </div>

        {/* Reported Date */}
        <div className="space-y-1">
          <span className="text-xs font-medium text-text-muted flex items-center gap-1.5">
            <Calendar className="w-3 h-3 text-text-subtle" />
            <span>Reported</span>
          </span>
          <p className="text-sm font-semibold text-text">
            {reportedFormatted}
          </p>
        </div>

        {/* Last Updated */}
        <div className="space-y-1">
          <span className="text-xs font-medium text-text-muted flex items-center gap-1.5">
            <Clock className="w-3 h-3 text-text-subtle" />
            <span>Last Updated</span>
          </span>
          <p className="text-sm font-semibold text-text">
            {updatedFormatted}
          </p>
        </div>

        {/* Severity */}
        <div className="space-y-1">
          <span className="text-xs font-medium text-text-muted flex items-center gap-1.5">
            <AlertTriangle className="w-3 h-3 text-text-subtle" />
            <span>Severity</span>
          </span>
          <p className="text-sm font-semibold text-text capitalize">
            {complaint.severity}
          </p>
        </div>
      </div>

      {/* 2. Description Section */}
      <div className="space-y-2">
        <h2 className="text-xs font-semibold text-text-muted uppercase tracking-wider">
          Description
        </h2>
        <p className="text-sm text-text leading-relaxed font-normal bg-surface-muted/70 p-3.5 sm:p-4 rounded-xl border border-line">
          {complaint.description}
        </p>
      </div>
    </div>
  );
}
