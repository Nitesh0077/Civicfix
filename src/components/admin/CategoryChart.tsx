"use client";

import React from "react";
import { Tag } from "lucide-react";
import { AnalyticsCategoryStat } from "@/types/analytics.types";
import { getCategoryColor } from "@/lib/constants/categories.constants";
import { cn } from "@/lib/utils";

interface CategoryChartProps {
  categories: AnalyticsCategoryStat[];
  className?: string;
}

export function CategoryChart({ categories, className }: CategoryChartProps) {
  // Find highest category count to compute bar widths proportionally
  const maxCount = Math.max(...categories.map((c) => c.count), 1);

  return (
    <div
      className={cn(
        "p-5 rounded-xl border border-border bg-card shadow-none space-y-4",
        className
      )}
    >
      <div className="space-y-0.5 border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <Tag className="w-4 h-4 text-primary" />
          <h2 className="text-sm font-semibold text-foreground tracking-tight">
            Complaints by Category
          </h2>
        </div>
        <p className="text-xs text-muted-foreground">
          Relative distribution of issues reported across civic domains
        </p>
      </div>

      {/* Horizontal Bar Chart Rows */}
      <div className="space-y-3 pt-1">
        {categories.map((cat) => {
          const widthPct = Math.max(4, (cat.count / maxCount) * 100);
          const barColor = cat.color || getCategoryColor(cat.name);

          return (
            <div key={cat.name} className="space-y-1 text-xs">
              <div className="flex items-center justify-between font-medium">
                <span className="text-foreground truncate">{cat.name}</span>
                <div className="flex items-center gap-2 shrink-0 font-mono">
                  <span className="font-semibold text-foreground tabular-nums">
                    {cat.count.toLocaleString()}
                  </span>
                  <span className="text-muted-foreground w-12 text-right tabular-nums">
                    ({cat.percentage.toFixed(1)}%)
                  </span>
                </div>
              </div>

              {/* Bar track */}
              <div className="h-1.5 w-full rounded-sm bg-muted overflow-hidden">
                <div
                  style={{ width: `${widthPct}%`, backgroundColor: barColor }}
                  className="h-full rounded-sm transition-[width] duration-300"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default CategoryChart;
