"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, Search, Calendar, X, User, Settings, LogOut, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/providers/auth-provider";
import { signOutUser } from "@/lib/auth/auth-service";
import { NotificationBell } from "@/components/notifications/notification-bell";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface AdminHeaderProps {
  title?: string;
  onOpenMobileMenu?: () => void;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  className?: string;
}

export function AdminHeader({
  title = "Dashboard",
  onOpenMobileMenu,
  searchValue = "",
  onSearchChange,
  className,
}: AdminHeaderProps) {
  const router = useRouter();
  const { user } = useAuth();
  // Format current date dynamically (e.g. "Today, 25 Nov 2026")
  const formattedDate = `Today, ${new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date())}`;

  const handleLogout = async () => {
    try {
      await signOutUser();
    } catch {
      // Ignore
    }
    toast.success("Logged out from Admin Portal.");
    router.push("/admin/login");
  };

  return (
    <header
      className={cn(
        "frosted-panel sticky top-0 z-30 w-full min-h-16 border-b border-line px-4 sm:px-6 lg:px-8 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
        className
      )}
    >
      {/* Left Area: Mobile Menu + Title + Search Bar */}
      <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open administrative navigation drawer"
          className="lg:hidden min-w-[44px] min-h-[44px] -ml-2 rounded-xl text-text hover:bg-surface-muted transition-colors cursor-pointer flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <Menu className="w-5 h-5" />
        </button>

        <span className="text-lg sm:text-xl font-bold tracking-tight text-text shrink-0">
          {title}
        </span>

        {/* Global Admin Search Bar */}
        {onSearchChange && (
          <div className="relative flex-1 max-w-xs sm:max-w-sm hidden md:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-subtle pointer-events-none" />
            <input
              type="text"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search complaints..."
              aria-label="Search complaints by ID, category, or location"
              className="w-full h-9 pl-9 pr-8 text-xs rounded-xl border border-line bg-surface-muted/70 hover:bg-surface text-text placeholder:text-text-subtle focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 transition-[border-color,box-shadow] duration-300"
            />
            {searchValue && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-muted-foreground hover:text-foreground rounded cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Right Area: Notification Bell + Today Date Badge + Admin Chip */}
      <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4 shrink-0">
        <NotificationBell viewAllHref="/admin/notifications" isAdmin={true} />

        {/* Date Display */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-muted border border-line text-xs font-medium text-text-muted">
          <Calendar className="w-3.5 h-3.5 text-primary" />
          <span suppressHydrationWarning>{formattedDate}</span>
        </div>

        {/* Admin User Chip & Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-2.5 p-1 sm:px-2 sm:py-1 rounded-xl hover:bg-surface-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer"
              aria-label="Admin account menu"
            >
              <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground font-bold text-xs flex items-center justify-center border border-primary/20 shadow-2xs">
                {user?.avatarText || "A"}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-text leading-tight">
                  {user?.name || "Admin"}
                </p>
                <p className="text-xs text-text-muted">
                  Supervisor
                </p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-text-muted hidden sm:block" />
            </button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            className="w-56 p-1.5 bg-surface border border-line shadow-lg rounded-xl z-50"
          >
            <div className="px-2 py-1.5 border-b border-line mb-1">
              <p className="text-xs font-bold text-text truncate">
                {user?.name || "Admin"}
              </p>
              <p className="text-xs text-text-muted truncate">
                {user?.email || "admin@civicfix.gov"}
              </p>
            </div>

            <DropdownMenuItem asChild>
              <Link
                href="/admin/profile"
                className="flex items-center gap-2 text-xs font-medium text-text cursor-pointer py-2 px-2 rounded-lg hover:bg-surface-muted transition-colors"
              >
                <User className="w-4 h-4 text-text-subtle" />
                <span>Profile</span>
              </Link>
            </DropdownMenuItem>

            <DropdownMenuItem asChild>
              <Link
                href="/admin/settings"
                className="flex items-center gap-2 text-xs font-medium text-text cursor-pointer py-2 px-2 rounded-lg hover:bg-surface-muted transition-colors"
              >
                <Settings className="w-4 h-4 text-text-subtle" />
                <span>Settings</span>
              </Link>
            </DropdownMenuItem>

            <DropdownMenuSeparator className="my-1 border-line" />

            <DropdownMenuItem
              onClick={handleLogout}
              className="flex items-center gap-2 text-xs font-medium text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/20 cursor-pointer py-2 px-2 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Mobile Search Row (visible only on small screens) */}
      {onSearchChange && (
        <div className="relative w-full md:hidden pt-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-subtle pointer-events-none" />
          <input
            type="text"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search complaints..."
            aria-label="Search complaints by ID, category, or location"
            className="w-full h-9 pl-9 pr-8 text-xs rounded-xl border border-line bg-surface-muted text-text placeholder:text-text-subtle focus:bg-surface focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 transition-[border-color,box-shadow] duration-300"
          />
          {searchValue && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-muted-foreground hover:text-foreground rounded cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </header>
  );
}

export default AdminHeader;
