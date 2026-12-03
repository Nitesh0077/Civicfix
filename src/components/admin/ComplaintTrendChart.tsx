"use client";

import React from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { TrendingUp } from "lucide-react";
import { AnalyticsTrendPoint } from "@/types/analytics.types";
import { cn } from "@/lib/utils";

interface ComplaintTrendChartProps {
  data: AnalyticsTrendPoint[];
  comparisonText?: string;
  className?: string;
}

export function ComplaintTrendChart({
  data,
  comparisonText,
  className,
}: ComplaintTrendChartProps) {
  return (
    <div
      className={cn(
        "p-5 rounded-xl border border-border bg-card shadow-none space-y-4",
        className
      )}
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-border pb-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" />
            <h2 className="text-sm font-semibold text-foreground tracking-tight">
              Complaint Trends
            </h2>
          </div>
          <p className="text-xs text-muted-foreground">
            Comparison of incoming reports versus resolved complaints over time
          </p>
        </div>

        {comparisonText && (
          <span className="font-mono text-xs font-medium text-foreground bg-muted px-2.5 py-0.5 rounded-md border border-border self-start sm:self-auto">
            {comparisonText}
          </span>
        )}
      </div>

      {/* Chart Canvas */}
      <div className="h-64 sm:h-72 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 10, right: 15, left: -20, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={{ stroke: "var(--border)" }}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "var(--card)",
                color: "var(--foreground)",
                borderRadius: "0.5rem",
                border: "1px solid var(--border)",
                fontSize: "12px",
                boxShadow: "var(--shadow-rest)",
                padding: "8px 12px",
              }}
              labelStyle={{ fontWeight: "600", marginBottom: "4px", color: "var(--foreground)" }}
              itemStyle={{ padding: "2px 0" }}
            />
            <Legend
              verticalAlign="top"
              align="right"
              iconType="circle"
              wrapperStyle={{ fontSize: "12px", paddingBottom: "12px" }}
            />
            <Line
              type="monotone"
              name="Reported Issues"
              dataKey="reported"
              stroke="var(--chart-2)"
              strokeWidth={2}
              isAnimationActive={false}
              dot={{ r: 3, fill: "var(--chart-2)", strokeWidth: 1.5, stroke: "var(--card)" }}
              activeDot={{ r: 5 }}
            />
            <Line
              type="monotone"
              name="Resolved Issues"
              dataKey="resolved"
              stroke="var(--chart-1)"
              strokeWidth={2}
              isAnimationActive={false}
              dot={{ r: 3, fill: "var(--chart-1)", strokeWidth: 1.5, stroke: "var(--card)" }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default ComplaintTrendChart;
