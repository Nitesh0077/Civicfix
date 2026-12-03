"use client";

import React from "react";
import { MockComplaint } from "@/types/complaint.types";
import { cn } from "@/lib/utils";
import { AlertCircle, Tag, MapPin, Calendar, Hash, Building2, Flame } from "lucide-react";
import { getComplaintDepartment } from "@/lib/complaints-utils";

interface ComplaintOverviewProps {
  complaint: MockComplaint;
  department?: string;
  priority?: string;
  className?: string;
}

export function ComplaintOverview({
  complaint,
  department,
  priority,
  className,
}: ComplaintOverviewProps) {
  const currentDept = department || complaint.department || "Unassigned";
  const currentPriority = priority || complaint.priority || complaint.severity;
  const suggestedDept = getComplaintDepartment(complaint.category);

  const severityStyles = {
    high: "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20 font-semibold",
    medium: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20 font-medium",
    low: "bg-muted text-muted-foreground border-border font-medium",
  }[complaint.severity] || "bg-muted text-muted-foreground border-border font-medium";

  const priorityStyles = {
    high: "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20 font-semibold",
    medium: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20 font-medium",
    low: "bg-muted text-muted-foreground border-border font-medium",
  }[currentPriority.toLowerCase()] || "bg-muted text-muted-foreground border-border font-medium";

  return (
    <div
      className={cn(
        "p-5 rounded-xl border border-border bg-card shadow-none space-y-4",
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-border pb-3">
        <h2 className="text-sm font-semibold text-foreground tracking-tight">
          Complaint Overview
        </h2>
        <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-muted text-foreground border border-border">
          {complaint.id}
        </span>
      </div>

      {/* Grid of Details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
        {/* Issue */}
        <div className="sm:col-span-2 space-y-1">
          <span className="micro-label flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-muted-foreground" />
            Issue Title
          </span>
          <p className="text-sm font-semibold text-foreground">
            {complaint.title || complaint.issue}
          </p>
        </div>

        {/* AI Category */}
        <div className="space-y-1">
          <span className="micro-label flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-primary" />
            Category
          </span>
          <p className="font-semibold text-foreground">
            {complaint.category}
          </p>
        </div>

        {/* Location */}
        <div className="sm:col-span-2 space-y-1">
          <span className="micro-label flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
            Location
          </span>
          <p className="font-medium text-foreground truncate" title={complaint.fullAddress || complaint.location}>
            {complaint.fullAddress || complaint.location}
          </p>
        </div>

        {/* Reported Date */}
        <div className="space-y-1">
          <span className="micro-label flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
            Reported
          </span>
          <p className="font-mono font-medium text-foreground">
            {complaint.date || complaint.reportedDate}
          </p>
        </div>

        {/* Severity (Citizen) */}
        <div className="space-y-1">
          <span className="micro-label flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-muted-foreground" />
            Reported Severity
          </span>
          <div>
            <span
              className={cn(
                "inline-flex items-center px-2 py-0.5 rounded-md font-mono text-xs border",
                severityStyles
              )}
            >
              {complaint.severity.charAt(0).toUpperCase() + complaint.severity.slice(1)}
            </span>
          </div>
        </div>

        {/* Priority (Administrative) */}
        <div className="space-y-1">
          <span className="micro-label flex items-center gap-1.5">
            <Hash className="w-3.5 h-3.5 text-muted-foreground" />
            Admin Priority
          </span>
          <div>
            <span
              className={cn(
                "inline-flex items-center px-2 py-0.5 rounded-md font-mono text-xs border",
                priorityStyles
              )}
            >
              {currentPriority.charAt(0).toUpperCase() + currentPriority.slice(1)}
            </span>
          </div>
        </div>

        {/* Suggested Dept (AI) */}
        <div className="space-y-1">
          <span className="micro-label flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-primary" />
            Suggested Dept
          </span>
          <p className="font-medium text-foreground">
            {suggestedDept} Dept
          </p>
        </div>

        {/* Department Assigned */}
        <div className="space-y-1">
          <span className="micro-label flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
            Assigned Dept
          </span>
          <p className="font-semibold text-foreground">
            {currentDept === "Unassigned" ? (
              <span className="text-amber-600 dark:text-amber-400 font-normal">Pending Assignment</span>
            ) : (
              `${currentDept} Dept`
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

export default ComplaintOverview;
