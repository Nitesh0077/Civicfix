"use client";

import React from "react";
import { ChevronDown, CheckCircle, Clock, AlertCircle, ArrowRight, UserCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export const ADMIN_STATUS_OPTIONS = [
  { value: "pending", label: "Pending", description: "Awaiting administrative review", color: "text-amber-600" },
  { value: "reviewed", label: "Reviewed", description: "Report verified by administrative staff", color: "text-purple-600" },
  { value: "assigned", label: "Assigned", description: "Dispatched to responsible department", color: "text-indigo-600" },
  { value: "in_progress", label: "In Progress", description: "Field crews actively remediating issue", color: "text-blue-600" },
  { value: "resolved", label: "Resolved", description: "Issue remediation finished & confirmed", color: "text-brand-600" },
];

interface StatusSelectProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function StatusSelect({ value, onChange, className }: StatusSelectProps) {
  const normalized = value.toLowerCase().replace(/[\s-]/g, "_");

  return (
    <div className={cn("space-y-1.5", className)}>
      <label
        htmlFor="admin-status-select"
        className="text-xs font-semibold text-foreground flex items-center justify-between"
      >
        <span>Complaint Status</span>
        <span className="text-xs font-mono text-muted-foreground">Operational State</span>
      </label>

      <div className="relative">
        <select
          id="admin-status-select"
          value={normalized}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-9 pl-3 pr-8 text-xs font-medium rounded-lg border border-border bg-card text-foreground appearance-none focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-colors cursor-pointer shadow-none"
        >
          {ADMIN_STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-card text-foreground">
              {opt.label} — {opt.description}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
      </div>
    </div>
  );
}

export default StatusSelect;
