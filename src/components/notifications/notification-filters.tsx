"use client";

import React from "react";
import { cn } from "@/lib/utils";

export type NotificationFilterTab = "all" | "unread" | "read";

interface NotificationFiltersProps {
  currentTab: NotificationFilterTab;
  onChangeTab: (tab: NotificationFilterTab) => void;
  counts: {
    all: number;
    unread: number;
    read: number;
  };
  className?: string;
}

export function NotificationFilters({
  currentTab,
  onChangeTab,
  counts,
  className,
}: NotificationFiltersProps) {
  const tabs: { id: NotificationFilterTab; label: string; count: number }[] = [
    { id: "all", label: "All", count: counts.all },
    { id: "unread", label: "Unread", count: counts.unread },
    { id: "read", label: "Read", count: counts.read },
  ];

  return (
    <div
      role="tablist"
      aria-label="Filter notifications by read status"
      className={cn(
        "inline-flex items-center p-1 rounded-xl bg-surface-muted border border-line max-w-fit",
        className
      )}
    >
      {tabs.map((tab) => {
        const isSelected = currentTab === tab.id;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isSelected}
            onClick={() => onChangeTab(tab.id)}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600",
              isSelected
                ? "bg-surface text-text shadow-xs"
                : "text-text-muted hover:text-text hover:bg-surface/50"
            )}
          >
            <span>{tab.label}</span>
            <span
              className={cn(
                "px-1.5 py-0.2 rounded-full text-xs font-bold transition-colors",
                isSelected
                  ? tab.id === "unread" && tab.count > 0
                    ? "bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-300"
                    : "bg-slate-100 dark:bg-surface-raised text-text"
                  : "bg-transparent text-text-subtle"
              )}
            >
              {tab.count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
