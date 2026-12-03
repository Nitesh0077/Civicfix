"use client";

import React, { useRef, useState, useEffect, useMemo } from "react";
import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";
import { useCountUp } from "@/components/shared/stat-card";
import { cn } from "@/lib/utils";

export interface AdminKpiCardProps {
  label: string;
  value: string | number;
  trend?: string;
  icon: LucideIcon;
  variant?: "default" | "amber" | "blue" | "emerald" | "green" | "red";
  sparkline?: number[] | boolean;
  loading?: boolean;
  className?: string;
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
  emerald: {
    iconTile: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-800/70",
    trendBg: "bg-status-resolved-bg border-status-resolved-border",
    trendText: "text-status-resolved-fg",
    sparklineStroke: "#10b981",
  },
  green: {
    iconTile: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-800/70",
    trendBg: "bg-status-resolved-bg border-status-resolved-border",
    trendText: "text-status-resolved-fg",
    sparklineStroke: "#10b981",
  },
  blue: {
    iconTile: "bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400 border border-brand-200/70 dark:border-brand-800/70",
    trendBg: "bg-status-progress-bg border-status-progress-border",
    trendText: "text-status-progress-fg",
    sparklineStroke: "#2563eb",
  },
  amber: {
    iconTile: "bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200/70 dark:border-amber-800/70",
    trendBg: "bg-status-pending-bg border-status-pending-border",
    trendText: "text-status-pending-fg",
    sparklineStroke: "#d97706",
  },
  red: {
    iconTile: "bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400 border border-rose-200/70 dark:border-rose-800/70",
    trendBg: "bg-status-urgent-bg border-status-urgent-border",
    trendText: "text-status-urgent-fg",
    sparklineStroke: "#e11d48",
  },
  default: {
    iconTile: "bg-surface-muted text-text-muted border border-line",
    trendBg: "bg-surface-muted border-line",
    trendText: "text-text-muted",
    sparklineStroke: "#64748b",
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

export function AdminKpiCard({
  label,
  value,
  trend,
  icon: Icon,
  variant = "default",
  sparkline,
  loading = false,
  className,
}: AdminKpiCardProps) {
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

  const trendInfo = useMemo(() => {
    if (!trend) return null;
    const isDown = trend.toLowerCase().includes("down") || trend.includes("-");
    return {
      label: trend,
      isPositive: !isDown,
      direction: isDown ? ("down" as const) : ("up" as const),
    };
  }, [trend]);

  const sparklineData = useMemo(() => {
    if (!sparkline) return null;
    if (Array.isArray(sparkline)) return sparkline;
    return [12, 18, 14, 25, 22, 30, 28];
  }, [sparkline]);

  if (loading) {
    return (
      <div
        className={cn(
          "glass-card p-4 sm:p-5 rounded-2xl border border-line flex flex-col justify-between space-y-4",
          className
        )}
      >
        <div className="flex items-center justify-between">
          <div className="skeleton h-4 w-24 rounded-md" />
          <div className="skeleton w-10 h-10 rounded-xl" />
        </div>
        <div className="skeleton h-8 w-20 rounded-lg" />
        <div className="skeleton h-4 w-32 rounded-md" />
      </div>
    );
  }

  return (
    <div
      ref={cardRef}
      className={cn(
        "glass-card p-4 sm:p-5 rounded-2xl border border-line flex flex-col justify-between space-y-3",
        className
      )}
    >
      {/* Top Header Row: Label + Soft Icon Tile */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-text-muted tracking-wide truncate">
          {label}
        </span>
        <div
          className={cn(
            "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-2xs",
            config.iconTile
          )}
          aria-hidden="true"
        >
          <Icon className="w-5 h-5 stroke-[1.9]" />
        </div>
      </div>

      {/* Main Metric Value + Sparkline + Trend Chip */}
      <div className="space-y-2">
        <div className="flex items-end justify-between gap-2">
          <p className="text-2xl sm:text-3xl font-bold tracking-tight text-text leading-none tabular-nums font-heading">
            {displayValue}
          </p>
          {sparklineData && (
            <TinySparkline
              data={sparklineData}
              strokeColor={config.sparklineStroke}
            />
          )}
        </div>

        {trendInfo && (
          <div className="pt-0.5">
            <span
              className={cn(
                "inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-semibold border shadow-2xs",
                trendInfo.isPositive
                  ? "bg-status-resolved-bg text-status-resolved-fg border-status-resolved-border"
                  : "bg-status-urgent-bg text-status-urgent-fg border-status-urgent-border"
              )}
            >
              {trendInfo.direction === "up" ? (
                <TrendingUp className="w-3.5 h-3.5" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5" />
              )}
              <span className="truncate">{trendInfo.label}</span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminKpiCard;
