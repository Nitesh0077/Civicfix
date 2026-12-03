import { requireAdmin, apiGuard } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { apiSuccess, apiError } from "@/lib/api/response";
import { isSlaBreached, calculateSlaDeadline, ComplaintPriorityLevel } from "@/lib/date";

const DASHBOARD_SELECT =
  "id, user_id, description, image_url, latitude, longitude, address, category, status, created_at, updated_at, profiles(id, name, email), departments(id, name)";

/**
 * GET /api/admin/dashboard
 * Single round-trip dashboard payload: KPIs, needs-attention list (overdue first),
 * recent complaints, and weekly trend chart.
 */
export async function GET() {
  try {
    await requireAdmin();
    const admin = createAdminClient();

    // 1. Fetch all complaints from Supabase
    const { data: complaints, error } = await admin
      .from("complaints")
      .select(DASHBOARD_SELECT)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Dashboard complaints error:", error.message);
      return apiError("INTERNAL_ERROR", "Failed to retrieve dashboard data.", 500);
    }

    const all = complaints || [];
    const total = all.length;
    let pending = 0;
    let inProgress = 0;
    let resolved = 0;
    let criticalCount = 0;
    let slaBreachedCount = 0;
    const durations: number[] = [];

    // Chart trend for last 7 days (UTC aligned)
    const chartMap = new Map<string, { date: string; reported: number; resolved: number }>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const key = d.toISOString().split("T")[0];
      const label = d.toLocaleDateString("en-US", {
        weekday: "short",
        month: "numeric",
        day: "numeric",
        timeZone: "UTC",
      });
      chartMap.set(key, { date: label, reported: 0, resolved: 0 });
    }

    const rowIds = all.map((r) => r.id);
    const priorityMap = new Map<string, ComplaintPriorityLevel>();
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
        if (match) {
          priorityMap.set(act.complaint_id, match[1].toLowerCase() as ComplaintPriorityLevel);
        }
      }
    }

    interface DashboardRow {
      id: string;
      category?: string | null;
      status?: string | null;
      priority?: string | null;
      severity?: string | null;
      created_at: string;
      updated_at?: string | null;
    }

    const complaintsWithSla = ((all || []) as unknown as DashboardRow[]).map((c) => {
      const priority = (c.priority || priorityMap.get(c.id) || "medium") as ComplaintPriorityLevel;
      const isResolved = c.status === "resolved";
      const isOverdue = !isResolved && isSlaBreached(c.created_at, priority);
      const deadline = calculateSlaDeadline(c.created_at, priority);

      if (c.status === "pending") pending++;
      else if (c.status === "in_progress") inProgress++;
      else if (isResolved) {
        resolved++;
        if (c.created_at && c.updated_at) {
          const s = new Date(c.created_at).getTime();
          const e = new Date(c.updated_at).getTime();
          if (e > s) durations.push((e - s) / (1000 * 60 * 60));
        }
      }

      if (priority === "critical" || priority === "high") {
        criticalCount++;
      }

      if (isOverdue) {
        slaBreachedCount++;
      }

      // Populate chart
      const createdKey = c.created_at ? c.created_at.split("T")[0] : null;
      if (createdKey && chartMap.has(createdKey)) {
        chartMap.get(createdKey)!.reported++;
      }
      if (isResolved && c.updated_at) {
        const resolvedKey = c.updated_at.split("T")[0];
        if (chartMap.has(resolvedKey)) {
          chartMap.get(resolvedKey)!.resolved++;
        }
      }

      return {
        ...c,
        isOverdue,
        slaDeadline: deadline.toISOString(),
      };
    });

    const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;
    const avgResolutionHours =
      durations.length > 0 ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : 0;

    // Needs attention: overdue first, then unresolved critical/high, then oldest pending
    const needsAttention = complaintsWithSla
      .filter((c) => c.status !== "resolved" && (c.isOverdue || c.priority === "critical" || c.priority === "high" || c.status === "pending"))
      .sort((a, b) => {
        // Overdue first
        if (a.isOverdue && !b.isOverdue) return -1;
        if (!a.isOverdue && b.isOverdue) return 1;

        // Then priority weight
        const weight: Record<string, number> = { critical: 4, high: 3, medium: 2, low: 1 };
        const bPriority = b.priority || "medium";
        const aPriority = a.priority || "medium";
        const wDiff = (weight[bPriority] || 2) - (weight[aPriority] || 2);
        if (wDiff !== 0) return wDiff;

        // Oldest first
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      })
      .slice(0, 8);

    // Recent complaints: first 6 sorted by created_at DESC
    const recentComplaints = complaintsWithSla.slice(0, 6);

    const chartData = Array.from(chartMap.values());

    return apiSuccess({
      kpis: {
        total,
        pending,
        inProgress,
        resolved,
        resolutionRate,
        avgResolutionHours,
        criticalCount,
        slaBreachedCount,
      },
      needsAttention,
      recentComplaints,
      chartData,
    }, 200, {
      headers: { "Cache-Control": "private, max-age=0, must-revalidate" },
    });
  } catch (err: unknown) {
    const authErr = apiGuard(err);
    if (authErr) return authErr;

    console.error("GET /api/admin/dashboard error:", err);
    return apiError("INTERNAL_ERROR", "Failed to load admin dashboard.", 500);
  }
}

