import { requireAdmin, apiGuard } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { apiSuccess, apiError } from "@/lib/api/response";
import type { ComplaintStatus, ComplaintCategory, ComplaintPriority } from "@/types/database.types";

const COMPLAINT_ADMIN_SELECT =
  "id, user_id, description, image_url, latitude, longitude, address, category, ai_confidence, suggested_department, department_id, status, duplicate_of, created_at, updated_at, profiles(id, name, email, phone), departments(id, name)";

/**
 * GET /api/admin/complaints
 * Server-side filtered, sorted, and paginated complaints list with KPI counts.
 */
export async function GET(request: Request) {
  try {
    await requireAdmin();

    const { searchParams } = new URL(request.url);
    const rawPage = Number.parseInt(searchParams.get("page") || "1", 10);
    const rawPageSize = Number.parseInt(searchParams.get("pageSize") || "20", 10);
    const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
    const pageSize = Number.isFinite(rawPageSize) && rawPageSize > 0 ? Math.min(100, rawPageSize) : 20;
    const returnAll = searchParams.get("all") === "true";

    const status = searchParams.get("status");
    const category = searchParams.get("category");
    const departmentParam = searchParams.get("department_id") || searchParams.get("department");
    const priority = searchParams.get("priority") || searchParams.get("severity");
    const search = searchParams.get("search");
    const sort = searchParams.get("sort") || "newest";

    const admin = createAdminClient();

    // 1. Fetch KPI counts across all complaints in DB
    const { data: allStats, error: statsError } = await admin
      .from("complaints")
      .select("id, status");

    if (statsError) {
      console.error("Failed to query stats:", statsError.message);
    }

    const statRows = allStats || [];
    const stats = {
      total: statRows.length,
      pending: statRows.filter((r) => r.status === "pending").length,
      inProgress: statRows.filter((r) => r.status === "in_progress").length,
      resolved: statRows.filter((r) => r.status === "resolved").length,
    };

    // 2. Build filtered query
    let query = admin
      .from("complaints")
      .select(COMPLAINT_ADMIN_SELECT, { count: "exact" });

    // Status filter
    if (status && status !== "all") {
      query = query.eq("status", status as ComplaintStatus);
    }

    // Category filter
    if (category && category !== "all") {
      query = query.eq("category", category as ComplaintCategory);
    }

    // Department filter
    if (departmentParam && departmentParam !== "all") {
      if (departmentParam === "unassigned") {
        query = query.is("department_id", null);
      } else {
        const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(departmentParam);
        if (isUUID) {
          query = query.eq("department_id", departmentParam);
        } else {
          // Find department by name
          const { data: dept } = await admin
            .from("departments")
            .select("id")
            .ilike("name", departmentParam)
            .maybeSingle();

          if (dept) {
            query = query.eq("department_id", dept.id);
          } else {
            return apiSuccess(
              {
                items: [],
                pagination: { page, pageSize, totalItems: 0, totalPages: 1 },
                stats,
              },
              200,
              { headers: { "Cache-Control": "private, max-age=0, must-revalidate" } }
            );
          }
        }
      }
    }

    // Search filter - escape PostgREST special characters and safely match UUID id
    if (search && search.trim()) {
      const raw = search.trim();
      const escaped = raw.replace(/[%_\\,()]/g, (ch) => (ch === "," || ch === "(" || ch === ")" ? "" : `\\${ch}`)).trim();
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(raw);
      if (isUUID) {
        query = query.or(`id.eq.${raw},description.ilike.%${escaped}%,address.ilike.%${escaped}%`);
      } else if (escaped) {
        query = query.or(`description.ilike.%${escaped}%,address.ilike.%${escaped}%`);
      }
    }

    // Sort
    if (sort === "oldest") {
      query = query.order("created_at", { ascending: true });
    } else if (sort === "recently_updated") {
      query = query.order("updated_at", { ascending: false });
    } else {
      // Default newest
      query = query.order("created_at", { ascending: false });
    }

    const filterPriority = priority && priority !== "all" ? (priority.toLowerCase() as ComplaintPriority) : null;

    // Pagination (defer slicing if priority filter is active since priority is derived from activity)
    if (!returnAll && !filterPriority) {
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;
      query = query.range(from, to);
    }

    const { data, count, error } = await query;

    if (error) {
      console.error("Admin complaints query error:", error.message);
      return apiError("INTERNAL_ERROR", "Failed to retrieve complaints.", 500);
    }

    const rows = data || [];
    const rowIds = rows.map((r) => r.id);
    const priorityMap = new Map<string, ComplaintPriority>();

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
          priorityMap.set(act.complaint_id, match[1].toLowerCase() as ComplaintPriority);
        }
      }
    }

    let mappedItems = rows.map((item) => ({
      ...item,
      priority:
        ((item as Record<string, unknown>).priority as ComplaintPriority | undefined) ||
        priorityMap.get(item.id) ||
        "medium",
    }));

    let totalItems = count || 0;
    if (filterPriority) {
      mappedItems = mappedItems.filter((item) => item.priority === filterPriority);
      totalItems = mappedItems.length;
      if (!returnAll) {
        const from = (page - 1) * pageSize;
        mappedItems = mappedItems.slice(from, from + pageSize);
      }
    }

    const totalPages = returnAll ? 1 : Math.max(1, Math.ceil(totalItems / pageSize));

    return apiSuccess(
      {
        items: mappedItems,
        pagination: {
          page,
          pageSize,
          totalItems,
          totalPages,
        },
        stats,
      },
      200,
      {
        headers: { "Cache-Control": "private, max-age=0, must-revalidate" },
      }
    );
  } catch (err: unknown) {
    const authError = apiGuard(err);
    if (authError) return authError;

    console.error("Unhandled error in GET /api/admin/complaints:", err);
    return apiError("INTERNAL_ERROR", "Failed to retrieve admin complaints.", 500);
  }
}
