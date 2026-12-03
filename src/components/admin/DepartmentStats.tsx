"use client";

import React from "react";
import Link from "next/link";
import { Building2, CheckCircle2, FileCheck2, HelpCircle, ArrowRight } from "lucide-react";
import { DepartmentSummaryStats } from "@/types/department.types";
import { cn } from "@/lib/utils";

interface DepartmentStatsProps {
  summary: DepartmentSummaryStats;
  className?: string;
}

export function DepartmentStats({ summary, className }: DepartmentStatsProps) {
  const cards = [
    {
      id: "total_depts",
      label: "Total Departments",
      value: summary.totalDepartments,
      icon: Building2,
      iconBg: "bg-muted text-foreground border-border",
    },
    {
      id: "active_depts",
      label: "Active Departments",
      value: summary.activeDepartments,
      icon: CheckCircle2,
      iconBg: "bg-primary/10 text-primary border-primary/20",
    },
    {
      id: "assigned_complaints",
      label: "Assigned Complaints",
      value: summary.assignedComplaints,
      icon: FileCheck2,
      iconBg: "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/20",
    },
    {
      id: "unassigned_complaints",
      label: "Unassigned Complaints",
      value: summary.unassignedComplaints,
      icon: HelpCircle,
      iconBg: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
      actionText: "View Complaints",
      actionHref: "/admin/complaints?department=unassigned",
    },
  ];

  return (
    <div
      className={cn(
        "grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4",
        className
      )}
    >
      {cards.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.id}
            className="p-4 rounded-2xl border border-line bg-surface shadow-2xs flex flex-col justify-between gap-2.5 transition-colors duration-300 hover:border-foreground/25"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-text-muted truncate">
                {item.label}
              </span>
              <div
                className={cn(
                  "w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border",
                  item.iconBg
                )}
                aria-hidden="true"
              >
                <Icon className="w-4 h-4 stroke-[1.9]" />
              </div>
            </div>

            <div className="flex items-baseline justify-between gap-2">
              <p className="text-2xl sm:text-3xl font-semibold tracking-tight text-text leading-none">
                {item.value.toLocaleString()}
              </p>

              {item.actionHref && item.actionText && (
                <Link
                  href={item.actionHref}
                  className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-0.5"
                >
                  <span>{item.actionText}</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default DepartmentStats;
