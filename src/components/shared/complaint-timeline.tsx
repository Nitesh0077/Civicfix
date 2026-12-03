import React from "react";
import { Check, Clock, Circle } from "lucide-react";
import { MockComplaint, MockTimelineStep } from "@/types/complaint.types";
import { getComplaintTimeline } from "@/lib/complaints-utils";
import { cn } from "@/lib/utils";

interface ComplaintTimelineProps {
  complaint: MockComplaint;
  className?: string;
}

export function ComplaintTimeline({
  complaint,
  className,
}: ComplaintTimelineProps) {
  const steps: MockTimelineStep[] = getComplaintTimeline(complaint);

  return (
    <div
      className={cn(
        "rounded-2xl border border-line bg-surface p-5 sm:p-6 shadow-2xs space-y-5",
        className
      )}
    >
      <div className="space-y-0.5 pb-2 border-b border-line">
        <h2 className="text-sm sm:text-base font-bold text-text tracking-tight">
          Complaint Progress
        </h2>
        <p className="text-xs text-text-muted">
          Track historical milestones and current stage of resolution.
        </p>
      </div>

      {/* Vertical Timeline List */}
      <ol className="relative space-y-6 pl-2 sm:pl-3 before:absolute before:left-[17px] sm:before:left-[21px] before:top-3 before:bottom-3 before:w-0.5 before:bg-line">
        {steps.map((step, idx) => {
          const isCompleted = step.status === "completed";
          const isCurrent = step.status === "current";
          const isPending = step.status === "pending";

          return (
            <li
              key={step.title || idx}
              className="relative flex items-start gap-3.5 sm:gap-4 group"
              aria-current={isCurrent ? "step" : undefined}
            >
              {/* Timeline Icon Indicator */}
              <div
                className={cn(
                  "relative z-10 w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold transition-colors duration-300",
                  isCompleted && "bg-brand-600 text-white shadow-2xs",
                  isCurrent &&
                    "bg-brand-600 text-white ring-4 ring-brand-100 dark:ring-brand-950/60 shadow-xs animate-pulse",
                  isPending &&
                    "bg-surface border-2 border-line text-text-subtle"
                )}
              >
                {isCompleted && <Check className="w-4 h-4 stroke-[2.5]" />}
                {isCurrent && <Clock className="w-4 h-4 stroke-[2.2]" />}
                {isPending && <Circle className="w-2.5 h-2.5 fill-line text-line" />}
              </div>

              {/* Event Content Box */}
              <div className="flex-1 min-w-0 pt-0.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                  <span
                    className={cn(
                      "text-sm font-semibold tracking-tight",
                      isCompleted && "text-text",
                      isCurrent && "text-primary font-bold",
                      isPending && "text-text-subtle font-medium"
                    )}
                  >
                    {step.title}
                  </span>

                  {(step.date || step.time) && (
                    <div className="text-xs text-text-muted font-mono whitespace-nowrap">
                      {step.date}{step.time ? ` • ${step.time}` : ""}
                    </div>
                  )}
                </div>

                {step.description && (
                  <p
                    className={cn(
                      "text-xs mt-1 leading-relaxed",
                      isCurrent ? "text-text font-medium" : "text-text-muted"
                    )}
                  >
                    {step.description}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
