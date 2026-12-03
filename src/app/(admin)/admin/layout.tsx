"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { AdminHeader } from "@/components/admin/admin-header";

const ADMIN_PAGE_TITLES: Record<string, string> = {
  "/admin/dashboard": "Dashboard",
  "/admin/complaints": "Complaints Management",
  "/admin/analytics": "Analytics & Reporting",
  "/admin/departments": "Departments",
  "/admin/map": "Community Map",
  "/admin/profile": "Profile",
  "/admin/settings": "Settings",
  "/admin/notifications": "Notifications",
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Auth pages under /admin/login or /admin/forgot-password render full-screen without admin dashboard chrome
  const isAuthPage = pathname === "/admin/login" || pathname === "/admin/forgot-password";
  if (isAuthPage) {
    return <>{children}</>;
  }

  const title =
    ADMIN_PAGE_TITLES[pathname] ||
    (pathname.startsWith("/admin/complaints/")
      ? "Complaint Review"
      : pathname.startsWith("/admin/departments/")
      ? "Department Details"
      : "Admin Operations");

  return (
    <div className="workspace min-h-screen flex bg-background text-text antialiased">
      {/* Admin Sidebar: Owned once at layout level */}
      <AdminSidebar
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          title={title}
          onOpenMobileMenu={() => setMobileSidebarOpen(true)}
        />

        {/* Max-w container with page-enter animation */}
        <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-10 animate-fade-up">
          {children}
        </main>
      </div>
    </div>
  );
}
