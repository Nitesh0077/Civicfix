"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { DashboardHeader, HeaderUserData } from "@/components/dashboard/dashboard-header";
import { CitizenMobileTabBar } from "@/components/navigation/mobile-tab-bar";
import { useAuth } from "@/providers/auth-provider";

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Citizen Dashboard",
  "/complaints": "My Complaints",
  "/map": "Community Issues Map",
  "/notifications": "Notifications",
  "/profile": "Citizen Profile",
  "/report": "Report Civic Issue",
};

export default function CitizenLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useAuth();

  const title =
    PAGE_TITLES[pathname] ||
    (pathname.startsWith("/complaints/")
      ? "Complaint Details"
      : pathname.startsWith("/report")
      ? "Report an Issue"
      : "Citizen Portal");

  const headerUser: HeaderUserData = {
    name: user?.name || "Citizen",
    avatarText: user?.avatarText || "C",
    email: user?.email,
    phone: user?.phone,
  };

  return (
    <div className="workspace min-h-screen flex bg-background text-text antialiased">
      {/* Sidebar: Owned once at the layout level */}
      <DashboardSidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col min-w-0">
        <DashboardHeader
          user={headerUser}
          title={title}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        {/* Max-w container with page-enter animation (fade + 12px rise, 250ms, respects reduced motion) */}
        <main
          id="main-content"
          className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-10 pb-24 md:pb-8 animate-fade-up"
        >
          {children}
        </main>
      </div>

      {/* Persistent Citizen Mobile Bottom Tab Bar */}
      <CitizenMobileTabBar />
    </div>
  );
}

