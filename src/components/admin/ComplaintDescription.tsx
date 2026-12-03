"use client";

import React from "react";
import { AlignLeft, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

interface ComplaintDescriptionProps {
  description: string;
  additionalNotes?: string;
  className?: string;
}

export function ComplaintDescription({
  description,
  additionalNotes,
  className,
}: ComplaintDescriptionProps) {
  return (
    <div
      className={cn(
        "p-5 rounded-2xl border border-line bg-surface shadow-2xs space-y-3",
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-line pb-2.5">
        <div className="flex items-center gap-2">
          <AlignLeft className="w-4 h-4 text-brand-600" />
          <h2 className="text-sm font-semibold text-text">
            Description
          </h2>
        </div>
        <span className="inline-flex items-center gap-1 text-xs text-text-muted bg-surface-muted px-2 py-0.5 rounded-md border border-slate-200">
          <Lock className="w-3 h-3 text-text-subtle" />
          <span>Original Report (Read-only)</span>
        </span>
      </div>

      <div className="p-3.5 rounded-xl bg-surface-muted/70 border border-slate-200/80 text-sm text-text leading-relaxed select-text">
        {description || "No detailed description was provided by the citizen."}
      </div>

      {additionalNotes && (
        <div className="pt-1 text-xs text-text-muted">
          <span className="font-semibold text-text-muted">Additional citizen notes:</span>{" "}
          <span>{additionalNotes}</span>
        </div>
      )}
    </div>
  );
}

export default ComplaintDescription;
