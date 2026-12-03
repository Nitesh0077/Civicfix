"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Building2,
  BarChart3,
  MapPin,
  Settings,
  LogOut,
  X,
  User,
} from "lucide-react";
import { toast } from "sonner";
import { signOutUser } from "@/lib/auth/auth-service";
import { cn } from "@/lib/utils";

interface AdminSidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
  className?: string;
}

interface AdminNavItem {
  name: string;
  href: string;
  icon: React.ElementType;
}

const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { name: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Complaint queue", href: "/admin/complaints", icon: FileText },
  { name: "Departments", href: "/admin/departments", icon: Building2 },
  { name: "Analytics & SLAs", href: "/admin/analytics", icon: BarChart3 },
  { name: "Issue map", href: "/admin/map", icon: MapPin },
  { name: "Profile", href: "/admin/profile", icon: User },
  { name: "Settings", href: "/admin/settings", icon: Settings },
];

export function AdminSidebar({
  mobileOpen = false,
  onCloseMobile,
  className,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  // Close mobile drawer on Escape key and lock body scroll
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
    toast.success("Logged out from Admin Portal.");
    if (onCloseMobile) onCloseMobile();
    router.push("/admin/login");
  };

  const navContent = (
    <div className="workspace-sidebar flex flex-col h-full justify-between p-3.5 bg-card text-card-foreground select-none">
      {/* Top: Branding & Navigation List */}
      <div className="space-y-4">
        {/* Brand Wordmark + Admin Portal Badge */}
        <div className="flex items-center justify-between px-2.5 py-2 border-b border-border pb-3">
          <div>
            <Link
              href="/admin/dashboard"
              onClick={onCloseMobile}
              className="text-lg font-bold tracking-tight text-foreground hover:opacity-80 transition-opacity"
            >
              CivicFix
            </Link>
            <div className="mt-0.5">
              <span className="font-mono text-xs uppercase font-semibold tracking-wider text-muted-foreground">
                Municipal Operations
              </span>
            </div>
          </div>

          {/* Close button for mobile drawer */}
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close sidebar"
              className="lg:hidden min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation Section */}
        <div>
          <div className="px-2.5 micro-label mb-2">
            Workspace
          </div>

          <nav aria-label="Admin Navigation" className="space-y-0.5">
            {ADMIN_NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/admin/dashboard"
                  ? pathname === "/admin/dashboard" || pathname === "/admin"
                  : pathname.startsWith(item.href);
              const Icon = item.icon;

              return (
                <Link
                  key={item.name}
                  href={item.href}
                aria-current={isActive ? "page" : undefined}
                  onClick={onCloseMobile}
                  className={cn(
                    "flex items-center gap-2.5 px-3 py-2 text-xs font-medium transition-colors duration-300 group focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary",
                    isActive
                      ? "bg-brand-100 text-text font-semibold rounded-lg"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-md"
                  )}
                >
                  <Icon
                    className={cn(
                      "w-4 h-4 stroke-[1.8] shrink-0 transition-colors",
                      isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                    )}
                  />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Actions: Logout */}
      <div className="pt-3 border-t border-border">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-xs font-medium text-muted-foreground hover:text-destructive hover:bg-muted/50 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 stroke-[1.8]" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar: Permanent fixed/sticky column */}
      <aside
        className={cn(
          "hidden lg:flex w-64 h-screen sticky top-0 border-r border-border z-20 flex-col shrink-0 bg-card",
          className
        )}
      >
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />

          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Admin Navigation Drawer"
            className="relative w-64 max-w-[80vw] h-full shadow-lg z-50 bg-card"
          >
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}

export default AdminSidebar;
