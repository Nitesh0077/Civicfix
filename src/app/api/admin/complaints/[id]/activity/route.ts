import { NextResponse } from "next/server";
import { requireAdmin, apiGuard } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { apiSuccess, apiError } from "@/lib/api/response";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/admin/complaints/[id]/activity
 * Returns audit trail of actions taken on this complaint.
 */
export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    await requireAdmin();
    const admin = createAdminClient();

    const { data: activities, error } = await admin
      .from("complaint_activity")
      .select("id, complaint_id, actor_id, action, description, created_at, profiles(id, name, role)")
      .eq("complaint_id", id)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Fetch complaint activity error:", error.message);
      return apiError("INTERNAL_ERROR", "Failed to retrieve activity history.", 500);
    }

    interface ActivityRow {
      id: string;
      complaint_id: string;
      actor_id?: string | null;
      action: string;
      description?: string | null;
      created_at: string;
      profiles?: { id: string; name?: string | null; role?: string | null } | null;
    }

    const formatted = ((activities || []) as unknown as ActivityRow[]).map((a) => ({
      id: a.id,
      action: a.action,
      description: a.description || "",
      actor: a.profiles?.name || "Admin Officer",
      actorRole: a.profiles?.role || "admin",
      createdAt: a.created_at,
    }));

    return apiSuccess(formatted, 200, {
      headers: { "Cache-Control": "private, max-age=0, must-revalidate" },
    });
  } catch (err: unknown) {
    const authErr = apiGuard(err);
    if (authErr) return authErr;

    console.error("GET /api/admin/complaints/[id]/activity error:", err);
    return apiError("INTERNAL_ERROR", "Failed to retrieve complaint activity.", 500);
  }
}

