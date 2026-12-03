"use client";

import React from "react";
import { ComplaintSeverity } from "@/state/report-state";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface SeverityOption {
  id: ComplaintSeverity;
  label: string;
  description: string;
}

const SEVERITY_OPTIONS: SeverityOption[] = [
  {
    id: "low",
    label: "Low",
    description: "Minor issue, cosmetic or non-urgent",
  },
  {
    id: "medium",
    label: "Medium",
    description: "Standard civic issue needing attention",
  },
  {
    id: "high",
    label: "High",
    description: "Safety hazard or urgent situation",
  },
];

interface SeveritySelectorProps {
  severity: ComplaintSeverity;
  onChangeSeverity: (severity: ComplaintSeverity) => void;
  className?: string;
}

export function SeveritySelector({
  severity,
  onChangeSeverity,
  className,
}: SeveritySelectorProps) {
  return (
    <div className={cn("space-y-3", className)}>
      <div className="space-y-0.5">
        <label className="text-sm font-semibold text-text block">
          How urgent is this issue?
        </label>
        <p className="text-xs text-text-muted">
          Helps authorities prioritize response times.
        </p>
      </div>

      {/* Compact selectable controls (3-card segmented group) */}
      <div
        role="radiogroup"
        aria-label="How urgent is this issue?"
        className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
      >
        {SEVERITY_OPTIONS.map((opt) => {
          const isSelected = opt.id === severity;

          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChangeSeverity(opt.id)}
              className={cn(
                "group relative text-left p-3.5 rounded-lg border transition-colors duration-300 cursor-pointer flex flex-col justify-between focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary shadow-none",
                isSelected
                  ? "border-primary bg-primary/5 ring-1 ring-primary"
                  : "border-border bg-card hover:border-foreground/30"
              )}
            >
              <div className="flex items-center justify-between w-full mb-1">
                <span
                  className={cn(
                    "text-xs font-semibold tracking-tight transition-colors",
                    isSelected ? "text-primary" : "text-foreground"
                  )}
                >
                  {opt.label}
                </span>

                {/* Subtle indicator dot / check */}
                <div
                  className={cn(
                    "w-4 h-4 rounded-full border flex items-center justify-center transition-colors duration-300",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card"
                  )}
                >
                  {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </div>
              </div>

              <p className="text-xs text-muted-foreground leading-snug">
                {opt.description}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
