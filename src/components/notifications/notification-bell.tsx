"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck, ExternalLink, Inbox } from "lucide-react";
import { useNotifications } from "@/state/notifications-state";
import { getNotificationMeta } from "@/components/notifications/notification-item";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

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

interface NotificationBellProps {
  viewAllHref?: string;
  isAdmin?: boolean;
  className?: string;
}

export function NotificationBell({
  viewAllHref = "/notifications",
  isAdmin = false,
  className,
}: NotificationBellProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();

  // Show top 5 latest notifications
  const recentNotifications = notifications.slice(0, 5);
  const displayCount = unreadCount > 9 ? "9+" : unreadCount;

  const handleNotificationClick = async (
    id: string,
    complaintId?: string | null
  ) => {
    await markAsRead(id);
    setOpen(false);

    if (complaintId) {
      const targetUrl = isAdmin
        ? `/admin/complaints/${complaintId}`
        : `/complaints/${complaintId}`;
      router.push(targetUrl);
    } else {
      router.push(viewAllHref);
    }
  };

  const handleMarkAll = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await markAllAsRead();
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={
            unreadCount > 0
              ? `${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`
              : "Notifications"
          }
          className={cn(
            "relative min-w-[40px] min-h-[40px] rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary",
            className
          )}
        >
          <Bell className="w-4 h-4 stroke-[2]" />
          {unreadCount > 0 && (
            <span
              className="absolute top-1.5 right-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-accent text-accent-foreground text-xs font-mono font-bold flex items-center justify-center ring-2 ring-card shadow-none"
              aria-hidden="true"
            >
              {displayCount}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-80 sm:w-96 p-0 border border-border rounded-xl z-50 overflow-hidden"
      >
        {/* Dropdown Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/40">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-foreground">Notifications</span>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 rounded-md font-mono text-xs font-semibold bg-muted text-primary border border-line">
                {unreadCount} new
              </span>
            )}
          </div>

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={handleMarkAll}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline cursor-pointer focus-visible:outline-none"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark all read</span>
            </button>
          )}
        </div>

        {/* Notifications Feed (Top 5) */}
        <div className="max-h-[380px] overflow-y-auto divide-y divide-border">
          {recentNotifications.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <div className="w-9 h-9 rounded-lg bg-muted text-muted-foreground flex items-center justify-center mx-auto border border-border">
                <Inbox className="w-4 h-4" />
              </div>
              <p className="text-xs font-semibold text-foreground">No notifications yet</p>
              <p className="text-xs text-muted-foreground">
                You will be notified about updates to your civic reports.
              </p>
            </div>
          ) : (
            recentNotifications.map((n) => {
              const meta = getNotificationMeta(n.type);
              const Icon = meta.icon;
              const isUnread = !n.read;
              const complaintId = n.complaint_id || n.complaintId;

              return (
                <button
                  type="button"
                  key={n.id}
                  onClick={() => handleNotificationClick(n.id, complaintId)}
                  className={cn(
                    "w-full flex items-start gap-3 p-3.5 hover:bg-muted/40 cursor-pointer transition-colors text-left focus-visible:outline-none focus-visible:bg-muted/60",
                    isUnread && "bg-primary/5"
                  )}
                >
                  {/* Category icon */}
                  <div
                    className={cn(
                      "w-7 h-7 rounded-md flex items-center justify-center shrink-0 border mt-0.5",
                      meta.bg
                    )}
                  >
                    <Icon className="w-3.5 h-3.5 stroke-[2]" />
                  </div>

                  {/* Body text */}
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="flex items-center justify-between gap-1.5">
                      <p
                        className={cn(
                          "text-xs leading-snug truncate",
                          isUnread ? "font-semibold text-foreground" : "font-medium text-muted-foreground"
                        )}
                      >
                        {n.title}
                      </p>
                      {isUnread && (
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-accent shrink-0"
                          aria-label="Unread"
                        />
                      )}
                    </div>

                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {n.body || n.message}
                    </p>

                    <div className="flex items-center gap-2 pt-0.5">
                      <span className="text-xs font-mono text-muted-foreground font-medium">
                        {formatRelativeTime(n.created_at || n.createdAt)}
                      </span>
                      {complaintId && (
                        <span className="text-xs font-mono font-semibold text-primary">
                          #{complaintId.slice(0, 8)}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer: View All Link */}
        <div className="p-2 border-t border-border bg-muted/20 text-center">
          <Link
            href={viewAllHref}
            onClick={() => setOpen(false)}
            className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-semibold text-primary hover:bg-muted transition-colors"
          >
            <span>View all notifications</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default NotificationBell;
