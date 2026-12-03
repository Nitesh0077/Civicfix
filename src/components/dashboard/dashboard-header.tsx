"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { NotificationBell } from "@/components/notifications/notification-bell";

export interface HeaderUserData {
  name: string;
  avatarText?: string;
  email?: string;
  phone?: string;
}

interface DashboardHeaderProps {
  user: HeaderUserData;
  unreadCount?: number;
  onOpenMobileMenu?: () => void;
  title?: string;
}

export function DashboardHeader({
  user,
  onOpenMobileMenu,
  title = "Dashboard",
}: DashboardHeaderProps) {

  return (
    <header className="frosted-panel sticky top-0 z-30 w-full h-14 sm:h-15 border-b border-line px-3.5 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
      {/* Left: Mobile Menu Button + Title */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open sidebar menu"
          className="min-w-[44px] min-h-[44px] -ml-2 rounded-xl text-text hover:bg-surface-muted lg:hidden flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <Menu className="w-5 h-5" />
        </button>

        <span className="text-base sm:text-lg font-bold text-text truncate">
          {title}
        </span>
      </div>

      {/* Right: Notification Bell + User Profile Avatar */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <NotificationBell viewAllHref="/notifications" isAdmin={false} />

        <div className="h-4 w-px bg-line" aria-hidden="true" />

        <Link
          href="/profile"
          className="flex items-center gap-2 p-1.5 min-h-[44px] rounded-xl hover:bg-surface-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
        >
          <div className="w-8 h-8 rounded-full bg-brand-50 text-brand-600 font-bold text-xs flex items-center justify-center border border-brand-200 dark:bg-brand-950/70 dark:text-brand-300 dark:border-brand-800 shrink-0">
            {user.avatarText || user.name?.charAt(0)?.toUpperCase() || "C"}
          </div>
          <span className="hidden sm:inline-block text-xs font-semibold text-text max-w-[120px] truncate">
            {user.name || "Citizen"}
          </span>
        </Link>
      </div>
    </header>
  );
}

export default DashboardHeader;
