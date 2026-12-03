import { NextResponse } from "next/server";
import { requireUser, apiGuard } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { apiSuccess, apiError } from "@/lib/api/response";
import { formatRelativeTime } from "@/lib/date";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    if (!isUUID) {
      return apiError("INVALID_INPUT", "Invalid notification ID.", 400);
    }

    const { profile } = await requireUser();
    const admin = createAdminClient();

    // Mark single notification as read, ensuring it belongs to current profile
    const { data: updated, error } = await admin
      .from("notifications")
      .update({ read: true })
      .eq("id", id)
      .eq("user_id", profile.id)
      .select("id, user_id, type, title, body, complaint_id, read, created_at")
      .maybeSingle();

    if (error) {
      console.error("PATCH /api/notifications/[id] error:", error.message);
      return apiError("INTERNAL_ERROR", "Failed to update notification.", 500);
    }

    if (!updated) {
      return apiError("NOT_FOUND", "Notification not found or access denied.", 404);
    }

    const formatted = {
      id: updated.id,
      type: updated.type,
      title: updated.title,
      body: updated.body,
      message: updated.body,
      complaint_id: updated.complaint_id,
      complaintId: updated.complaint_id,
      read: updated.read,
      isRead: updated.read,
      created_at: updated.created_at,
      createdAt: formatRelativeTime(updated.created_at),
    };

    return apiSuccess(formatted);
  } catch (err: unknown) {
    const authError = apiGuard(err);
    if (authError) return authError;

    console.error("PATCH /api/notifications/[id] exception:", err);
    return apiError("INTERNAL_ERROR", "Failed to update notification.", 500);
  }
}

