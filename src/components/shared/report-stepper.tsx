"use client";

import React from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { m, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface StepDef {
  number: string;
  name: string;
  step: number;
  href: string;
}

export const REPORT_STEPS: StepDef[] = [
  { number: "01", name: "Category", step: 1, href: "/report" },
  { number: "02", name: "Location", step: 2, href: "/report/location" },
  { number: "03", name: "Photo", step: 3, href: "/report/photo" },
  { number: "04", name: "Details", step: 4, href: "/report/details" },
];

interface ReportStepperProps {
  currentStep?: number;
  className?: string;
}

export function ReportStepper({ currentStep = 1, className }: ReportStepperProps) {
  const shouldReduceMotion = useReducedMotion();

  // Progress percentage (0% at step 1, 33.3% at step 2, 66.6% at step 3, 100% at step 4)
  const progressPercent = Math.min(
    100,
    Math.max(0, ((currentStep - 1) / (REPORT_STEPS.length - 1)) * 100)
  );

  return (
    <nav aria-label="Progress" className={cn("w-full py-2", className)}>
      {/* Desktop & Tablet: Grid with continuous background connecting line */}
      <div className="hidden sm:block relative">
        {/* Continuous background connecting line behind the circles */}
        <div
          className="absolute top-4 left-[12.5%] right-[12.5%] h-0.5 bg-line z-0 -translate-y-1/2"
          aria-hidden="true"
        >
          {/* Animated line fill based on current progress */}
          <div
            className="h-full bg-brand-600 rounded-full transition-[width] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-4 relative z-10">
          {REPORT_STEPS.map((step) => {
            const isCurrent = step.step === currentStep;
            const isCompleted = step.step < currentStep;

            const CircleContent = (
              <m.div
                initial={shouldReduceMotion ? false : { scale: 0.95 }}
                animate={
                  isCurrent && !shouldReduceMotion
                    ? {
                        scale: 1,
                        boxShadow: [
                          "0 0 0 0px rgba(5, 150, 105, 0.4)",
                          "0 0 0 6px rgba(5, 150, 105, 0)",
                        ],
                      }
                    : { scale: 1 }
                }
                transition={{ duration: 0.5, ease: "easeOut" }}
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-[transform,colors] duration-200 select-none",
                  isCompleted
                    ? "bg-brand-600 text-white shadow-xs hover:brightness-105"
                    : isCurrent
                    ? "bg-brand-600 text-white ring-4 ring-brand-500/20 shadow-xs"
                    : "bg-surface border-2 border-line text-text-subtle"
                )}
              >
                {isCompleted ? (
                  <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                ) : (
                  step.number
                )}
              </m.div>
            );

            const LabelContent = (
              <span
                className={cn(
                  "text-xs font-semibold tracking-tight transition-colors mt-2 block",
                  isCurrent
                    ? "text-brand-600 dark:text-brand-400"
                    : isCompleted
                    ? "text-text hover:text-brand-600"
                    : "text-text-subtle"
                )}
              >
                {step.name}
              </span>
            );

            return (
              <div
                key={step.number}
                className="flex flex-col items-center text-center group"
              >
                {isCompleted ? (
                  <Link
                    href={step.href}
                    className="flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded-lg p-0.5"
                    aria-label={`Go back to step ${step.step}: ${step.name}`}
                  >
                    {CircleContent}
                    {LabelContent}
                  </Link>
                ) : (
                  <div
                    className="flex flex-col items-center"
                    aria-current={isCurrent ? "step" : undefined}
                  >
                    {CircleContent}
                    {LabelContent}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile: Compact Stepper with Step Progress & Clickable Step Links */}
      <div className="sm:hidden flex flex-col gap-2.5 bg-surface px-4 py-3 rounded-2xl border border-line shadow-2xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-brand-600 text-white text-xs font-bold flex items-center justify-center shadow-xs">
              {currentStep}
            </span>
            <span className="text-xs font-bold text-text">
              {REPORT_STEPS.find((s) => s.step === currentStep)?.name || "Report"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-text-muted font-medium">
              Step {currentStep} of {REPORT_STEPS.length}
            </span>
            {currentStep > 1 && (
              <Link
                href={REPORT_STEPS[currentStep - 2].href}
                className="text-xs font-semibold text-brand-600 hover:underline ml-1"
              >
                ← Back
              </Link>
            )}
          </div>
        </div>

        {/* Compact progress bar */}
        <div
          className="w-full bg-surface-muted h-1.5 rounded-full overflow-hidden border border-line"
          role="progressbar"
          aria-valuenow={currentStep}
          aria-valuemin={1}
          aria-valuemax={REPORT_STEPS.length}
          aria-label={`Step ${currentStep} of ${REPORT_STEPS.length}`}
        >
          <div
            className="bg-brand-600 h-full rounded-full transition-[width] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{ width: `${(currentStep / REPORT_STEPS.length) * 100}%` }}
          />
        </div>
      </div>
    </nav>
  );
}

export default ReportStepper;
