import { NextResponse } from "next/server";
import { requireUser, apiGuard } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { apiSuccess, apiError } from "@/lib/api/response";

export async function POST(request: Request) {
  try {
    const { profile } = await requireUser();
    const admin = createAdminClient();

    const { error, count } = await admin
      .from("notifications")
      .update({ read: true }, { count: "exact" })
      .eq("user_id", profile.id)
      .eq("read", false);

    if (error) {
      console.error("POST /api/notifications/read-all error:", error.message);
      return apiError("INTERNAL_ERROR", "Failed to mark notifications as read.", 500);
    }

    return apiSuccess({ markedCount: count ?? 0 });
  } catch (err: unknown) {
    const authError = apiGuard(err);
    if (authError) return authError;

    console.error("POST /api/notifications/read-all exception:", err);
    return apiError("INTERNAL_ERROR", "Failed to mark notifications as read.", 500);
  }
}

