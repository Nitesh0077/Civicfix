"use client";

import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { DepartmentStatus } from "@/types/department.types";
import { cn } from "@/lib/utils";

interface DepartmentStatusBadgeProps {
  status: DepartmentStatus;
  className?: string;
}

export function DepartmentStatusBadge({
  status,
  className,
}: DepartmentStatusBadgeProps) {
  const isActive = status === "active";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border shadow-2xs leading-tight",
        isActive
          ? "bg-brand-50 text-brand-600 border-brand-200 dark:bg-brand-950/60 dark:text-brand-300 dark:border-brand-800"
          : "bg-surface-muted text-text-muted border-line",
        className
      )}
    >
      {isActive ? (
        <CheckCircle2 className="w-3 h-3 text-brand-600" />
      ) : (
        <XCircle className="w-3 h-3 text-slate-400" />
      )}
      <span>{isActive ? "Active" : "Inactive"}</span>
    </span>
  );
}

export default DepartmentStatusBadge;
