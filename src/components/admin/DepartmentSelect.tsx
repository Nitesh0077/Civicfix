"use client";

import React from "react";
import { ChevronDown, Building2 } from "lucide-react";
import { cn } from "@/lib/utils";

export const DEPARTMENT_OPTIONS = [
  { value: "Roads", label: "Roads Department" },
  { value: "Sanitation", label: "Sanitation Department" },
  { value: "Electrical", label: "Electrical & Lighting Department" },
  { value: "Water", label: "Water Supply Department" },
  { value: "Drainage", label: "Drainage & Sewerage Department" },
  { value: "Parks", label: "Parks & Greenery Department" },
  { value: "Infrastructure", label: "Public Infrastructure Department" },
  { value: "Other", label: "Other / General Services" },
];

interface DepartmentSelectProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function DepartmentSelect({
  value,
  onChange,
  className,
}: DepartmentSelectProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label
        htmlFor="admin-department-select"
        className="text-xs font-semibold text-foreground flex items-center justify-between"
      >
        <span>Assign Department</span>
        <span className="text-xs font-mono text-muted-foreground">Responsible Unit</span>
      </label>

      <div className="relative">
        <select
          id="admin-department-select"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-9 pl-3 pr-8 text-xs font-medium rounded-lg border border-border bg-card text-foreground appearance-none focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-colors cursor-pointer shadow-none"
        >
          <option value="" disabled className="bg-card text-muted-foreground">
            Select Department
          </option>
          {DEPARTMENT_OPTIONS.map((dept) => (
            <option key={dept.value} value={dept.value} className="bg-card text-foreground">
              {dept.label}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
      </div>
    </div>
  );
}

export default DepartmentSelect;
