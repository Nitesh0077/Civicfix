"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, FileText, Plus, MapPin, User } from "lucide-react";
import { m } from "framer-motion";
import { cn } from "@/lib/utils";

interface TabItem {
  name: string;
  href: string;
  icon: React.ElementType;
  isFab?: boolean;
}

const TABS: TabItem[] = [
  { name: "Home", href: "/dashboard", icon: LayoutDashboard },
  { name: "Reports", href: "/complaints", icon: FileText },
  { name: "Report", href: "/report", icon: Plus, isFab: true },
  { name: "Map", href: "/map", icon: MapPin },
  { name: "Profile", href: "/profile", icon: User },
];

export function CitizenMobileTabBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Citizen Mobile Navigation"
      className="frosted-panel fixed bottom-0 inset-x-0 z-40 md:hidden border-t border-border shadow-none transition-colors duration-300"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
    >
      <div className="grid grid-cols-5 h-16 max-w-lg mx-auto relative px-1">
        {TABS.map((tab) => {
          const isActive =
            tab.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(tab.href);
          const Icon = tab.icon;

          if (tab.isFab) {
            return (
              <div key={tab.name} className="flex justify-center items-center relative">
                <Link
                  href={tab.href}
                  aria-label="Report a new issue"
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "absolute -top-5 flex items-center justify-center w-12 h-12 rounded-full",
                    "bg-accent text-accent-foreground ring-4 ring-card shadow-sm",
                    "active:scale-95 transition-transform duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary",
                    isActive && "ring-primary/20"
                  )}
                >
                  <Icon className="w-6 h-6 stroke-[2.5]" aria-hidden="true" />
                </Link>
                <span className="text-xs font-medium text-muted-foreground mt-8 text-center">
                  {tab.name}
                </span>
              </div>
            );
          }

          return (
            <Link
              key={tab.name}
              href={tab.href}
              className={cn(
                "flex flex-col items-center justify-center min-h-[44px] py-1 transition-colors relative group",
                isActive ? "text-primary font-semibold" : "text-muted-foreground hover:text-foreground"
              )}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon
                className={cn(
                  "w-5 h-5 transition-transform duration-300 group-active:scale-95",
                  isActive ? "stroke-[2.2] text-primary" : "text-muted-foreground"
                )}
                aria-hidden="true"
              />
              <span className="text-xs mt-1 tracking-tight leading-none">
                {tab.name}
              </span>
              {isActive && (
                <m.span
                  layoutId="mobile-tab-active-dot"
                  className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-primary"
                  transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
                  aria-hidden="true"
                />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
