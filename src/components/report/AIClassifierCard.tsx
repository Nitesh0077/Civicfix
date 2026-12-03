"use client";

import React, { useState, useEffect } from "react";
import { Check } from "lucide-react";
import {
  type AllowedAICategory,
  type AIClassificationOutput,
} from "@/lib/ai/classifyComplaint";
import { cn } from "@/lib/utils";

interface AIClassifierCardProps {
  description: string;
  currentCategory: string;
  onApplyCategory: (category: string, result: AIClassificationOutput) => void;
  onApplySeverity?: (severity: "low" | "medium" | "high") => void;
  className?: string;
}

const CATEGORY_MAP: Record<AllowedAICategory, string> = {
  road_potholes: "Roads & Potholes",
  garbage: "Garbage / Waste",
  street_lights: "Street Lights",
  water: "Water Supply",
  drainage: "Drainage",
  other: "Other Issues",
};

export function AIClassifierCard({
  description,
  currentCategory,
  onApplyCategory,
  onApplySeverity,
  className,
}: AIClassifierCardProps) {
  const [aiResult, setAiResult] = useState<AIClassificationOutput | null>(null);
  const [loading, setLoading] = useState(false);
  const [dismissedForDesc, setDismissedForDesc] = useState<string | null>(null);
  const [appliedForDesc, setAppliedForDesc] = useState<string | null>(null);

  const trimmed = description.trim();
  const hasMinLength = trimmed.length >= 10;

  useEffect(() => {
    if (!hasMinLength) {
      return;
    }

    let active = true;
    const timer = setTimeout(async () => {
      if (!active) return;
      setLoading(true);
      try {
        const res = await fetch("/api/ai/classify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ description: trimmed }),
        });

        if (!active) return;
        if (res.ok) {
          const json = await res.json();
          const data = json.data || json;
          setAiResult(data);
        } else {
          setAiResult({
            category: "other",
            confidence: 0,
            suggestedDepartment: "Other",
          });
        }
      } catch {
        if (!active) return;
        setAiResult({
          category: "other",
          confidence: 0,
          suggestedDepartment: "Other",
        });
      } finally {
        if (active) setLoading(false);
      }
    }, 350);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [hasMinLength, trimmed]);

  const isDismissed = dismissedForDesc === trimmed;
  const isApplied = appliedForDesc === trimmed;

  if (isDismissed) {
    return null;
  }

  // Not enough text yet
  if (!hasMinLength) {
    return (
      <div
        className={cn(
          "px-3.5 py-2.5 rounded-md border border-dashed border-border bg-muted/30 text-xs text-muted-foreground flex items-center justify-between",
          className
        )}
      >
        <span>Enter at least 10 characters for automated municipal triage assistance.</span>
      </div>
    );
  }

  // Loading State
  if (loading) {
    return (
      <div
        className={cn(
          "px-3.5 py-2.5 rounded-md border-l-2 border-l-primary border-y border-r border-border bg-muted/30 text-xs text-muted-foreground flex items-center gap-2",
          className
        )}
      >
        <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
        <span>Analyzing report text for automatic categorization...</span>
      </div>
    );
  }

  if (!aiResult) return null;

  const categoryLabel = CATEGORY_MAP[aiResult.category] || aiResult.category;
  const confidenceScore = Math.round((aiResult.confidence || 0.88) * 100);

  const handleApply = () => {
    onApplyCategory(aiResult.category, aiResult);
    if (onApplySeverity) {
      const severity = confidenceScore > 85 ? "high" : confidenceScore > 65 ? "medium" : "low";
      onApplySeverity(severity);
    }
    setAppliedForDesc(trimmed);
  };

  return (
    <div
      className={cn(
        "glass-card rounded-xl border border-border p-3 sm:p-3.5 space-y-2 text-xs",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground">
            Automated Triage
          </span>
          <span className="font-mono text-xs text-muted-foreground">
            [{confidenceScore}% match]
          </span>
        </div>

        <button
          type="button"
          onClick={() => setDismissedForDesc(trimmed)}
          className="text-muted-foreground hover:text-foreground text-xs underline cursor-pointer"
          aria-label="Dismiss automated triage"
        >
          [Dismiss]
        </button>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="text-foreground">
          Suggested classification: <strong className="font-semibold text-foreground">{categoryLabel}</strong>
          {aiResult.suggestedDepartment && (
            <span className="text-muted-foreground ml-1.5 font-mono text-xs">
              ({aiResult.suggestedDepartment})
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleApply}
            className={cn(
              "px-2.5 py-1 rounded text-xs font-medium border transition-colors cursor-pointer",
              isApplied || currentCategory === aiResult.category
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card border-border text-foreground hover:bg-muted"
            )}
          >
            {isApplied || currentCategory === aiResult.category ? (
              <span className="inline-flex items-center gap-1">
                <Check className="w-3 h-3" />
                Applied
              </span>
            ) : (
              "Apply Suggestion"
            )}
          </button>

          <button
            type="button"
            onClick={() => setDismissedForDesc(trimmed)}
            className="px-2 py-1 rounded text-xs font-medium text-muted-foreground hover:text-foreground cursor-pointer"
          >
            Override
          </button>
        </div>
      </div>
    </div>
  );
}

export default AIClassifierCard;
