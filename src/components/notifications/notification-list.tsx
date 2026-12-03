"use client";

import React from "react";
import { CivicNotification } from "@/types/notification.types";
import { NotificationItem } from "./notification-item";
import { NotificationEmptyState } from "./notification-empty-state";
import { NotificationFilterTab } from "./notification-filters";
import { cn } from "@/lib/utils";

interface NotificationListProps {
  notifications: CivicNotification[];
  onMarkAsRead: (id: string) => void;
  currentFilterTab: NotificationFilterTab;
  isAdmin?: boolean;
  className?: string;
}

export function NotificationList({
  notifications,
  onMarkAsRead,
  currentFilterTab,
  isAdmin = false,
  className,
}: NotificationListProps) {
  if (notifications.length === 0) {
    return <NotificationEmptyState filterTab={currentFilterTab} className={className} />;
  }

  return (
    <div
      role="feed"
      aria-label="Notifications List"
      className={cn("space-y-3", className)}
    >
      {notifications.map((item) => (
        <NotificationItem
          key={item.id}
          notification={item}
          onMarkAsRead={onMarkAsRead}
          isAdmin={isAdmin}
        />
      ))}
    </div>
  );
}
