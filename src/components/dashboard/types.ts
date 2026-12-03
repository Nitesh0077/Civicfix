import { LucideIcon } from "lucide-react";

export type ComplaintStatus = "pending" | "in_progress" | "resolved";

export interface DashboardComplaint {
  id: string; // e.g. "CF-1024"
  linkId: string; // e.g. "CF1024"
  issue: string; // e.g. "Road & Potholes"
  location: string; // e.g. "Main Road"
  status: ComplaintStatus;
  date: string; // e.g. "04 Oct 2026"
}

export interface DashboardStats {
  total: number;
  pending: number;
  inProgress: number;
  resolved: number;
}

export interface SidebarNavItem {
  name: string;
  href: string;
  icon: LucideIcon;
  badge?: number;
}
