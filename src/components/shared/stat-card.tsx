"use client";

import React, { useEffect, useState, useRef, useMemo, useSyncExternalStore } from "react";
import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

function subscribeReducedMotion(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function getReducedMotionSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Client hook for smooth count-up animation on first view.
 * Skips gracefully if prefers-reduced-motion is active.
 */
export function useCountUp(
  targetValue: number,
  duration: number = 750,
  shouldStart: boolean = true
): number {
  const [count, setCount] = useState<number>(0);
  const hasAnimated = useRef(false);
  const prefersReducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    () => false
  );

  useEffect(() => {
    if (!shouldStart || hasAnimated.current) return;
    if (prefersReducedMotion || duration <= 0) {
      hasAnimated.current = true;
      return;
    }

    hasAnimated.current = true;
    let startTimestamp: number | null = null;
    const startValue = 0;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      // Fast out, slow in (ease-out curve)
      const easedProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setCount(Math.round(startValue + (targetValue - startValue) * easedProgress));

      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };

    const animId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(animId);
  }, [targetValue, duration, shouldStart, prefersReducedMotion]);

  return prefersReducedMotion || duration <= 0 ? targetValue : count;
}

export type StatCardVariant =
  | "default"
  | "gray"
  | "green"
  | "emerald"
  | "blue"
  | "amber"
  | "red"
  | "rose";

export interface StatCardProps {
  label: string;
  value: number | string;
  icon?: LucideIcon;
  variant?: StatCardVariant;
  trend?:
    | {
        value: string | number;
        isPositive?: boolean;
        direction?: "up" | "down";
      }
    | string;
  sparkline?: number[] | boolean;
  className?: string;
  description?: string;
  onClick?: () => void;
  interactive?: boolean;
}

const VARIANT_CONFIG: Record<
  string,
  {
    iconTile: string;
    trendBg: string;
    trendText: string;
    sparklineStroke: string;
  }
> = {
  green: {
    iconTile: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20",
    trendBg: "bg-emerald-500/10 border-emerald-500/20",
    trendText: "text-emerald-700 dark:text-emerald-400",
    sparklineStroke: "#15803d",
  },
  emerald: {
    iconTile: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20",
    trendBg: "bg-emerald-500/10 border-emerald-500/20",
    trendText: "text-emerald-700 dark:text-emerald-400",
    sparklineStroke: "#15803d",
  },
  blue: {
    iconTile: "bg-sky-500/10 text-sky-700 dark:text-sky-400 border border-sky-500/20",
    trendBg: "bg-sky-500/10 border-sky-500/20",
    trendText: "text-sky-700 dark:text-sky-400",
    sparklineStroke: "#0284c7",
  },
  amber: {
    iconTile: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20",
    trendBg: "bg-amber-500/10 border-amber-500/20",
    trendText: "text-amber-700 dark:text-amber-400",
    sparklineStroke: "#d97706",
  },
  red: {
    iconTile: "bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/20",
    trendBg: "bg-rose-500/10 border-rose-500/20",
    trendText: "text-rose-700 dark:text-rose-400",
    sparklineStroke: "#e11d48",
  },
  rose: {
    iconTile: "bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/20",
    trendBg: "bg-rose-500/10 border-rose-500/20",
    trendText: "text-rose-700 dark:text-rose-400",
    sparklineStroke: "#e11d48",
  },
  gray: {
    iconTile: "bg-muted text-muted-foreground border border-border",
    trendBg: "bg-muted border-border",
    trendText: "text-muted-foreground",
    sparklineStroke: "#71717a",
  },
  default: {
    iconTile: "bg-muted text-muted-foreground border border-border",
    trendBg: "bg-muted border-border",
    trendText: "text-muted-foreground",
    sparklineStroke: "#71717a",
  },
};

function TinySparkline({
  data,
  strokeColor,
}: {
  data: number[];
  strokeColor: string;
}) {
  const width = 56;
  const height = 22;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data
    .map((d, i) => {
      const x = (i / (data.length - 1)) * (width - 4) + 2;
      const y = height - 2 - ((d - min) / range) * (height - 6);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible shrink-0"
      aria-hidden="true"
    >
      <polyline
        fill="none"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

export function StatCard({
  label,
  value,
  icon: Icon,
  variant = "default",
  trend,
  sparkline,
  className,
  description,
  onClick,
  interactive,
}: StatCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const config = VARIANT_CONFIG[variant] || VARIANT_CONFIG.default;

  // Numerical extraction for count-up
  const numericCandidate =
    typeof value === "number"
      ? value
      : parseFloat(String(value).replace(/[^0-9.-]+/g, ""));
  const isNumeric = !isNaN(numericCandidate);
  const animatedNumber = useCountUp(isNumeric ? numericCandidate : 0, 750, isInView);

  const displayValue = useMemo(() => {
    if (!isNumeric) return value;
    if (typeof value === "number") {
      return animatedNumber.toLocaleString();
    }
    return String(value).replace(
      String(numericCandidate),
      animatedNumber.toLocaleString()
    );
  }, [value, isNumeric, numericCandidate, animatedNumber]);

  // Trend chip parsing
  const trendData = useMemo(() => {
    if (!trend) return null;
    if (typeof trend === "string") {
      const isDown = trend.toLowerCase().includes("down") || trend.includes("-");
      return {
        label: trend,
        isPositive: !isDown,
        direction: (isDown ? "down" : "up") as "up" | "down",
      };
    }
    return {
      label: String(trend.value),
      isPositive: trend.isPositive ?? trend.direction !== "down",
      direction: trend.direction || "up",
    };
  }, [trend]);

  // Sparkline data resolution
  const sparklineData = useMemo(() => {
    if (!sparkline) return null;
    if (Array.isArray(sparkline)) return sparkline;
    return [10, 14, 12, 19, 17, 24, 28];
  }, [sparkline]);

  const isClickable = Boolean(onClick || interactive);

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onKeyDown={
        isClickable
          ? (e) => {
              if ((e.key === "Enter" || e.key === " ") && onClick) {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
      className={cn(
        "glass-card relative flex flex-col justify-between gap-3 p-4 sm:p-5 rounded-xl border border-border",
        isClickable &&
          "cursor-pointer hover:border-foreground/25 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary",
        className
      )}
    >
      {/* Top Row: Soft Icon Tile + Trend Chip / Sparkline */}
      <div className="flex items-center justify-between gap-2">
        {Icon ? (
          <div
            className={cn(
              "w-9 h-9 rounded-lg flex items-center justify-center shrink-0",
              config.iconTile
            )}
            aria-hidden="true"
          >
            <Icon className="w-4 h-4 stroke-[2]" />
          </div>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-2">
          {sparklineData && (
            <TinySparkline
              data={sparklineData}
              strokeColor={config.sparklineStroke}
            />
          )}

          {trendData && (
            <span
              className={cn(
                "inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-mono font-medium border",
                trendData.isPositive
                  ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20"
                  : "bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/20"
              )}
            >
              {trendData.direction === "up" ? (
                <TrendingUp className="w-3 h-3" />
              ) : (
                <TrendingDown className="w-3 h-3" />
              )}
              <span>{trendData.label}</span>
            </span>
          )}
        </div>
      </div>

      {/* Main Metric Value & Label */}
      <div className="space-y-1">
        <div className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground tabular-nums leading-none font-heading">
          {displayValue}
        </div>
        <div className="micro-label !text-muted-foreground truncate">
          {label}
        </div>
        {description && (
          <div className="text-xs text-muted-foreground pt-0.5 leading-snug">
            {description}
          </div>
        )}
      </div>
    </div>
  );
}

export const DashboardStatCard = StatCard;
export default StatCard;
