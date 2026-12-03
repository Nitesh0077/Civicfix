"use client";

import React from "react";
import Link from "next/link";
import {
  FilePlus2,
  SearchCheck,
  UserCheck2,
  Clock,
  CheckCircle2,
  Bell,
  ArrowRight,
} from "lucide-react";
import { CivicNotification, NotificationType } from "@/types/notification.types";
import { cn } from "@/lib/utils";

interface NotificationItemProps {
  notification: CivicNotification;
  onMarkAsRead: (id: string) => void;
  isAdmin?: boolean;
  className?: string;
}

export function getNotificationMeta(type: NotificationType) {
  switch (type) {
    case "complaint_submitted":
      return {
        icon: FilePlus2,
        bg: "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/20",
        label: "Complaint Submitted",
      };
    case "complaint_reviewed":
      return {
        icon: SearchCheck,
        bg: "bg-purple-500/10 text-purple-700 dark:text-purple-400 border-purple-500/20",
        label: "Complaint Reviewed",
      };
    case "complaint_assigned":
      return {
        icon: UserCheck2,
        bg: "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
        label: "Complaint Assigned",
      };
    case "status_updated":
      return {
        icon: Clock,
        bg: "bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/20",
        label: "Status Updated",
      };
    case "complaint_resolved":
      return {
        icon: CheckCircle2,
        bg: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
        label: "Complaint Resolved",
      };
    default:
      return {
        icon: Bell,
        bg: "bg-muted text-muted-foreground border-border",
        label: "Notification",
      };
  }
}

function formatRelativeTime(dateStr?: string): string {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const now = Date.now();
    const diffSec = Math.floor((now - d.getTime()) / 1000);
    if (diffSec < 60) return "Just now";
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
  } catch {
    return dateStr;
  }
}

export function NotificationItem({
  notification,
  onMarkAsRead,
  isAdmin = false,
  className,
}: NotificationItemProps) {
  const meta = getNotificationMeta(notification.type);
  const Icon = meta.icon;
  const isUnread = !notification.read;
  const complaintId = notification.complaintId || notification.complaint_id;

  const handleClick = () => {
    if (isUnread) {
      onMarkAsRead(notification.id);
    }
  };

  const itemContent = (
    <div
      className={cn(
        "flex items-start sm:items-center justify-between gap-3 sm:gap-4 p-4 rounded-xl border transition-colors duration-300 group shadow-none",
        isUnread
          ? "bg-primary/5 border-primary/30 hover:bg-primary/10"
          : "bg-card border-border hover:border-foreground/25",
        className
      )}
    >
      {/* Left side: Icon + Texts */}
      <div className="flex items-start gap-3 sm:gap-3.5 min-w-0 flex-1">
        {/* Type Icon Capsule */}
        <div
          className={cn(
            "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border",
            meta.bg
          )}
          aria-hidden="true"
        >
          <Icon className="w-4 h-4 stroke-[2]" />
        </div>

        {/* Content texts */}
        <div className="space-y-1 min-w-0 flex-1">
          {/* Header row: Title + unread dot + complaint badge */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "text-sm leading-tight transition-colors",
                isUnread
                  ? "font-semibold text-foreground"
                  : "font-medium text-muted-foreground"
              )}
            >
              {notification.title}
            </span>

            {/* Unread indicator dot */}
            {isUnread && (
              <span
                className="w-1.5 h-1.5 rounded-full bg-accent shrink-0"
                aria-label="Unread notification indicator"
                title="Unread"
              />
            )}

            {/* Complaint ID Tag */}
            {(notification.complaintId || notification.complaint_id) && (
              <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-muted text-foreground border border-border shrink-0">
                {notification.complaintId || notification.complaint_id}
              </span>
            )}
          </div>

          {/* Notification message */}
          <p
            className={cn(
              "text-xs leading-relaxed",
              isUnread ? "text-foreground" : "text-muted-foreground"
            )}
          >
            {notification.body || notification.message}
          </p>

          {/* Timestamp */}
          <p className="text-xs text-text-subtle font-medium pt-0.5">
            {formatRelativeTime(notification.created_at || notification.createdAt)}
          </p>
        </div>
      </div>

      {/* Right side: Navigation Chevron / Action */}
      {complaintId && (
        <div className="flex items-center self-center shrink-0 pl-1 text-muted-foreground group-hover:text-primary transition-colors">
          <ArrowRight className="w-4 h-4 opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-transform duration-300" />
        </div>
      )}
    </div>
  );

  // If notification has related complaint, wrap in clickable Link
  if (complaintId) {
    const href = isAdmin ? `/admin/complaints/${complaintId}` : `/complaints/${complaintId}`;
    return (
      <Link
        href={href}
        onClick={handleClick}
        className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 cursor-pointer"
        aria-label={`${notification.title} regarding ${complaintId}: ${notification.body || notification.message}`}
      >
        {itemContent}
      </Link>
    );
  }

  // Without complaint, render as actionable div
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleClick();
        }
      }}
      className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 cursor-pointer"
      aria-label={`${notification.title}: ${notification.body || notification.message}`}
    >
      {itemContent}
    </div>
  );
}
