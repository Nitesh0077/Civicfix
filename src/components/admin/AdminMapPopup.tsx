"use client";

import React from "react";
import Link from "next/link";
import { X, MapPin, Building2, ExternalLink } from "lucide-react";
import { MockComplaint } from "@/types/complaint.types";
import { getComplaintDepartment } from "@/lib/complaints-utils";
import { cn } from "@/lib/utils";

interface AdminMapPopupProps {
  complaint: MockComplaint;
  onClose: () => void;
  className?: string;
}

export function AdminMapPopup({
  complaint,
  onClose,
  className,
}: AdminMapPopupProps) {
  const department =
    complaint.department || getComplaintDepartment(complaint.category);

  // Status styling
  const statusStyles = {
    pending: "bg-status-pending-bg text-status-pending-fg border-status-pending-border",
    in_progress: "bg-status-progress-bg text-status-progress-fg border-status-progress-border",
    resolved: "bg-status-resolved-bg text-status-resolved-fg border-status-resolved-border",
    rejected: "bg-status-rejected-bg text-status-rejected-fg border-status-rejected-border",
  }[complaint.status] || "bg-surface-muted text-text-muted border-line";

  const statusLabel = {
    pending: "Pending",
    in_progress: "In Progress",
    resolved: "Resolved",
    rejected: "Rejected",
  }[complaint.status] || complaint.status;

  // Severity styling
  const severityStyles = {
    high: "bg-status-urgent-bg text-status-urgent-fg border-status-urgent-border font-semibold",
    medium: "bg-status-pending-bg text-status-pending-fg border-status-pending-border",
    low: "bg-surface-muted text-text-muted border-line",
  }[complaint.severity] || "bg-surface-muted text-text-muted border-line";

  return (
    <div
      role="dialog"
      aria-label={`Complaint details for ${complaint.id}`}
      className={cn(
        "frosted-panel glass-overlay w-72 max-w-[calc(100vw-2rem)] sm:w-80 p-4 rounded-2xl border border-line text-left space-y-3 z-40 animate-in fade-in zoom-in-95 duration-300",
        className
      )}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header: ID + Badges + Close */}
      <div className="flex items-start justify-between gap-2 border-b border-line pb-2.5">
        <div>
          <span className="font-mono text-xs font-bold text-text">
            {complaint.id}
          </span>
          <p className="text-xs text-text-muted mt-0.5">{complaint.category}</p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close complaint popup"
            className="p-1 rounded-md text-text-subtle hover:text-text hover:bg-surface-muted transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Title / Issue */}
      <div>
        <h4 className="text-sm font-bold text-text leading-snug line-clamp-2">
          {complaint.title || complaint.issue}
        </h4>
      </div>

      {/* Meta: Location & Department */}
      <div className="space-y-1.5 text-xs text-text-muted">
        <div className="flex items-start gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-text-subtle shrink-0 mt-0.5" />
          <span className="truncate">{complaint.fullAddress || complaint.location}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <Building2 className="w-3.5 h-3.5 text-text-subtle shrink-0" />
          <span className="font-medium text-text">{department} Department</span>
        </div>
      </div>

      {/* Status & Severity Chips */}
      <div className="flex items-center gap-2 pt-1 border-t border-line">
        <span
          className={cn(
            "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border",
            statusStyles
          )}
        >
          {statusLabel}
        </span>

        <span
          className={cn(
            "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border",
            severityStyles
          )}
        >
          {complaint.severity.charAt(0).toUpperCase() + complaint.severity.slice(1)} Severity
        </span>
      </div>

      {/* Action Button */}
      <div className="pt-1">
        <Link
          href={`/admin/complaints/${complaint.id}`}
          className="w-full h-8 px-3 text-xs font-semibold rounded-xl bg-brand-600 hover:bg-brand-700 active:scale-98 text-white transition-colors duration-300 flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
        >
          <span>Review Complaint</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}

export default AdminMapPopup;
