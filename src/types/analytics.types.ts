import { ComplaintCategory, ComplaintStatus, ComplaintPriority } from "./complaint.types";

export interface AnalyticsSummary {
  totalComplaints: number;
  resolvedComplaints: number;
  pendingComplaints: number;
  inProgressComplaints: number;
  criticalComplaints: number;
  slaBreachCount: number;
  slaComplianceRate: number; // percentage, e.g. 92.4
  avgResolutionDays: number;
  citizenSatisfactionScore: number; // 0 to 5
}

export interface ComplaintCategoryStat {
  category: ComplaintCategory;
  categoryLabel: string;
  total: number;
  resolved: number;
  pending: number;
}

export interface MonthlyTrendStat {
  month: string;
  received: number;
  resolved: number;
  breached: number;
}

export interface WardPerformanceStat {
  wardNumber: string | number;
  wardName: string;
  totalComplaints: number;
  resolutionRate: number;
  avgResolutionHours: number;
}

export interface PriorityDistributionStat {
  priority: ComplaintPriority;
  count: number;
  fill: string;
}

export interface StatusDistributionStat {
  status: ComplaintStatus;
  label: string;
  count: number;
  fill: string;
}

export type AnalyticsPeriod = "7d" | "30d" | "3m" | "6m" | "1y";

export interface AnalyticsTrendPoint {
  date: string;
  reported: number;
  resolved: number;
}

export interface AnalyticsCategoryStat {
  name: string;
  count: number;
  percentage: number;
  color: string;
}

export interface AnalyticsStatusStat {
  name: string;
  key: string;
  count: number;
  percentage: number;
  color: string;
}

export interface AnalyticsDepartmentStat {
  name: string;
  total: number;
  resolved: number;
  pending: number;
  resolutionRate: number; // percentage
  avgDays: number;
}

export interface AnalyticsSeverityStat {
  level: "Low" | "Medium" | "High";
  count: number;
  percentage: number;
  color: string;
}

export interface AnalyticsProblemArea {
  name: string;
  count: number;
  primaryCategory: string;
  trend: "up" | "down" | "stable";
}

export interface AnalyticsDataset {
  periodLabel: string;
  totalComplaints: number;
  resolved: number;
  resolutionRate: number; // e.g. 58.9
  averageResolutionTime: number; // in days
  comparisonText: string;
  trend: AnalyticsTrendPoint[];
  categories: AnalyticsCategoryStat[];
  statuses: AnalyticsStatusStat[];
  departments: AnalyticsDepartmentStat[];
  severities: AnalyticsSeverityStat[];
  problemAreas: AnalyticsProblemArea[];
  keyInsights: string[];
}

