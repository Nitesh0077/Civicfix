import { requireUser, apiGuard } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { reverseGeocode } from "@/lib/location/geocoding";
import { classifyComplaint } from "@/lib/ai/classifyComplaint";
import { createComplaintSchema } from "@/lib/validations/complaint.schema";
import { apiSuccess, apiError } from "@/lib/api/response";
import { notifyAdmins, createNotification, formatTicketId } from "@/lib/notifications-server";
import { formatCategoryLabel } from "@/lib/complaints-adapter";
import type { ComplaintCategory } from "@/types/database.types";

const COMPLAINT_PUBLIC_SELECT =
  "id, user_id, description, image_url, latitude, longitude, address, category, ai_confidence, suggested_department, department_id, status, duplicate_of, created_at, updated_at, departments(id, name), profiles(id, name, email, phone)";

/**
 * GET /api/complaints
 * Returns complaints from Supabase.
 * Citizens get only their own complaints (user_id = profile.id).
 * Admins get all complaints.
 */
export async function GET(request: Request) {
  try {
    const { profile } = await requireUser();
    const admin = createAdminClient();

    let query = admin
      .from("complaints")
      .select(COMPLAINT_PUBLIC_SELECT)
      .order("created_at", { ascending: false });

    // Enforce row-level ownership: citizens only see their own complaints
    if (profile.role !== "admin") {
      query = query.eq("user_id", profile.id);
    }

    const { searchParams } = new URL(request.url);
    const parseOptPosInt = (val: string | null) => {
      if (!val) return undefined;
      const n = Number.parseInt(val, 10);
      return Number.isFinite(n) && n > 0 ? n : undefined;
    };
    const limit = parseOptPosInt(searchParams.get("limit"));
    const offsetRaw = searchParams.get("offset");
    const offsetParsed = offsetRaw ? Number.parseInt(offsetRaw, 10) : undefined;
    const offset = offsetParsed !== undefined && Number.isFinite(offsetParsed) && offsetParsed >= 0 ? offsetParsed : undefined;
    const page = parseOptPosInt(searchParams.get("page"));

    if (page && page > 0 && limit && limit > 0) {
      const from = (page - 1) * limit;
      const to = from + limit - 1;
      query = query.range(from, to);
    } else if (limit && limit > 0) {
      if (offset !== undefined && offset > 0) {
        query = query.range(offset, offset + limit - 1);
      } else {
        query = query.limit(limit);
      }
    } else if (offset !== undefined && offset > 0) {
      query = query.range(offset, offset + 49);
    }

    const { data: complaints, error } = await query;

    if (error) {
      console.error("Error fetching complaints from Supabase:", error.message);
      return apiError("INTERNAL_ERROR", "Unable to retrieve complaints at this time.", 500);
    }

    return apiSuccess(complaints || [], 200, {
      headers: { "Cache-Control": "private, max-age=0, must-revalidate" },
    });
  } catch (err) {
    const authError = apiGuard(err);
    if (authError) return authError;

    console.error("Unhandled error in GET /api/complaints:", err);
    return apiError("INTERNAL_ERROR", "Unable to retrieve complaints at this time.", 500);
  }
}

/**
 * POST /api/complaints
 * Creates a new complaint in Supabase.
 * Requires a signed-in user; anonymous or default fallback submissions are disallowed.
 */
export async function POST(request: Request) {
  try {
    const { profile } = await requireUser();

    let json: unknown;
    try {
      json = await request.json();
    } catch {
      return apiError("INVALID_JSON", "Request body must be valid JSON.", 400);
    }

    const parseResult = createComplaintSchema.safeParse(json);
    if (!parseResult.success) {
      const firstError = parseResult.error.issues[0]?.message || "Invalid input data.";
      return apiError("INVALID_INPUT", firstError, 400);
    }

    const {
      description,
      category,
      latitude,
      longitude,
      address,
      image_url,
      images,
      severity,
      additionalInformation,
      duplicate_of,
    } = parseResult.data;

    const fullDescription =
      additionalInformation && additionalInformation.trim()
        ? `${description.trim()}\n\nAdditional details: ${additionalInformation.trim()}`
        : description.trim();
    const effectiveImageUrl = image_url || (images && images[0]) || null;

    // 1. Resolve human-readable address if missing
    let resolvedAddress: string | null = address || null;
    if (!resolvedAddress) {
      try {
        resolvedAddress = await reverseGeocode(latitude, longitude);
      } catch {
        resolvedAddress = null;
      }
    }

    // 2. Perform AI classification
    let effectiveCategory: ComplaintCategory = "other";
    let aiConfidence = 0;
    let suggestedDept = "Other";

    try {
      const aiResult = await classifyComplaint(description);
      effectiveCategory = aiResult.category;
      aiConfidence = aiResult.confidence;
      suggestedDept = aiResult.suggestedDepartment;
    } catch {
      effectiveCategory = "other";
      aiConfidence = 0;
      suggestedDept = "Other";
    }

    if (category) {
      effectiveCategory = category;
    }

    const admin = createAdminClient();

    // 3. Resolve department_id
    let departmentId: string | null = null;
    const { data: deptRow } = await admin
      .from("departments")
      .select("id")
      .ilike("name", `%${suggestedDept}%`)
      .limit(1)
      .maybeSingle();

    if (deptRow) {
      departmentId = deptRow.id;
    }

    // 4. Insert complaint into Supabase directly under authenticated user's profile ID
    const { data: newComplaint, error: insertError } = await admin
      .from("complaints")
      .insert({
        user_id: profile.id,
        description: fullDescription,
        category: effectiveCategory,
        latitude,
        longitude,
        address: resolvedAddress,
        image_url: effectiveImageUrl,
        ai_confidence: aiConfidence,
        suggested_department: suggestedDept,
        department_id: departmentId,
        status: "pending",
        duplicate_of: duplicate_of || null,
      })
      .select(COMPLAINT_PUBLIC_SELECT)
      .single();

    if (insertError || !newComplaint) {
      console.error("Complaint insert error:", insertError?.message);
      return apiError("INTERNAL_ERROR", `Failed to save complaint to database: ${insertError?.message || "Unknown error"}`, 500);
    }

    // 5. Record activity: "Complaint created" (+ initial citizen urgency if non-default)
    try {
      await admin.from("complaint_activity").insert({
        complaint_id: newComplaint.id,
        actor_id: profile.id,
        action: "Complaint created",
        description: `Reported under category: ${effectiveCategory}. Assigned to: ${suggestedDept}.`,
      });
      if (severity && severity !== "medium") {
        await admin.from("complaint_activity").insert({
          complaint_id: newComplaint.id,
          actor_id: profile.id,
          action: "Priority changed",
          description: `Initial severity set to ${severity} by reporter.`,
        });
      }
    } catch {
      // Activity insert error suppressed for noise reduction
    }

    // 6. Broadcast notification to all admins and notify citizen
    try {
      const ticketId = formatTicketId(newComplaint.id);
      const catLabel = formatCategoryLabel(effectiveCategory);

      // Notify citizen who reported the issue
      await createNotification(admin, {
        userId: profile.id,
        complaintId: newComplaint.id,
        type: "complaint_submitted",
        title: "Complaint Registered",
        body: `Your complaint ${ticketId} (${catLabel}) has been registered and is pending review.`,
      });

      // Broadcast to admins
      await notifyAdmins(admin, {
        complaintId: newComplaint.id,
        type: "complaint_submitted",
        title: "New Complaint Submitted",
        body: `New ${catLabel} complaint ${ticketId} submitted at ${resolvedAddress || "Location on file"}.`,
      });
    } catch {
      // Notification errors non-blocking
    }

    return apiSuccess(newComplaint, 201);
  } catch (err) {
    const authError = apiGuard(err);
    if (authError) return authError;

    console.error("Unhandled error in POST /api/complaints:", err);
    return apiError("INTERNAL_ERROR", "Failed to create complaint. Please try again.", 500);
  }
}
