import { NextResponse } from "next/server";
import { requireAdmin, apiGuard } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { apiSuccess, apiError } from "@/lib/api/response";
import { notifyComplaintOwner, formatTicketId } from "@/lib/notifications-server";
import type { ComplaintStatus, ComplaintPriority } from "@/types/database.types";

/**
 * PATCH /api/admin/complaints/bulk
 * Performs batch updates on multiple complaints (status, department, or priority)
 * and records activity history for each.
 */
export async function PATCH(request: Request) {
  try {
    const { profile } = await requireAdmin();
    const admin = createAdminClient();

    let json: unknown;
    try {
      json = await request.json();
    } catch {
      return apiError("INVALID_JSON", "Request body must be valid JSON.", 400);
    }

    if (!json || typeof json !== "object") {
      return apiError("INVALID_INPUT", "Invalid payload.", 400);
    }

    const { complaintIds, action, value } = json as {
      complaintIds?: string[];
      action?: "status" | "assign_department" | "priority";
      value?: string;
    };

    if (!Array.isArray(complaintIds) || complaintIds.length === 0) {
      return apiError("INVALID_INPUT", "Must provide an array of complaint IDs.", 400);
    }

    if (!action || !value) {
      return apiError("INVALID_INPUT", "Action and value are required.", 400);
    }

    let successCount = 0;
    let failedCount = 0;

    for (const id of complaintIds) {
      try {
        if (action === "status") {
          const newStatus = value as ComplaintStatus;
          const { error: updErr } = await admin
            .from("complaints")
            .update({ status: newStatus })
            .eq("id", id);

          if (updErr) {
            failedCount++;
            continue;
          }

          await admin.from("complaint_activity").insert({
            complaint_id: id,
            actor_id: profile.id,
            action: newStatus === "resolved" ? "Complaint resolved" : "Status changed",
            description: `Batch update: status changed to ${newStatus} by ${profile.name || "Admin"}.`,
          });

          // Notify complaint owner
          const readableStatus =
            newStatus === "in_progress"
              ? "In Progress"
              : newStatus === "resolved"
              ? "Resolved"
              : "Pending";
          notifyComplaintOwner(admin, id, {
            type: newStatus === "resolved" ? "complaint_resolved" : "status_updated",
            title: "Complaint Status Updated",
            body: `Your complaint ${formatTicketId(id)} is now ${readableStatus}.`,
          }).catch(() => {});

          successCount++;
        } else if (action === "assign_department") {
          let targetDeptId: string | null = null;
          let deptName = "Unassigned";

          if (value !== "unassigned") {
            const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
            if (isUUID) {
              targetDeptId = value;
              const { data: d } = await admin.from("departments").select("name").eq("id", value).maybeSingle();
              if (d) deptName = d.name;
            } else {
              const { data: d } = await admin.from("departments").select("id, name").ilike("name", value).maybeSingle();
              if (d) {
                targetDeptId = d.id;
                deptName = d.name;
              }
            }
          }

          const { error: updErr } = await admin
            .from("complaints")
            .update({ department_id: targetDeptId })
            .eq("id", id);

          if (updErr) {
            failedCount++;
            continue;
          }

          await admin.from("complaint_activity").insert({
            complaint_id: id,
            actor_id: profile.id,
            action: "Department assigned",
            description: `Batch update: assigned to ${deptName} department by ${profile.name || "Admin"}.`,
          });

          // Notify complaint owner
          notifyComplaintOwner(admin, id, {
            type: "complaint_assigned",
            title: "Department Assigned",
            body: `Your complaint ${formatTicketId(id)} has been assigned to the ${deptName} department.`,
          }).catch(() => {});

          successCount++;
        } else if (action === "priority") {
          const newPriority = value.toLowerCase() as ComplaintPriority;
          if (!["low", "medium", "high", "critical"].includes(newPriority)) {
            failedCount++;
            continue;
          }
          const { data: existingRow } = await admin
            .from("complaints")
            .select("id")
            .eq("id", id)
            .maybeSingle();
          if (!existingRow) {
            failedCount++;
            continue;
          }
          // Note: complaints.priority is derived from activity trail until schema column is migrated
          const { error: actErr } = await admin.from("complaint_activity").insert({
            complaint_id: id,
            actor_id: profile.id,
            action: "Priority changed",
            description: `Batch update: priority changed to ${newPriority} by ${profile.name || "Admin"}.`,
          });
          if (actErr) {
            failedCount++;
            continue;
          }
          successCount++;
        }
      } catch (loopErr) {
        console.error(`Error updating complaint ${id}:`, loopErr);
        failedCount++;
      }
    }

    return apiSuccess({
      updatedCount: successCount,
      failedCount,
      message: `Successfully updated ${successCount} complaint${successCount === 1 ? "" : "s"}${
        failedCount > 0 ? ` (${failedCount} failed)` : ""
      }.`,
    });
  } catch (err: unknown) {
    const authErr = apiGuard(err);
    if (authErr) return authErr;

    console.error("PATCH /api/admin/complaints/bulk error:", err);
    return apiError("INTERNAL_ERROR", "Failed to perform bulk update.", 500);
  }
}

