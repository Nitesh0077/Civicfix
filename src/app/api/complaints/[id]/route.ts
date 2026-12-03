import { requireUser, apiGuard } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { updateComplaintCitizenSchema } from "@/lib/validations/complaint.schema";
import { apiSuccess, apiError } from "@/lib/api/response";
import type { Database, ComplaintStatus, ComplaintCategory } from "@/types/database.types";

const COMPLAINT_DETAIL_SELECT =
  "id, user_id, description, image_url, latitude, longitude, address, category, ai_confidence, suggested_department, department_id, status, duplicate_of, created_at, updated_at, profiles(id, name, email, role, phone), departments(id, name)";

const COMPLAINT_ACTIVITY_SELECT =
  "id, complaint_id, actor_id, action, description, created_at, profiles(name, role)";

const COMPLAINT_UPDATED_SELECT =
  "id, user_id, description, image_url, latitude, longitude, address, category, ai_confidence, suggested_department, department_id, status, duplicate_of, created_at, updated_at, departments(id, name), profiles(id, name, email)";

/**
 * GET /api/complaints/[id]
 * Retrieves a single complaint and its activity history.
 * Citizens can only view their own complaint; admins can view any.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { profile } = await requireUser();

    if (!id || typeof id !== "string") {
      return apiError("INVALID_INPUT", "Complaint ID is required.", 400);
    }

    const admin = createAdminClient();
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    let complaint = null;

    if (isUUID) {
      const { data, error } = await admin
        .from("complaints")
        .select(COMPLAINT_DETAIL_SELECT)
        .eq("id", id)
        .maybeSingle();
      if (!error && data) complaint = data;
    } else {
      const clean = id.replace(/^CF-?/i, "").toLowerCase();
      if (clean.length >= 4) {
        const { data: all } = await admin.from("complaints").select(COMPLAINT_DETAIL_SELECT);
        complaint = all?.find((c) => c.id.toLowerCase().startsWith(clean)) || null;
      }
    }

    if (!complaint) {
      return apiError("NOT_FOUND", "Complaint not found.", 404);
    }

    // Authorization: citizens may only view their own complaint
    if (profile.role !== "admin" && complaint.user_id !== profile.id) {
      return apiError("FORBIDDEN", "You are not authorized to view this complaint.", 403);
    }

    // Fetch associated complaint activity with explicit columns using resolved UUID
    const { data: activities } = await admin
      .from("complaint_activity")
      .select(COMPLAINT_ACTIVITY_SELECT)
      .eq("complaint_id", complaint.id)
      .order("created_at", { ascending: true });

    return apiSuccess(
      {
        complaint,
        activities: activities || [],
      },
      200,
      {
        headers: { "Cache-Control": "private, max-age=0, must-revalidate" },
      }
    );
  } catch (err) {
    const authError = apiGuard(err);
    if (authError) return authError;

    console.error("Unhandled error in GET /api/complaints/[id]:", err);
    return apiError("INTERNAL_ERROR", "Failed to retrieve complaint.", 500);
  }
}

/**
 * PATCH /api/complaints/[id]
 * Updates complaint details.
 * Citizens can only update their own complaint and cannot change status, department, or priority.
 * Admins can update any complaint.
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { profile } = await requireUser();

    if (!id || typeof id !== "string") {
      return apiError("INVALID_INPUT", "Complaint ID is required.", 400);
    }

    let json: unknown;
    try {
      json = await request.json();
    } catch {
      return apiError("INVALID_JSON", "Request body must be valid JSON.", 400);
    }

    if (!json || typeof json !== "object") {
      return apiError("INVALID_INPUT", "Request body must be a valid JSON object.", 400);
    }

    const bodyRecord = json as Record<string, unknown>;

    // 1. Fetch current complaint state with explicit columns
    const admin = createAdminClient();
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    let currentComplaint = null;

    if (isUUID) {
      const { data, error: fetchError } = await admin
        .from("complaints")
        .select(COMPLAINT_DETAIL_SELECT)
        .eq("id", id)
        .maybeSingle();
      if (!fetchError && data) currentComplaint = data;
    } else {
      const clean = id.replace(/^CF-?/i, "").toLowerCase();
      if (clean.length >= 4) {
        const { data: all } = await admin.from("complaints").select(COMPLAINT_DETAIL_SELECT);
        currentComplaint = all?.find((c) => c.id.toLowerCase().startsWith(clean)) || null;
      }
    }

    if (!currentComplaint) {
      return apiError("NOT_FOUND", "Complaint not found.", 404);
    }

    const targetId = currentComplaint.id;

    // 2. Ownership check: citizens may only touch their own complaint
    if (profile.role !== "admin" && currentComplaint.user_id !== profile.id) {
      return apiError("FORBIDDEN", "You are not authorized to modify this complaint.", 403);
    }

    // 3. Citizen guard: citizens cannot change status, department, or priority
    if (profile.role !== "admin") {
      if (
        "status" in bodyRecord ||
        "department" in bodyRecord ||
        "department_id" in bodyRecord ||
        "priority" in bodyRecord
      ) {
        return apiError(
          "FORBIDDEN",
          "Citizens are not permitted to change complaint status, department, or priority.",
          403
        );
      }

      const parseResult = updateComplaintCitizenSchema.safeParse(json);
      if (!parseResult.success) {
        const msg = parseResult.error.issues[0]?.message || "Invalid update data.";
        return apiError("INVALID_INPUT", msg, 400);
      }

      const { data: updatedComplaint, error: updateError } = await admin
        .from("complaints")
        .update(parseResult.data)
        .eq("id", targetId)
        .select(COMPLAINT_UPDATED_SELECT)
        .single();

      if (updateError || !updatedComplaint) {
        console.error("Complaint update error:", updateError?.message);
        return apiError("INTERNAL_ERROR", "Failed to update complaint.", 500);
      }

      return apiSuccess(updatedComplaint);
    }

    // Admin updates
    type ComplaintUpdate = Database["public"]["Tables"]["complaints"]["Update"];
    const updates: ComplaintUpdate = {};
    const ALLOWED_STATUSES: ComplaintStatus[] = ["pending", "in_progress", "resolved"];
    const ALLOWED_CATEGORIES: ComplaintCategory[] = [
      "road_potholes",
      "garbage",
      "street_lights",
      "water",
      "drainage",
      "other",
    ];
    if ("status" in bodyRecord && typeof bodyRecord.status === "string") {
      if (!ALLOWED_STATUSES.includes(bodyRecord.status as ComplaintStatus)) {
        return apiError("INVALID_INPUT", "Invalid status value.", 400);
      }
      updates.status = bodyRecord.status as ComplaintStatus;
    }
    if ("department_id" in bodyRecord) {
      updates.department_id =
        typeof bodyRecord.department_id === "string" ? bodyRecord.department_id : null;
    }
    if ("description" in bodyRecord && typeof bodyRecord.description === "string") {
      updates.description = bodyRecord.description;
    }
    if ("category" in bodyRecord && typeof bodyRecord.category === "string") {
      if (!ALLOWED_CATEGORIES.includes(bodyRecord.category as ComplaintCategory)) {
        return apiError("INVALID_INPUT", "Invalid category value.", 400);
      }
      updates.category = bodyRecord.category as ComplaintCategory;
    }
    if ("address" in bodyRecord) {
      updates.address =
        typeof bodyRecord.address === "string" ? bodyRecord.address : null;
    }

    if (Object.keys(updates).length === 0) {
      return apiSuccess(currentComplaint);
    }

    const { data: updatedComplaint, error: updateError } = await admin
      .from("complaints")
      .update(updates)
      .eq("id", targetId)
      .select(COMPLAINT_UPDATED_SELECT)
      .single();

    if (updateError || !updatedComplaint) {
      console.error("Admin complaint update error:", updateError?.message);
      return apiError("INTERNAL_ERROR", "Failed to update complaint.", 500);
    }

    return apiSuccess(updatedComplaint);
  } catch (err) {
    const authError = apiGuard(err);
    if (authError) return authError;

    console.error("Unhandled error in PATCH /api/complaints/[id]:", err);
    return apiError("INTERNAL_ERROR", "Failed to update complaint.", 500);
  }
}
