"use client";

import * as React from "react";
import { useState } from "react";
import { Eye, EyeOff, Lock, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PasswordInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  showStrengthMeter?: boolean;
}

function calculateStrength(pwd: string): {
  score: number;
  label: string;
  colorClass: string;
  textClass: string;
} {
  if (!pwd) {
    return { score: 0, label: "", colorClass: "bg-line", textClass: "text-text-subtle" };
  }

  let score = 0;
  if (pwd.length >= 8) score += 1;
  if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) score += 1;
  if (/\d/.test(pwd)) score += 1;
  if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

  switch (score) {
    case 1:
      return { score: 1, label: "Weak", colorClass: "bg-rose-500", textClass: "text-rose-600 dark:text-rose-400" };
    case 2:
      return { score: 2, label: "Fair", colorClass: "bg-amber-500", textClass: "text-amber-600 dark:text-amber-400" };
    case 3:
      return { score: 3, label: "Good", colorClass: "bg-blue-500", textClass: "text-blue-600 dark:text-blue-400" };
    case 4:
      return { score: 4, label: "Strong", colorClass: "bg-brand-600", textClass: "text-brand-600 dark:text-brand-400" };
    default:
      return { score: 0, label: "Too short", colorClass: "bg-rose-500", textClass: "text-rose-600 dark:text-rose-400" };
  }
}

export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  (
    {
      className,
      error,
      disabled,
      showStrengthMeter = false,
      onChange,
      ...props
    },
    ref
  ) => {
    const [show, setShow] = useState(false);
    const [strengthValue, setStrengthValue] = useState("");

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (showStrengthMeter) {
        setStrengthValue(e.target.value);
      }
      onChange?.(e);
    };

    const strength = calculateStrength(strengthValue);

    return (
      <div className="relative w-full space-y-1.5">
        <div className="relative flex items-center">
          <input
            {...props}
            ref={ref}
            type={show ? "text" : "password"}
            disabled={disabled}
            onChange={handleChange}
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className={cn(
              "w-full h-12 pl-10 pr-12 text-base sm:text-sm rounded-xl border bg-surface text-text placeholder:text-text-subtle transition-colors duration-300",
              "focus-visible:outline-none focus-visible:border-brand-600 focus-visible:ring-2 focus-visible:ring-brand-600/30",
              "disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-text-subtle disabled:opacity-60",
              "[&::-ms-reveal]:hidden [&::-ms-clear]:hidden",
              error
                ? "border-rose-500 focus-visible:border-rose-500 focus-visible:ring-rose-500/30"
                : "border-line hover:border-line-strong",
              className
            )}
          />

          {/* Left Lock Icon */}
          <Lock
            className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-subtle pointer-events-none select-none"
            aria-hidden="true"
          />

          {/* Right Show/Hide Toggle Button */}
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            disabled={disabled}
            aria-label={show ? "Hide password" : "Show password"}
            aria-pressed={show}
            className={cn(
              "absolute right-0 top-0 h-12 w-12 flex items-center justify-center text-text-subtle hover:text-text active:text-brand-600",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded-r-xl transition-colors",
              "z-10 cursor-pointer select-none touch-manipulation",
              "disabled:cursor-not-allowed disabled:opacity-50"
            )}
          >
            {show ? (
              <EyeOff className="h-4.5 w-4.5" aria-hidden="true" />
            ) : (
              <Eye className="h-4.5 w-4.5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* 4-Segment Strength Meter on Signup */}
        {showStrengthMeter && strengthValue.length > 0 && (
          <div className="space-y-1 pt-1" aria-live="polite">
            <div className="grid grid-cols-4 gap-1.5 h-1.5">
              {[1, 2, 3, 4].map((seg) => (
                <div
                  key={seg}
                  className={cn(
                    "rounded-full transition-colors duration-200",
                    seg <= strength.score ? strength.colorClass : "bg-line"
                  )}
                />
              ))}
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-text-muted">Password strength:</span>
              <span className={cn("font-semibold", strength.textClass)}>
                {strength.label}
              </span>
            </div>
          </div>
        )}

        {/* Error message with icon */}
        {error && (
          <p
            className="flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
            role="alert"
          >
            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </p>
        )}
      </div>
    );
  }
);

PasswordInput.displayName = "PasswordInput";

export default PasswordInput;
