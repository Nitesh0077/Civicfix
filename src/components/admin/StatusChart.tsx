"use client";

import React from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { PieChart as PieChartIcon } from "lucide-react";
import { AnalyticsStatusStat } from "@/types/analytics.types";
import { cn } from "@/lib/utils";

interface StatusChartProps {
  statuses: AnalyticsStatusStat[];
  totalComplaints: number;
  className?: string;
}

export function StatusChart({
  statuses,
  totalComplaints,
  className,
}: StatusChartProps) {
  const chartData = statuses.map((s) => ({
    name: s.name,
    value: s.count,
    color: s.color,
  }));

  return (
    <div
      className={cn(
        "p-5 rounded-xl border border-border bg-card shadow-none space-y-4",
        className
      )}
    >
      <div className="space-y-0.5 border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <PieChartIcon className="w-4 h-4 text-primary" />
          <h2 className="text-sm font-semibold text-foreground tracking-tight">
            Complaint Status
          </h2>
        </div>
        <p className="text-xs text-muted-foreground">
          Current lifecycle stages across reported civic complaints
        </p>
      </div>

      {/* Donut Chart with Center Text */}
      <div className="relative h-56 w-full flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip
              formatter={(value) => [`${Number(value).toLocaleString()} complaints`, "Count"]}
              contentStyle={{
                backgroundColor: "var(--card)",
                color: "var(--foreground)",
                borderRadius: "0.5rem",
                border: "1px solid var(--border)",
                fontSize: "12px",
                boxShadow: "var(--shadow-rest)",
                padding: "8px 12px",
              }}
              labelStyle={{ fontWeight: "600", color: "var(--foreground)" }}
            />
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={65}
              outerRadius={88}
              paddingAngle={3}
              dataKey="value"
              isAnimationActive={false}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} stroke="var(--card)" />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        {/* Center overlay label with tabular numbers */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
          <span className="text-xs font-mono text-muted-foreground uppercase">
            Total
          </span>
          <span className="font-mono text-xl font-bold tracking-tight text-foreground tabular-nums">
            {totalComplaints.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Status Legend Row */}
      <div className="grid grid-cols-3 gap-2 pt-1 border-t border-border">
        {statuses.map((s) => (
          <div key={s.name} className="flex items-center gap-2 text-xs">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: s.color }}
            />
            <div className="min-w-0">
              <span className="text-muted-foreground truncate block text-xs">{s.name}</span>
              <span className="font-mono font-semibold text-foreground tabular-nums text-xs">
                {s.count.toLocaleString()}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default StatusChart;
