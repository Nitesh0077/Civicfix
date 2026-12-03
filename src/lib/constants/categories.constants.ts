import {
  Construction,
  Trash2,
  Lightbulb,
  Droplets,
  Waves,
  AlertCircle,
  type LucideIcon,
} from "lucide-react";

export interface IssueCategory {
  id: string;
  name: string;
  label: string;
  description: string;
  icon: LucideIcon;
  color: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
}

export const CATEGORY_HEX_COLORS: Record<string, string> = {
  road_potholes: "#EA580C",
  garbage: "#65A30D",
  street_lights: "#D97706",
  water: "#0891B2",
  drainage: "#4F46E5",
  other: "#475569",
};

export const REPORT_CATEGORIES: IssueCategory[] = [
  {
    id: "road_potholes",
    name: "Road & Potholes",
    label: "Road & Potholes",
    description: "Damaged roads, potholes, and unsafe surfaces",
    icon: Construction,
    color: "#EA580C",
    badgeBg: "bg-orange-500/10 dark:bg-orange-500/15",
    badgeText: "text-orange-700 dark:text-orange-300",
    badgeBorder: "border-orange-500/25",
  },
  {
    id: "garbage",
    name: "Garbage / Waste",
    label: "Garbage / Waste",
    description: "Uncollected trash, overflow, and illegal dumping",
    icon: Trash2,
    color: "#65A30D",
    badgeBg: "bg-lime-500/10 dark:bg-lime-500/15",
    badgeText: "text-lime-700 dark:text-lime-300",
    badgeBorder: "border-lime-500/25",
  },
  {
    id: "street_lights",
    name: "Street Lights",
    label: "Street Lights",
    description: "Dark corridors, flickering bulbs, and damaged poles",
    icon: Lightbulb,
    color: "#D97706",
    badgeBg: "bg-amber-500/10 dark:bg-amber-500/15",
    badgeText: "text-amber-700 dark:text-amber-300",
    badgeBorder: "border-amber-500/25",
  },
  {
    id: "water",
    name: "Water Supply",
    label: "Water Supply",
    description: "Pipeline leakages, low pressure, and dirty water",
    icon: Droplets,
    color: "#0891B2",
    badgeBg: "bg-cyan-500/10 dark:bg-cyan-500/15",
    badgeText: "text-cyan-700 dark:text-cyan-300",
    badgeBorder: "border-cyan-500/25",
  },
  {
    id: "drainage",
    name: "Drainage",
    label: "Drainage",
    description: "Clogged stormwater drains, sewage overflow, waterlogging",
    icon: Waves,
    color: "#4F46E5",
    badgeBg: "bg-indigo-500/10 dark:bg-indigo-500/15",
    badgeText: "text-indigo-700 dark:text-indigo-300",
    badgeBorder: "border-indigo-500/25",
  },
  {
    id: "other",
    name: "Other Issues",
    label: "Other Issues",
    description: "General municipal complaints and infrastructure repairs",
    icon: AlertCircle,
    color: "#475569",
    badgeBg: "bg-slate-500/10 dark:bg-slate-500/15",
    badgeText: "text-slate-700 dark:text-slate-300",
    badgeBorder: "border-slate-500/25",
  },
];

export function getCategoryConfig(categoryId?: string | null): IssueCategory {
  if (!categoryId) return REPORT_CATEGORIES[5]; // other
  const clean = categoryId.toLowerCase().replace(/[\s-]+/g, "_");

  if (clean.includes("road") || clean.includes("pothole")) return REPORT_CATEGORIES[0];
  if (clean.includes("garbage") || clean.includes("waste") || clean.includes("sanitation")) return REPORT_CATEGORIES[1];
  if (clean.includes("light") || clean.includes("electric")) return REPORT_CATEGORIES[2];
  if (clean.includes("water") || clean.includes("leak")) return REPORT_CATEGORIES[3];
  if (clean.includes("drain") || clean.includes("sew")) return REPORT_CATEGORIES[4];

  const found = REPORT_CATEGORIES.find((c) => c.id === clean);
  return found || REPORT_CATEGORIES[5];
}

export function getCategoryIcon(categoryId?: string | null): LucideIcon {
  return getCategoryConfig(categoryId).icon;
}

export function getCategoryColor(categoryId?: string | null): string {
  return getCategoryConfig(categoryId).color;
}

