"use client";

import React from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface IssueDescriptionProps {
  description: string;
  onChangeDescription: (value: string) => void;
  additionalInfo: string;
  onChangeAdditionalInfo: (value: string) => void;
  error?: string | null;
  className?: string;
}

const MIN_DESCRIPTION_LENGTH = 10;
const MAX_DESCRIPTION_LENGTH = 500;
const MAX_ADDITIONAL_LENGTH = 300;

export function IssueDescription({
  description,
  onChangeDescription,
  additionalInfo,
  onChangeAdditionalInfo,
  error,
  className,
}: IssueDescriptionProps) {
  const currentLength = description.length;
  const isTooShort = currentLength > 0 && currentLength < MIN_DESCRIPTION_LENGTH;
  const isValidLength = currentLength >= MIN_DESCRIPTION_LENGTH;

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    if (val.length <= MAX_DESCRIPTION_LENGTH) {
      onChangeDescription(val);
    }
  };

  const handleAdditionalChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    if (val.length <= MAX_ADDITIONAL_LENGTH) {
      onChangeAdditionalInfo(val);
    }
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* Main Issue Description Field */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="issue-description"
            className="text-xs font-semibold text-foreground"
          >
            Describe the issue <span className="text-destructive font-normal">*</span>
          </label>
          <div className="flex items-center gap-1.5">
            {isValidLength && (
              <CheckCircle2 className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
            )}
            <span
              className={cn(
                "text-xs font-mono tabular-nums transition-colors",
                currentLength >= MAX_DESCRIPTION_LENGTH
                  ? "text-destructive font-semibold"
                  : isTooShort
                  ? "text-amber-600 dark:text-amber-400 font-medium"
                  : "text-muted-foreground"
              )}
              aria-live="polite"
            >
              {currentLength} / {MAX_DESCRIPTION_LENGTH}
              {currentLength < MIN_DESCRIPTION_LENGTH && (
                <span className="text-xs text-muted-foreground ml-1">(min {MIN_DESCRIPTION_LENGTH})</span>
              )}
            </span>
          </div>
        </div>

        <textarea
          id="issue-description"
          name="issue-description"
          rows={4}
          value={description}
          onChange={handleDescriptionChange}
          placeholder="Please describe what happened, the exact spot, hazard level, and how long it has been there..."
          maxLength={MAX_DESCRIPTION_LENGTH}
          aria-invalid={Boolean(error) || isTooShort}
          aria-describedby={error ? "description-error" : undefined}
          className={cn(
            "w-full px-3.5 py-2.5 rounded-lg border text-xs text-foreground placeholder:text-muted-foreground bg-card transition-colors duration-300 resize-y min-h-[100px] shadow-none",
            "focus-visible:outline-none focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary",
            error
              ? "border-destructive focus-visible:border-destructive focus-visible:ring-destructive"
              : isTooShort
              ? "border-amber-500/50 focus-visible:border-amber-500 focus-visible:ring-amber-500"
              : "border-border hover:border-foreground/30"
          )}
        />

        {error ? (
          <p id="description-error" role="alert" className="flex items-center gap-1 text-xs text-destructive font-medium">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{error}</span>
          </p>
        ) : isTooShort ? (
          <p role="alert" className="text-xs font-mono text-amber-600 dark:text-amber-400 font-medium">
            Please enter at least {MIN_DESCRIPTION_LENGTH - currentLength} more character{MIN_DESCRIPTION_LENGTH - currentLength > 1 ? "s" : ""}.
          </p>
        ) : null}
      </div>

      {/* Additional Information (Optional) */}
      <div className="space-y-2 pt-2 border-t border-border">
        <div className="flex items-center justify-between">
          <label
            htmlFor="additional-info"
            className="text-xs font-semibold text-muted-foreground"
          >
            Additional landmark or access details{" "}
            <span className="text-muted-foreground/70 font-normal lowercase">(optional)</span>
          </label>
          <span className="text-xs font-mono text-muted-foreground tabular-nums">
            {additionalInfo.length} / {MAX_ADDITIONAL_LENGTH}
          </span>
        </div>

        <textarea
          id="additional-info"
          name="additional-info"
          rows={2}
          value={additionalInfo}
          onChange={handleAdditionalChange}
          placeholder="e.g. Near the community garden gate, opposite house #42..."
          maxLength={MAX_ADDITIONAL_LENGTH}
          className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-card text-xs text-foreground placeholder:text-muted-foreground transition-colors duration-300 resize-y min-h-[64px] focus-visible:outline-none focus-visible:border-primary focus-visible:ring-1 focus-visible:ring-primary shadow-none hover:border-foreground/30"
        />
      </div>
    </div>
  );
}

export default IssueDescription;
