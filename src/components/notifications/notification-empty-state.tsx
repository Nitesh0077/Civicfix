"use client";

import React from "react";
import { CheckCircle2, BellOff } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";

interface NotificationEmptyStateProps {
  filterTab?: "all" | "unread" | "read";
  className?: string;
}

export function NotificationEmptyState({
  filterTab = "all",
  className,
}: NotificationEmptyStateProps) {
  const isUnreadTab = filterTab === "unread";
  const isReadTab = filterTab === "read";

  const heading = isUnreadTab
    ? "No unread notifications"
    : isReadTab
    ? "No read notifications"
    : "You're all caught up";

  const description = isUnreadTab
    ? "All of your complaint updates have been read."
    : isReadTab
    ? "You don't have any archived read notifications yet."
    : "Updates about your reported issues will appear here.";

  return (
    <EmptyState
      icon={isUnreadTab ? CheckCircle2 : BellOff}
      title={heading}
      description={description}
      className={className}
    />
  );
}

export default NotificationEmptyState;
