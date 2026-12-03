"use client";

import React from "react";
import { ChevronDown, Flame } from "lucide-react";
import { cn } from "@/lib/utils";

export const PRIORITY_OPTIONS = [
  { value: "low", label: "Low Priority", description: "Standard scheduling window" },
  { value: "medium", label: "Medium Priority", description: "Schedule within standard 48h SLA" },
  { value: "high", label: "High Priority", description: "Expedited operational response" },
];

interface PrioritySelectProps {
  value: string;
  originalSeverity?: string;
  onChange: (value: string) => void;
  className?: string;
}

export function PrioritySelect({
  value,
  originalSeverity,
  onChange,
  className,
}: PrioritySelectProps) {
  const normalized = value.toLowerCase();

  return (
    <div className={cn("space-y-1.5", className)}>
      <label
        htmlFor="admin-priority-select"
        className="text-xs font-semibold text-foreground flex items-center justify-between"
      >
        <span>Handling Priority</span>
        {originalSeverity && (
          <span className="text-xs font-mono text-muted-foreground">
            Reported: <span className="font-semibold text-foreground capitalize">{originalSeverity}</span>
          </span>
        )}
      </label>

      <div className="relative">
        <select
          id="admin-priority-select"
          value={normalized}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-9 pl-3 pr-8 text-xs font-medium rounded-lg border border-border bg-card text-foreground appearance-none focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-colors cursor-pointer shadow-none"
        >
          {PRIORITY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-card text-foreground">
              {opt.label} ({opt.description})
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
      </div>
    </div>
  );
}

export default PrioritySelect;
