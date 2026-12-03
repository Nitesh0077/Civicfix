"use client";

import React, { useState, useMemo } from "react";
import { NotificationHeader } from "@/components/notifications/notification-header";
import {
  NotificationFilters,
  NotificationFilterTab,
} from "@/components/notifications/notification-filters";
import { NotificationList } from "@/components/notifications/notification-list";
import { useNotifications } from "@/state/notifications-state";
import { CivicNotification } from "@/types/notification.types";

export default function AdminNotificationsPage() {
  const [currentTab, setCurrentTab] = useState<NotificationFilterTab>("all");

  const { notifications, unreadCount, markAllAsRead, markAsRead } =
    useNotifications();

  // Tab counts
  const counts = useMemo(() => {
    const all = notifications.length;
    const unread = unreadCount;
    const read = all - unread;
    return { all, unread, read };
  }, [notifications.length, unreadCount]);

  // Filter notifications according to selected tab
  const filteredNotifications = useMemo(() => {
    if (currentTab === "unread") {
      return notifications.filter((n: CivicNotification) => !n.read);
    }
    if (currentTab === "read") {
      return notifications.filter((n: CivicNotification) => n.read);
    }
    return notifications;
  }, [notifications, currentTab]);

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header: Title, Description, and 'Mark all as read' Action */}
      <NotificationHeader
        unreadCount={unreadCount}
        onMarkAllAsRead={markAllAsRead}
      />

      {/* Filter Tabs: All, Unread, Read */}
      <section aria-label="Notification Filters" className="pt-1">
        <NotificationFilters
          currentTab={currentTab}
          onChangeTab={setCurrentTab}
          counts={counts}
        />
      </section>

      {/* Vertical Notifications List / Empty State */}
      <section aria-label="Notification Feed">
        <NotificationList
          notifications={filteredNotifications}
          onMarkAsRead={markAsRead}
          currentFilterTab={currentTab}
          isAdmin
        />
      </section>
    </div>
  );
}

