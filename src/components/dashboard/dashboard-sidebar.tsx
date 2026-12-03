"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  PlusCircle,
  FileText,
  MapPin,
  Bell,
  User,
  LogOut,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { m, AnimatePresence } from "framer-motion";
import { signOutUser } from "@/lib/auth/auth-service";
import { useNotifications } from "@/state/notifications-state";
import { cn } from "@/lib/utils";

interface DashboardSidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
  unreadCount?: number;
}

const SIDEBAR_NAV_ITEMS = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Report an issue", href: "/report", icon: PlusCircle },
  { name: "My reports", href: "/complaints", icon: FileText },
  { name: "Community map", href: "/map", icon: MapPin },
  { name: "Notifications", href: "/notifications", icon: Bell },
  { name: "Profile", href: "/profile", icon: User },
];

export function DashboardSidebar({
  mobileOpen = false,
  onCloseMobile,
  unreadCount: propUnreadCount,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { unreadCount: contextUnreadCount } = useNotifications();
  const unreadCount = propUnreadCount ?? contextUnreadCount;
  const displayCount = unreadCount > 9 ? "9+" : unreadCount;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && onCloseMobile) {
        onCloseMobile();
      }
    };
    if (mobileOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [mobileOpen, onCloseMobile]);

  // Close drawer on route change
  useEffect(() => {
    if (mobileOpen && onCloseMobile) {
      onCloseMobile();
    }
  }, [pathname]);

  const handleLogout = async () => {
    try {
      await signOutUser();
    } catch {
      // Ignore
    }
    toast.success("Logged out successfully.");
    if (onCloseMobile) onCloseMobile();
    router.push("/login");
  };

  const navContent = (
    <div className="workspace-sidebar flex flex-col h-full justify-between p-4 bg-surface select-none">
      {/* Top: Branding and Navigation List */}
      <div className="space-y-6">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-3 py-2 border-b border-line pb-4">
          <Link
            href="/dashboard"
            className="text-xl font-bold tracking-tight text-text hover:opacity-90 transition-opacity"
          >
            CivicFix
          </Link>

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close sidebar"
              className="lg:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-text-muted hover:text-text hover:bg-surface-muted transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation Items with Animated Active Pill */}
        <nav aria-label="Citizen Sidebar" className="space-y-1">
          {SIDEBAR_NAV_ITEMS.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            const Icon = item.icon;
            const isNotifications = item.href === "/notifications";

            return (
              <Link
                key={item.name}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                onClick={onCloseMobile}
                className={cn(
                  "relative flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors duration-300 group",
                  isActive
                    ? "text-brand-600 dark:text-brand-400 font-semibold"
                    : "text-text-muted hover:text-text hover:bg-surface-muted"
                )}
              >
                {isActive && (
                  <m.div
                    layoutId="active-citizen-nav-pill"
                    className="absolute inset-0 bg-brand-50 dark:bg-brand-950/50 border border-brand-200/80 dark:border-brand-800/80 rounded-xl"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
                <div className="relative z-10 flex items-center gap-3 min-w-0">
                  <Icon
                    className={cn(
                      "w-4 h-4 stroke-[2] shrink-0 transition-colors",
                      isActive
                        ? "text-brand-600 dark:text-brand-400"
                        : "text-text-subtle group-hover:text-text"
                    )}
                  />
                  <span className="truncate">{item.name}</span>
                </div>

                {isNotifications && unreadCount > 0 && (
                  <span
                    className={cn(
                      "relative z-10 ml-2 min-w-[18px] h-[18px] px-1.5 rounded-full text-xs font-bold flex items-center justify-center shrink-0 tabular-nums transition-colors",
                      isActive
                        ? "bg-brand-600 text-white"
                        : "bg-brand-600 text-white shadow-2xs"
                    )}
                  >
                    {displayCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom: Logout CTA */}
      <div className="pt-4 border-t border-line">
        <button
          type="button"
          onClick={handleLogout}
          className="group w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-text-muted hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 stroke-[2] text-text-subtle group-hover:text-rose-600 transition-colors" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Left Sidebar */}
      <aside className="hidden lg:flex w-64 h-screen flex-col bg-surface border-r border-line shrink-0 sticky top-0">
        {navContent}
      </aside>

      {/* Mobile Slide-Over Drawer with AnimatePresence */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <m.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs"
              onClick={onCloseMobile}
              aria-hidden="true"
            />

            <m.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              role="dialog"
              aria-modal="true"
              aria-label="Citizen Navigation Drawer"
              className="relative w-72 max-w-[85vw] h-full bg-surface shadow-floating z-50"
            >
              {navContent}
            </m.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

export default DashboardSidebar;
