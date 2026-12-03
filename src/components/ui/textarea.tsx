import * as React from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string | boolean;
  helperText?: string;
  label?: string;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      id: externalId,
      error,
      helperText,
      label,
      disabled,
      "aria-describedby": externalDescribedBy,
      "aria-invalid": externalInvalid,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const id = externalId || generatedId;
    const errorId = `${id}-error`;
    const helperId = `${id}-helper`;

    const hasError = Boolean(error) || externalInvalid === true || externalInvalid === "true";
    const errorMessage = typeof error === "string" ? error : undefined;

    const describedBy = [
      externalDescribedBy,
      hasError && errorMessage ? errorId : undefined,
      !hasError && helperText ? helperId : undefined,
    ]
      .filter(Boolean)
      .join(" ");

    const textareaElement = (
      <textarea
        id={id}
        ref={ref}
        disabled={disabled}
        aria-invalid={externalInvalid ?? (hasError || undefined)}
        aria-describedby={describedBy || undefined}
        className={cn(
          "flex min-h-[96px] w-full rounded-lg border bg-surface px-3 py-3 text-base text-text transition-colors duration-300",
          "placeholder:text-text-subtle",
          "focus-visible:outline-none focus-visible:border-brand-600 focus-visible:ring-2 focus-visible:ring-brand-600/30",
          "disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-text-subtle disabled:opacity-60",
          hasError
            ? "border-rose-500 focus-visible:border-rose-500 focus-visible:ring-rose-500/30"
            : "border-line hover:border-line-strong",
          className
        )}
        {...props}
      />
    );

    if (!label && !helperText && !errorMessage) {
      return textareaElement;
    }

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={id}
            className="block text-sm font-medium text-text select-none"
          >
            {label}
          </label>
        )}
        {textareaElement}
        {hasError && errorMessage ? (
          <p
            id={errorId}
            role="alert"
            className="flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
          >
            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{errorMessage}</span>
          </p>
        ) : helperText ? (
          <p id={helperId} className="text-xs text-text-muted">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  }
);
Textarea.displayName = "Textarea";

export { Textarea };
