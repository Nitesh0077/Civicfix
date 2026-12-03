"use client";

import React from "react";
import { Activity, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface KeyInsightsProps {
  insights: string[];
  periodLabel: string;
  className?: string;
}

export function KeyInsights({
  insights,
  periodLabel,
  className,
}: KeyInsightsProps) {
  return (
    <div
      className={cn(
        "p-5 rounded-xl border border-border bg-card shadow-none space-y-4",
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-primary" />
          <h2 className="text-sm font-semibold text-foreground tracking-tight">
            Key Insights ({periodLabel})
          </h2>
        </div>
        <span className="font-mono text-xs font-medium text-foreground bg-muted px-2 py-0.5 rounded-md border border-border">
          Triage Summary
        </span>
      </div>

      <div className="space-y-2.5">
        {insights.map((insight, index) => (
          <div
            key={index}
            className="flex items-start gap-2.5 text-xs text-muted-foreground leading-relaxed p-2.5 rounded-lg bg-muted/40 border border-border"
          >
            <CheckCircle className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
            <span className="text-foreground/90">{insight}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default KeyInsights;
