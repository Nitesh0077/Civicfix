"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, LayoutDashboard } from "lucide-react";
import { m, AnimatePresence } from "framer-motion";
import { CivicLogo } from "@/components/shared/civic-logo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/providers/auth-provider";
import { cn } from "@/lib/utils";

export function LandingNavbar() {
  const pathname = usePathname();
  const { isAuthenticated, user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const navItems = isAuthenticated
    ? isAdmin
      ? [
          { label: "Admin operations", href: "/admin/dashboard" },
          { label: "Complaints", href: "/admin/complaints" },
          { label: "Analytics", href: "/admin/analytics" },
          { label: "Community map", href: "/admin/map" },
        ]
      : [
          { label: "Dashboard", href: "/dashboard" },
          { label: "My complaints", href: "/complaints" },
          { label: "Community map", href: "/map" },
        ]
    : [
        { label: "Home", href: "/" },
        { label: "Community map", href: "/map" },
        { label: "How it works", href: "/#how-it-works" },
      ];

  const dashboardHref = isAdmin ? "/admin/dashboard" : "/dashboard";

  return (
    <header className="frosted-panel sticky top-0 z-50 w-full border-b border-line/60">
      <div
        className="mx-auto w-[92%] max-w-7xl h-16 md:h-[84px] flex items-center justify-between gap-4 transition-all duration-300"
      >
        {/* LEFT: CivicFix Logo */}
        <div className="flex-shrink-0">
          <CivicLogo href={isAuthenticated ? dashboardHref : "/"} />
        </div>

        {/* CENTER: Navigation Links with Animated Underline */}
        <nav
          aria-label="Main Navigation"
          className="hidden lg:flex items-center gap-1 lg:gap-2 text-sm font-semibold"
        >
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative px-3 py-3 rounded-lg transition-colors duration-300",
                  isActive
                    ? "text-primary font-bold"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                <span>{item.label}</span>
                {isActive && (
                  <m.span
                    layoutId="navbar-active-underline"
                    className="absolute bottom-0 left-3 right-3 h-0.5 bg-primary rounded-full"
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Primary reporting action, with the admin portal retained for admins. */}
        <div className="flex items-center gap-2 sm:gap-3">
          {isAuthenticated && isAdmin ? (
            <Button asChild size="sm" className="hidden sm:inline-flex">
              <Link href={dashboardHref}>
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>{isAdmin ? "Admin portal" : "Dashboard"}</span>
              </Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex text-foreground hover:text-primary">
                <Link href={isAuthenticated ? dashboardHref : "/login"}>
                  {isAuthenticated ? "Dashboard" : "Log in"}
                </Link>
              </Button>
              <Button asChild variant="accent" size="sm" className="hidden sm:inline-flex">
                <Link href="/report">
                  <span>Report an issue</span>
                </Link>
              </Button>
            </>
          )}
          {/* MOBILE: Toggle Hamburger */}
          <div className="flex items-center lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="min-w-12 min-h-12 flex items-center justify-center text-foreground hover:text-primary hover:bg-muted rounded-lg transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE DRAWER with AnimatePresence */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <m.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden mt-2 rounded-xl border border-line frosted-panel glass-overlay p-4 space-y-3"
            id="mobile-menu"
          >
            <div className="flex flex-col space-y-1">
              {navItems.map((item, index) => {
                const isActive = pathname === item.href;
                return (
                  <m.div
                    key={item.href}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: index * 0.05,
                      duration: 0.3,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <Link
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "block px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-colors",
                        isActive
                          ? "bg-muted text-primary font-bold"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted"
                      )}
                    >
                      {item.label}
                    </Link>
                  </m.div>
                );
              })}
              {!isAdmin && (
                <div className="flex gap-2 pt-3 border-t border-border">
                  <Button asChild variant="outline" className="flex-1"><Link href={isAuthenticated ? dashboardHref : "/login"} onClick={() => setMobileMenuOpen(false)}>{isAuthenticated ? "Dashboard" : "Log in"}</Link></Button>
                  <Button asChild variant="accent" className="flex-1"><Link href="/report" onClick={() => setMobileMenuOpen(false)}>Report an issue</Link></Button>
                </div>
              )}
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export default LandingNavbar;
