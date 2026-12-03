import { requireAdmin, apiGuard } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { apiSuccess, apiError } from "@/lib/api/response";
import { createNotification, formatTicketId } from "@/lib/notifications-server";
import type { Database, ComplaintStatus, ComplaintPriority } from "@/types/database.types";

const COMPLAINT_FETCH_SELECT =
  "id, user_id, description, image_url, latitude, longitude, address, category, ai_confidence, suggested_department, department_id, status, duplicate_of, created_at, updated_at, profiles(id, name, email, phone), departments(id, name)";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/admin/complaints/[id]
 * Returns full administrative detail of a complaint including profile, department, and activity history.
 */
export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    await requireAdmin();
    const admin = createAdminClient();

    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    let complaint = null;

    if (isUUID) {
      const { data, error } = await admin
        .from("complaints")
        .select(COMPLAINT_FETCH_SELECT)
        .eq("id", id)
        .maybeSingle();
      if (!error && data) complaint = data;
    } else {
      const clean = id.replace(/^CF-?/i, "").toLowerCase();
      if (clean.length >= 4) {
        const { data: all } = await admin.from("complaints").select(COMPLAINT_FETCH_SELECT);
        complaint = all?.find((c) => c.id.toLowerCase().startsWith(clean)) || null;
      }
    }

    if (!complaint) {
      return apiError("NOT_FOUND", "Complaint not found.", 404);
    }

    // Fetch activity history using the resolved UUID complaint.id
    const { data: activity } = await admin
      .from("complaint_activity")
      .select("id, complaint_id, actor_id, action, description, created_at, profiles(id, name, role)")
      .eq("complaint_id", complaint.id)
      .order("created_at", { ascending: false });

    const latestPriorityChange = (activity || []).find((a) => a.action === "Priority changed");
    const parsedPriorityMatch = latestPriorityChange?.description?.match(
      /to\s+(low|medium|high|critical)\b/i
    );
    const derivedPriority = parsedPriorityMatch
      ? parsedPriorityMatch[1].toLowerCase()
      : undefined;

    const mappedComplaint = {
      ...complaint,
      priority:
        ((complaint as Record<string, unknown>).priority as string | undefined) ||
        derivedPriority ||
        "medium",
    };

    return apiSuccess(
      {
        complaint: mappedComplaint,
        activity: activity || [],
      },
      200,
      {
        headers: { "Cache-Control": "private, max-age=0, must-revalidate" },
      }
    );
  } catch (err: unknown) {
    const authError = apiGuard(err);
    if (authError) return authError;

    console.error("GET /api/admin/complaints/[id] error:", err);
    return apiError("INTERNAL_ERROR", "Failed to retrieve complaint detail.", 500);
  }
}

/**
 * PATCH /api/admin/complaints/[id]
 * Updates status, department, and/or priority, and records audit trail in complaint_activity.
 */
export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const { profile } = await requireAdmin();

    let json: unknown;
    try {
      json = await request.json();
    } catch {
      return apiError("INVALID_JSON", "Request body must be valid JSON.", 400);
    }

    if (!json || typeof json !== "object") {
      return apiError("INVALID_INPUT", "Invalid payload.", 400);
    }

    const body = json as Record<string, unknown>;
    const admin = createAdminClient();

    // 1. Fetch current complaint state to determine changes
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    let currentComplaint = null;

    if (isUUID) {
      const { data, error: fetchError } = await admin
        .from("complaints")
        .select(COMPLAINT_FETCH_SELECT)
        .eq("id", id)
        .maybeSingle();
      if (!fetchError && data) currentComplaint = data;
    } else {
      const clean = id.replace(/^CF-?/i, "").toLowerCase();
      if (clean.length >= 4) {
        const { data: all } = await admin.from("complaints").select(COMPLAINT_FETCH_SELECT);
        currentComplaint = all?.find((c) => c.id.toLowerCase().startsWith(clean)) || null;
      }
    }

    if (!currentComplaint) {
      return apiError("NOT_FOUND", "Complaint not found.", 404);
    }

    const targetId = currentComplaint.id;

    type ComplaintUpdate = Database["public"]["Tables"]["complaints"]["Update"];
    const updates: ComplaintUpdate = {};
    const activitiesToLog: { action: string; description: string }[] = [];

    // A. Status update
    const ALLOWED_STATUSES: ComplaintStatus[] = ["pending", "in_progress", "resolved"];
    const newStatus = body.status as ComplaintStatus | undefined;
    if (newStatus !== undefined) {
      if (!ALLOWED_STATUSES.includes(newStatus)) {
        return apiError("INVALID_INPUT", "Invalid status value.", 400);
      }
      if (newStatus !== currentComplaint.status) {
        updates.status = newStatus;
        const resolutionNote = typeof body.resolution_note === "string" ? body.resolution_note.trim() : "";
        const actionName =
          newStatus === "resolved"
            ? "Complaint resolved"
            : newStatus === "in_progress"
            ? "Investigation in progress"
            : "Status changed";

        activitiesToLog.push({
          action: actionName,
          description:
            resolutionNote ||
            `Status changed from ${currentComplaint.status} to ${newStatus} by ${profile.name || "Admin"}.`,
        });
      }
    }

    // B. Department update (supports UUID or department name)
    let assignedDeptName: string | null = null;
    const deptInput = (body.department_id ?? body.department) as string | undefined;
    if (deptInput !== undefined) {
      let targetDeptId: string | null = null;
      let targetDeptName = "Unassigned";

      if (deptInput && deptInput !== "unassigned") {
        const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(deptInput);
        if (isUUID) {
          targetDeptId = deptInput;
          const { data: d } = await admin.from("departments").select("name").eq("id", deptInput).maybeSingle();
          if (d) targetDeptName = d.name;
        } else {
          const { data: d } = await admin.from("departments").select("id, name").ilike("name", deptInput).maybeSingle();
          if (d) {
            targetDeptId = d.id;
            targetDeptName = d.name;
          }
        }
      }

      if (targetDeptId !== currentComplaint.department_id) {
        updates.department_id = targetDeptId;
        assignedDeptName = targetDeptName;
        activitiesToLog.push({
          action: "Department assigned",
          description: `Assigned to ${targetDeptName} department by ${profile.name || "Admin"}.`,
        });
      }
    }

    // C. Priority update (audit trail logged; priority column is virtual/defaults to medium)
    const ALLOWED_PRIORITIES: ComplaintPriority[] = ["low", "medium", "high", "critical"];
    const rawNewPriority = (body.priority ?? body.severity) as string | undefined;
    const newPriority = rawNewPriority?.toLowerCase() as ComplaintPriority | undefined;
    if (newPriority !== undefined && !ALLOWED_PRIORITIES.includes(newPriority)) {
      return apiError("INVALID_INPUT", "Invalid priority value.", 400);
    }

    const { data: latestPrioRow } = await admin
      .from("complaint_activity")
      .select("description")
      .eq("complaint_id", targetId)
      .eq("action", "Priority changed")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    const parsedPrevPrio = latestPrioRow?.description?.match(/to\s+(low|medium|high|critical)\b/i)?.[1]?.toLowerCase();
    const currentPriority = (
      ((currentComplaint as Record<string, unknown>).priority as string | undefined) ||
      parsedPrevPrio ||
      "medium"
    ) as ComplaintPriority;

    if (newPriority && newPriority !== currentPriority) {
      activitiesToLog.push({
        action: "Priority changed",
        description: `Priority updated from ${currentPriority} to ${newPriority} by ${profile.name || "Admin"}.`,
      });
    }

    if (Object.keys(updates).length === 0 && activitiesToLog.length === 0) {
      return apiSuccess({
        ...currentComplaint,
        priority: currentPriority,
      });
    }

    // 2. Apply DB updates only if column updates exist (avoid failing on empty .update({}))
    let updatedComplaint = currentComplaint;
    if (Object.keys(updates).length > 0) {
      const { data: updatedRow, error: updateError } = await admin
        .from("complaints")
        .update(updates)
        .eq("id", targetId)
        .select(COMPLAINT_FETCH_SELECT)
        .single();

      if (updateError || !updatedRow) {
        console.error("Admin complaint update error:", updateError?.message);
        return apiError("INTERNAL_ERROR", "Failed to update complaint in database.", 500);
      }
      updatedComplaint = updatedRow;
    }

    // 3. Write activity rows to complaint_activity
    for (const act of activitiesToLog) {
      await admin.from("complaint_activity").insert({
        complaint_id: targetId,
        actor_id: profile.id,
        action: act.action,
        description: act.description,
      });
    }

    // 4. Send database notification to complaint owner
    if (currentComplaint.user_id) {
      const ticketId = formatTicketId(targetId);

      if (newStatus && newStatus !== currentComplaint.status) {
        const readableStatus =
          newStatus === "in_progress"
            ? "In Progress"
            : newStatus === "resolved"
            ? "Resolved"
            : "Pending";

        await createNotification(admin, {
          userId: currentComplaint.user_id,
          complaintId: targetId,
          type: newStatus === "resolved" ? "complaint_resolved" : "status_updated",
          title: "Complaint Status Updated",
          body: `Your complaint ${ticketId} is now ${readableStatus}.`,
        });
      }

      if (assignedDeptName && updates.department_id !== undefined && updates.department_id !== currentComplaint.department_id) {
        await createNotification(admin, {
          userId: currentComplaint.user_id,
          complaintId: targetId,
          type: "complaint_assigned",
          title: "Department Assigned",
          body: `Your complaint ${ticketId} has been assigned to the ${assignedDeptName} department.`,
        });
      }
    }

    const finalComplaint = {
      ...updatedComplaint,
      priority: newPriority || (updatedComplaint as Record<string, unknown>).priority || "medium",
    };

    return apiSuccess(finalComplaint);
  } catch (err: unknown) {
    const authError = apiGuard(err);
    if (authError) return authError;

    console.error("PATCH /api/admin/complaints/[id] error:", err);
    return apiError("INTERNAL_ERROR", "Failed to update complaint.", 500);
  }
}
