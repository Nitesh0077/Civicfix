"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertCircle, RotateCcw, Home } from "lucide-react";

interface CitizenErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function CitizenError({ error, reset }: CitizenErrorProps) {
  useEffect(() => {
    console.error("Citizen route error:", error);
  }, [error]);

  return (
    <div className="w-full min-h-[50vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md p-8 sm:p-10 rounded-3xl bg-surface border border-line shadow-xs text-center space-y-6">
        <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 border border-red-100 flex items-center justify-center mx-auto shadow-2xs">
          <AlertCircle className="w-7 h-7 stroke-[2]" />
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl sm:text-3xl font-semibold text-text tracking-tight">
            Something went wrong
          </h2>
          <p className="text-sm text-text-muted leading-relaxed">
            We encountered an unexpected error while loading this page. You can try again or return to your dashboard.
          </p>
          {error.digest && (
            <p className="text-xs font-mono text-text-subtle pt-1">
              Error Ref: {error.digest}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={reset}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold transition-colors shadow-xs cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Try Again</span>
          </button>

          <Link
            href="/dashboard"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-line bg-surface hover:bg-surface-muted text-text text-sm font-semibold transition-colors shadow-2xs"
          >
            <Home className="w-4 h-4 text-brand-600" />
            <span>Go to dashboard</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

