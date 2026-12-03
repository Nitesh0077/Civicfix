"use client";

import React from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface DepartmentHeaderProps {
  onAddDepartment: () => void;
  className?: string;
}

export function DepartmentHeader({
  onAddDepartment,
  className,
}: DepartmentHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1",
        className
      )}
    >
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-text">
          Departments
        </h1>
        <p className="text-sm text-text-muted mt-1">
          Manage civic departments and their assigned workload.
        </p>
      </div>

      <div className="self-start sm:self-auto">
        <button
          type="button"
          onClick={onAddDepartment}
          aria-label="Add new department"
          className="h-9 px-4 text-xs font-semibold rounded-xl bg-brand-600 text-white hover:bg-brand-700 active:scale-[0.98] transition-[transform,background-color] duration-300 inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
        >
          <Plus className="w-4 h-4" />
          <span>Add Department</span>
        </button>
      </div>
    </div>
  );
}

export default DepartmentHeader;
