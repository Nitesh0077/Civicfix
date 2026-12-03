"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, AlertCircle } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ReportNavigationProps {
  canProceed: boolean;
  onNext: () => void;
  backHref?: string;
  showBack?: boolean;
  onSkip?: () => void;
  skipHref?: string;
  nextLabel?: string;
  isLoading?: boolean;
  loadingLabel?: string;
  showArrow?: boolean;
  disabledHint?: string;
  className?: string;
}

export function ReportNavigation({
  canProceed,
  onNext,
  backHref = "/dashboard",
  showBack = true,
  onSkip,
  skipHref,
  nextLabel = "Next",
  isLoading = false,
  loadingLabel = "Submitting...",
  showArrow = true,
  disabledHint,
  className,
}: ReportNavigationProps) {
  const isButtonDisabled = !canProceed || isLoading;

  return (
    <div
      className={cn(
        "flex flex-col-reverse items-center gap-3 border-t border-line pt-5 sm:flex-row",
        showBack ? "justify-between" : "justify-end",
        className
      )}
    >
      {/* Back Button (Ghost style) */}
      {showBack ? (
        <Link
          href={backHref}
          className={cn(
            buttonVariants({ variant: "outline", size: "default" }),
            "w-full sm:w-auto text-muted-foreground hover:text-foreground hover:bg-muted"
          )}
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </Link>
      ) : (
        <div className="hidden sm:block" />
      )}

      {/* Action group: Disabled Hint + Skip + Continue */}
      <div className="w-full sm:w-auto flex flex-col sm:flex-row items-center justify-end gap-2.5 sm:gap-4">
        {/* Tooltip / Hint when disabled */}
        {isButtonDisabled && !isLoading && disabledHint && (
          <p className="text-xs font-mono text-muted-foreground flex items-center gap-1.5 animate-fade-in order-first sm:order-none">
            <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>{disabledHint}</span>
          </p>
        )}

        {/* Optional Skip button */}
        {(onSkip || skipHref) && (
          skipHref ? (
            <Link
              href={skipHref}
              className="text-sm font-medium text-muted-foreground hover:text-foreground hover:underline transition-colors px-2 py-1"
            >
              Skip for now
            </Link>
          ) : (
            <button
              type="button"
              onClick={onSkip}
              className="text-sm font-medium text-muted-foreground hover:text-foreground hover:underline transition-colors px-2 py-1 cursor-pointer"
            >
              Skip for now
            </button>
          )
        )}

        {/* Continue / Submit Button */}
        <Button
          type="button"
          variant="accent"
          size="default"
          disabled={isButtonDisabled}
          loading={isLoading}
          onClick={onNext}
          className="w-full sm:w-auto min-w-[150px]"
        >
          <span>{isLoading ? loadingLabel : nextLabel}</span>
          {!isLoading && showArrow && <ArrowRight className="w-4 h-4" />}
        </Button>
      </div>
    </div>
  );
}

export default ReportNavigation;
