"use client";

import React from "react";
import { CheckCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface NotificationHeaderProps {
  unreadCount: number;
  onMarkAllAsRead: () => void;
  className?: string;
}

export function NotificationHeader({
  unreadCount,
  onMarkAllAsRead,
  className,
}: NotificationHeaderProps) {
  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-1",
        className
      )}
    >
      <div className="space-y-0.5">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-text">
          Notifications
        </h1>
        <p className="text-sm text-text-muted">
          Stay updated on your reported issues.
        </p>
      </div>

      <button
        type="button"
        onClick={onMarkAllAsRead}
        disabled={unreadCount === 0}
        aria-label="Mark all notifications as read"
        className={cn(
          "inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl border text-xs font-medium transition-colors duration-300 self-start sm:self-auto cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
          unreadCount > 0
            ? "border-line bg-surface hover:bg-surface-muted text-text shadow-2xs hover:border-foreground/25"
            : "border-border/60 bg-muted/50 text-muted-foreground cursor-not-allowed shadow-none"
        )}
      >
        <CheckCheck
          className={cn(
            "w-3.5 h-3.5",
            unreadCount > 0 ? "text-primary" : "text-muted-foreground"
          )}
        />
        <span>Mark all as read</span>
      </button>
    </div>
  );
}
