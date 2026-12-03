"use client";

import React, { useRef, useEffect, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

const TAGLINE_TEXT =
  "From the first report to the last update, follow what happens on your street.";

function subscribeReducedMotion(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => {};
  const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  mediaQuery.addEventListener("change", onStoreChange);
  return () => mediaQuery.removeEventListener("change", onStoreChange);
}

function getReducedMotionSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function TaglineReveal({ className }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );

  const words = TAGLINE_TEXT.split(" ");

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    let rafId: number | null = null;

    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        const rect = container.getBoundingClientRect();
        const windowHeight = window.innerHeight;

        const startOffset = windowHeight * 0.85;
        const endOffset = windowHeight * 0.25;
        const totalDistance = startOffset - endOffset;
        const currentDistance = startOffset - rect.top;

        const currentProgress = Math.min(
          Math.max(currentDistance / totalDistance, 0),
          1
        );
        setProgress(currentProgress);
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion]);

  const effectiveProgress = prefersReducedMotion ? 1 : progress;

  return (
    <section
      ref={containerRef}
      className={cn(
        "py-12 sm:py-16 bg-background border-b border-border overflow-hidden",
        className
      )}
      aria-label="Core mission statement"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-[640px] mx-auto text-center space-y-3">

          {/* Word-by-word reveal typography */}
          <p
            className="heading-4 sm:heading-3 font-bold tracking-tight text-balance leading-snug"
            aria-label={TAGLINE_TEXT}
          >
            {words.map((word, index) => {
              const wordThreshold = index / words.length;
              const isRevealed = effectiveProgress >= wordThreshold;

              return (
                <span
                  key={index}
                  className={cn(
                    "inline-block mr-[0.25em] transition-colors duration-300",
                    isRevealed
                      ? "text-foreground"
                      : "text-muted-foreground"
                  )}
                >
                  {word}
                </span>
              );
            })}
          </p>
        </div>
      </div>
    </section>
  );
}

export default TaglineReveal;
