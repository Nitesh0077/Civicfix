import { requireAdmin, apiGuard } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { apiSuccess, apiError } from "@/lib/api/response";
import type { AnalyticsDataset } from "@/types/analytics.types";

const CATEGORY_COLORS: Record<string, string> = {
  road_potholes: "#f97316", // orange
  garbage: "#10b981", // emerald
  street_lights: "#eab308", // yellow
  water: "#06b6d4", // cyan
  drainage: "#3b82f6", // blue
  other: "#8b5cf6", // purple
};

const CATEGORY_LABELS: Record<string, string> = {
  road_potholes: "Roads & Potholes",
  garbage: "Garbage & Waste",
  street_lights: "Street Lights",
  water: "Water Supply",
  drainage: "Drainage & Sewage",
  other: "Other Issues",
};

/**
 * GET /api/admin/analytics?range=7d|30d|90d
 * Computes real-time analytics aggregates from Supabase.
 */
export async function GET(request: Request) {
  try {
    await requireAdmin();
    const admin = createAdminClient();

    const { searchParams } = new URL(request.url);
    const rangeParam = searchParams.get("range") || "30d";

    let days = 30;
    let periodLabel = "Last 30 Days";
    if (rangeParam === "7d") {
      days = 7;
      periodLabel = "Last 7 Days";
    } else if (rangeParam === "90d" || rangeParam === "3m") {
      days = 90;
      periodLabel = "Last 90 Days";
    } else if (rangeParam === "6m") {
      days = 180;
      periodLabel = "Last 6 Months";
    } else if (rangeParam === "1y") {
      days = 365;
      periodLabel = "Last 1 Year";
    }

    const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    // 1. Fetch departments
    const { data: deptRows } = await admin
      .from("departments")
      .select("id, name");

    const deptMap = new Map<string, string>();
    for (const d of deptRows || []) {
      deptMap.set(d.id, d.name);
    }

    // 2. Fetch complaints within cutoff
    const { data: complaints, error: compError } = await admin
      .from("complaints")
      .select("id, category, status, department_id, address, latitude, longitude, created_at, updated_at")
      .gte("created_at", cutoffDate.toISOString())
      .order("created_at", { ascending: true });

    if (compError) {
      console.error("Analytics fetch error:", compError.message);
      return apiError("INTERNAL_ERROR", "Failed to retrieve analytics data.", 500);
    }

    const rows = complaints || [];
    const totalComplaints = rows.length;

    // 3. Status aggregates
    let pendingCount = 0;
    let inProgressCount = 0;
    let resolvedCount = 0;
    const resolutionDurationsHours: number[] = [];

    // Category map
    const categoryCounts: Record<string, number> = {};
    // Priority map
    const priorityCounts: Record<string, number> = { low: 0, medium: 0, high: 0, critical: 0 };
    // Department map: deptId or "Unassigned" -> { total, resolved, pending, durations }
    const deptStatsMap = new Map<
      string,
      { total: number; resolved: number; pending: number; durations: number[] }
    >();
    // Location map for problem areas
    const locationCounts: Record<string, { count: number; category: string }> = {};
    // Trend points by date
    const trendMap = new Map<string, { reported: number; resolved: number }>();

    // Initialize trend days
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const key = d.toISOString().split("T")[0];
      trendMap.set(key, { reported: 0, resolved: 0 });
    }

    // Priority breakdown derived from latest Priority changed activity (defaults to medium)
    const rowIds = rows.map((r) => r.id);
    const priorityMap = new Map<string, string>();
    if (rowIds.length > 0) {
      const { data: prioActs } = await admin
        .from("complaint_activity")
        .select("complaint_id, description, created_at")
        .in("complaint_id", rowIds)
        .eq("action", "Priority changed")
        .order("created_at", { ascending: false });

      for (const act of prioActs || []) {
        if (priorityMap.has(act.complaint_id)) continue;
        const match = act.description?.match(/to\s+(low|medium|high|critical)\b/i);
        if (match) priorityMap.set(act.complaint_id, match[1].toLowerCase());
      }
    }

    for (const c of rows) {
      // Status
      if (c.status === "pending") pendingCount++;
      else if (c.status === "in_progress") inProgressCount++;
      else if (c.status === "resolved") {
        resolvedCount++;
        if (c.created_at && c.updated_at) {
          const start = new Date(c.created_at).getTime();
          const end = new Date(c.updated_at).getTime();
          if (end > start) {
            resolutionDurationsHours.push((end - start) / (1000 * 60 * 60));
          }
        }
      }

      // Trend
      const createdDate = c.created_at ? c.created_at.split("T")[0] : null;
      if (createdDate && trendMap.has(createdDate)) {
        trendMap.get(createdDate)!.reported++;
      }
      if (c.status === "resolved" && c.updated_at) {
        const resolvedDate = c.updated_at.split("T")[0];
        if (trendMap.has(resolvedDate)) {
          trendMap.get(resolvedDate)!.resolved++;
        }
      }

      // Category
      const cat = c.category || "other";
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;

      // Priority
      const prio = (
        ((c as Record<string, unknown>).priority as string | undefined) ||
        priorityMap.get(c.id) ||
        "medium"
      ).toLowerCase();
      if (priorityCounts[prio] !== undefined) {
        priorityCounts[prio]++;
      } else {
        priorityCounts.medium++;
      }

      // Department
      const deptName = (c.department_id && deptMap.get(c.department_id)) || "General Operations";
      if (!deptStatsMap.has(deptName)) {
        deptStatsMap.set(deptName, { total: 0, resolved: 0, pending: 0, durations: [] });
      }
      const dEntry = deptStatsMap.get(deptName)!;
      dEntry.total++;
      if (c.status === "resolved") {
        dEntry.resolved++;
        if (c.created_at && c.updated_at) {
          const s = new Date(c.created_at).getTime();
          const e = new Date(c.updated_at).getTime();
          if (e > s) dEntry.durations.push((e - s) / (1000 * 60 * 60));
        }
      } else {
        dEntry.pending++;
      }

      // Location
      if (c.address && c.address.trim()) {
        const locKey = c.address.trim().split(",")[0];
        if (!locationCounts[locKey]) {
          locationCounts[locKey] = { count: 0, category: cat };
        }
        locationCounts[locKey].count++;
      }
    }

    const resolutionRate =
      totalComplaints > 0 ? Number(((resolvedCount / totalComplaints) * 100).toFixed(1)) : 0;

    const avgHours =
      resolutionDurationsHours.length > 0
        ? resolutionDurationsHours.reduce((a, b) => a + b, 0) / resolutionDurationsHours.length
        : 0;
    const averageResolutionTime = Number((avgHours / 24).toFixed(1));

    // Trend points (format explicitly in UTC so YYYY-MM-DD keys never shift by timezone)
    const trend = Array.from(trendMap.entries()).map(([dateStr, counts]) => {
      const d = new Date(`${dateStr}T00:00:00Z`);
      const formattedDate = d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      });
      return {
        date: formattedDate,
        reported: counts.reported,
        resolved: counts.resolved,
      };
    });

    // Categories
    const categories = Object.entries(categoryCounts).map(([cat, count]) => ({
      name: CATEGORY_LABELS[cat] || cat,
      count,
      percentage: totalComplaints > 0 ? Number(((count / totalComplaints) * 100).toFixed(1)) : 0,
      color: CATEGORY_COLORS[cat] || "#64748b",
    }));

    // Statuses
    const statuses = [
      {
        name: "Pending",
        key: "pending",
        count: pendingCount,
        percentage: totalComplaints > 0 ? Number(((pendingCount / totalComplaints) * 100).toFixed(1)) : 0,
        color: "#f59e0b",
      },
      {
        name: "In Progress",
        key: "in_progress",
        count: inProgressCount,
        percentage: totalComplaints > 0 ? Number(((inProgressCount / totalComplaints) * 100).toFixed(1)) : 0,
        color: "#3b82f6",
      },
      {
        name: "Resolved",
        key: "resolved",
        count: resolvedCount,
        percentage: totalComplaints > 0 ? Number(((resolvedCount / totalComplaints) * 100).toFixed(1)) : 0,
        color: "#10b981",
      },
    ];

    // Departments
    const departments = Array.from(deptStatsMap.entries()).map(([name, s]) => {
      const dAvgHours = s.durations.length > 0 ? s.durations.reduce((a, b) => a + b, 0) / s.durations.length : 0;
      return {
        name,
        total: s.total,
        resolved: s.resolved,
        pending: s.pending,
        resolutionRate: s.total > 0 ? Number(((s.resolved / s.total) * 100).toFixed(1)) : 0,
        avgDays: Number((dAvgHours / 24).toFixed(1)),
      };
    });

    // Severities
    const totalPriorities =
      priorityCounts.low + priorityCounts.medium + priorityCounts.high + priorityCounts.critical || 1;
    const severities = [
      {
        level: "Low" as const,
        count: priorityCounts.low,
        percentage: Number(((priorityCounts.low / totalPriorities) * 100).toFixed(1)),
        color: "#10b981",
      },
      {
        level: "Medium" as const,
        count: priorityCounts.medium,
        percentage: Number(((priorityCounts.medium / totalPriorities) * 100).toFixed(1)),
        color: "#f59e0b",
      },
      {
        level: "High" as const,
        count: priorityCounts.high + priorityCounts.critical,
        percentage: Number(
          (((priorityCounts.high + priorityCounts.critical) / totalPriorities) * 100).toFixed(1)
        ),
        color: "#ef4444",
      },
    ];

    // Problem areas (top 5 by complaint count)
    const problemAreas = Object.entries(locationCounts)
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 5)
      .map(([name, item]) => ({
        name,
        count: item.count,
        primaryCategory: CATEGORY_LABELS[item.category] || item.category,
        trend: "stable" as const,
      }));

    // Dynamic insights
    const keyInsights: string[] = [];
    if (totalComplaints === 0) {
      keyInsights.push("No civic complaints recorded in this time period.");
    } else {
      keyInsights.push(
        `${resolutionRate}% resolution rate achieved across ${totalComplaints} filed issues.`
      );
      if (departments.length > 0) {
        const topDept = [...departments].sort((a, b) => b.total - a.total)[0];
        keyInsights.push(
          `${topDept.name} handled the highest volume with ${topDept.total} complaint(s).`
        );
      }
      keyInsights.push(
        averageResolutionTime > 0
          ? `Average resolution time is ${averageResolutionTime} days from triage to completion.`
          : "Issues are promptly resolved or under ongoing municipal investigation."
      );
      if (priorityCounts.critical + priorityCounts.high > 0) {
        keyInsights.push(
          `${priorityCounts.critical + priorityCounts.high} high/critical priority complaint(s) prioritized by triage.`
        );
      }
    }

    const dataset: AnalyticsDataset = {
      periodLabel,
      totalComplaints,
      resolved: resolvedCount,
      resolutionRate,
      averageResolutionTime,
      comparisonText: `Real-time totals over the ${periodLabel.toLowerCase()}`,
      trend,
      categories,
      statuses,
      departments,
      severities,
      problemAreas,
      keyInsights,
    };

    return apiSuccess(dataset, 200, {
      headers: { "Cache-Control": "private, max-age=0, must-revalidate" },
    });
  } catch (err: unknown) {
    const authErr = apiGuard(err);
    if (authErr) return authErr;

    console.error("GET /api/admin/analytics error:", err);
    return apiError("INTERNAL_ERROR", "Failed to calculate analytics.", 500);
  }
}

