import { NextResponse } from "next/server";
import { requireUser, apiGuard } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { apiSuccess, apiError } from "@/lib/api/response";
import { formatRelativeTime } from "@/lib/date";

export async function GET(request: Request) {
  try {
    const { profile } = await requireUser();
    const admin = createAdminClient();

    const { searchParams } = new URL(request.url);
    const rawPage = Number.parseInt(searchParams.get("page") || "1", 10);
    const rawPageSize = Number.parseInt(searchParams.get("pageSize") || "20", 10);
    const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
    const pageSize = Math.min(50, Number.isFinite(rawPageSize) && rawPage > 0 ? rawPageSize : 20);
    const unreadOnly = searchParams.get("unreadOnly") === "true";
    const offset = (page - 1) * pageSize;

    // 1. Fetch paginated notifications for this user
    let query = admin
      .from("notifications")
      .select("id, user_id, type, title, body, complaint_id, read, created_at", { count: "exact" })
      .eq("user_id", profile.id)
      .order("created_at", { ascending: false });

    if (unreadOnly) {
      query = query.eq("read", false);
    }

    const { data: items, count, error } = await query.range(offset, offset + pageSize - 1);

    if (error) {
      console.error("GET /api/notifications error:", error.message);
      return apiError("INTERNAL_ERROR", "Failed to retrieve notifications.", 500);
    }

    // 2. Fetch total unread count for user
    const { count: unreadCount, error: unreadErr } = await admin
      .from("notifications")
      .select("*", { count: "exact", head: true })
      .eq("user_id", profile.id)
      .eq("read", false);

    if (unreadErr) {
      console.warn("Error fetching unread count:", unreadErr.message);
    }

    const totalItems = count ?? 0;
    const totalPages = Math.ceil(totalItems / pageSize);

    const formatted = (items || []).map((n) => ({
      id: n.id,
      type: n.type,
      title: n.title,
      body: n.body,
      message: n.body,
      complaint_id: n.complaint_id,
      complaintId: n.complaint_id,
      read: n.read,
      isRead: n.read,
      created_at: n.created_at,
      createdAt: formatRelativeTime(n.created_at),
    }));

    return apiSuccess({
      items: formatted,
      unreadCount: unreadCount ?? 0,
      pagination: {
        page,
        pageSize,
        totalItems,
        totalPages,
      },
    }, 200, {
      headers: { "Cache-Control": "private, max-age=0, must-revalidate" },
    });
  } catch (err: unknown) {
    const authError = apiGuard(err);
    if (authError) return authError;

    console.error("GET /api/notifications exception:", err);
    return apiError("INTERNAL_ERROR", "Failed to retrieve notifications.", 500);
  }
}

