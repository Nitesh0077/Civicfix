import * as React from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string | boolean;
  helperText?: string;
  label?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type,
      id: externalId,
      error,
      helperText,
      label,
      leftIcon,
      rightIcon,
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

    const inputElement = (
      <input
        id={id}
        type={type}
        ref={ref}
        disabled={disabled}
        aria-invalid={externalInvalid ?? (hasError || undefined)}
        aria-describedby={describedBy || undefined}
        className={cn(
          "flex h-12 w-full rounded-lg border bg-surface px-3 py-2 text-base sm:text-sm text-text transition-[border-color,box-shadow] duration-300",
          "placeholder:text-text-subtle",
          "focus-visible:outline-none focus-visible:border-brand-600 focus-visible:ring-2 focus-visible:ring-brand-600/20",
          "disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-text-subtle disabled:opacity-60",
          leftIcon && "pl-10",
          rightIcon && "pr-10",
          hasError
            ? "border-rose-500 focus-visible:border-rose-500 focus-visible:ring-rose-500/20"
            : "border-line hover:border-line-strong",
          className
        )}
        {...props}
      />
    );

    // If pure input without decorative wrappers, return directly for Radix Slot compatibility
    if (!label && !helperText && !errorMessage && !leftIcon && !rightIcon) {
      return inputElement;
    }

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={id}
            className="block text-sm font-semibold text-text select-none"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-subtle pointer-events-none select-none flex items-center justify-center">
              {leftIcon}
            </div>
          )}
          {inputElement}
          {rightIcon && (
            <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-subtle flex items-center justify-center">
              {rightIcon}
            </div>
          )}
        </div>
        {hasError && errorMessage ? (
          <p
            id={errorId}
            role="alert"
            className="text-xs text-rose-600 dark:text-rose-400 flex items-center gap-1.5 pt-0.5"
          >
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{errorMessage}</span>
          </p>
        ) : helperText ? (
          <p id={helperId} className="text-xs text-text-subtle pt-0.5">
            {helperText}
          </p>
        ) : null}
      </div>
    );
  }
);
Input.displayName = "Input";

export { Input };
