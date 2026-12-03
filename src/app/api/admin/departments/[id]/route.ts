import { NextResponse } from "next/server";
import { requireAdmin, apiGuard } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { apiSuccess, apiError } from "@/lib/api/response";
import type { Database } from "@/types/database.types";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/admin/departments/[id]
 * Returns department details, complaints assigned to it, and resolution statistics.
 */
export async function GET(request: Request, { params }: RouteParams) {
  try {
    await requireAdmin();
    const { id } = await params;
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    if (!isUUID) {
      return apiError("INVALID_INPUT", "Invalid department ID.", 400);
    }
    const admin = createAdminClient();

    // 1. Fetch department by UUID
    const deptQuery = admin
      .from("departments")
      .select("id, name, description, status, head_name, contact_email, contact_phone, created_at")
      .eq("id", id);

    const { data: dept, error: deptError } = await deptQuery.single();

    if (deptError || !dept) {
      return apiError("NOT_FOUND", `Department "${id}" not found.`, 404);
    }

    // 2. Fetch complaints assigned to this department
    const { data: complaints, error: compError } = await admin
      .from("complaints")
      .select(
        "id, user_id, description, image_url, latitude, longitude, address, category, status, created_at, updated_at, profiles(id, name, email, phone)"
      )
      .eq("department_id", dept.id)
      .order("created_at", { ascending: false });

    if (compError) {
      console.error("Fetch department complaints error:", compError.message);
      return apiError("INTERNAL_ERROR", "Failed to retrieve department complaints.", 500);
    }

    const deptComplaints = complaints || [];
    const totalComplaints = deptComplaints.length;
    const pendingCount = deptComplaints.filter((c) => c.status === "pending").length;
    const inProgressCount = deptComplaints.filter((c) => c.status === "in_progress").length;
    const resolvedCount = deptComplaints.filter((c) => c.status === "resolved").length;
    const resolutionRate =
      totalComplaints > 0 ? Math.round((resolvedCount / totalComplaints) * 100) : 0;

    const resolutionDurations: number[] = [];
    for (const c of deptComplaints) {
      if (c.status === "resolved" && c.created_at && c.updated_at) {
        const start = new Date(c.created_at).getTime();
        const end = new Date(c.updated_at).getTime();
        if (end > start) {
          resolutionDurations.push((end - start) / (1000 * 60 * 60));
        }
      }
    }

    const avgResolutionHours =
      resolutionDurations.length > 0
        ? Math.round(
            resolutionDurations.reduce((a, b) => a + b, 0) / resolutionDurations.length
          )
        : 0;

    return apiSuccess({
      department: {
        id: dept.id,
        name: dept.name,
        description: dept.description || "",
        status: dept.status || "active",
        headName: dept.head_name || undefined,
        contactEmail: dept.contact_email || undefined,
        contactPhone: dept.contact_phone || undefined,
        createdAt: dept.created_at,
        totalComplaints,
        pendingCount,
        inProgressCount,
        resolvedCount,
        resolutionRate,
        avgResolutionHours,
      },
      complaints: deptComplaints,
    }, 200, {
      headers: { "Cache-Control": "private, max-age=0, must-revalidate" },
    });
  } catch (err: unknown) {
    const authErr = apiGuard(err);
    if (authErr) return authErr;

    console.error("GET /api/admin/departments/[id] error:", err);
    return apiError("INTERNAL_ERROR", "Failed to retrieve department detail.", 500);
  }
}

/**
 * PATCH /api/admin/departments/[id]
 * Updates department details (name, description, status, head_name, contact).
 */
export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    await requireAdmin();
    const { id } = await params;
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    if (!isUUID) {
      return apiError("INVALID_INPUT", "Invalid department ID.", 400);
    }
    const admin = createAdminClient();

    let json: unknown;
    try {
      json = await request.json();
    } catch {
      return apiError("INVALID_JSON", "Request body must be valid JSON.", 400);
    }

    if (!json || typeof json !== "object") {
      return apiError("INVALID_INPUT", "Invalid update payload.", 400);
    }

    const body = json as Record<string, unknown>;
    const updates: Database["public"]["Tables"]["departments"]["Update"] = {};

    if (typeof body.name === "string" && body.name.trim()) {
      updates.name = body.name.trim();
    }
    if (body.description !== undefined) {
      updates.description = typeof body.description === "string" ? body.description.trim() : "";
    }
    if (body.status === "active" || body.status === "inactive") {
      updates.status = body.status;
    }
    if (body.headName !== undefined || body.head_name !== undefined) {
      const val = body.headName ?? body.head_name;
      updates.head_name = typeof val === "string" && val.trim() ? val.trim() : null;
    }
    if (body.contactEmail !== undefined || body.contact_email !== undefined) {
      const val = body.contactEmail ?? body.contact_email;
      updates.contact_email = typeof val === "string" && val.trim() ? val.trim() : null;
    }
    if (body.contactPhone !== undefined || body.contact_phone !== undefined) {
      const val = body.contactPhone ?? body.contact_phone;
      updates.contact_phone = typeof val === "string" && val.trim() ? val.trim() : null;
    }

    if (Object.keys(updates).length === 0) {
      return apiError("INVALID_INPUT", "No fields to update.", 400);
    }

    const { data: updated, error } = await admin
      .from("departments")
      .update(updates)
      .eq("id", id)
      .select("id, name, description, status, head_name, contact_email, contact_phone, created_at")
      .single();

    if (error) {
      console.error("Update department error:", error.message);
      return apiError("INTERNAL_ERROR", "Failed to update department.", 500);
    }

    return apiSuccess(updated);
  } catch (err: unknown) {
    const authErr = apiGuard(err);
    if (authErr) return authErr;

    console.error("PATCH /api/admin/departments/[id] error:", err);
    return apiError("INTERNAL_ERROR", "Failed to update department.", 500);
  }
}

/**
 * DELETE /api/admin/departments/[id]
 * Deletes a department if no complaints are assigned. If complaints are assigned, blocks delete.
 */
export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    await requireAdmin();
    const { id } = await params;
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    if (!isUUID) {
      return apiError("INVALID_INPUT", "Invalid department ID.", 400);
    }

    const admin = createAdminClient();

    // Check if complaints are assigned to this department
    const { count, error: countError } = await admin
      .from("complaints")
      .select("id", { count: "exact", head: true })
      .eq("department_id", id);

    if (countError) {
      console.error("Check department complaints error:", countError.message);
      return apiError("INTERNAL_ERROR", "Failed to check assigned complaints.", 500);
    }

    if (count && count > 0) {
      return apiError(
        "CONFLICT",
        `Cannot delete department: ${count} complaint(s) are currently assigned. Deactivate the department instead.`,
        400
      );
    }

    const { data: deletedRows, error: deleteError } = await admin
      .from("departments")
      .delete()
      .eq("id", id)
      .select("id");

    if (deleteError) {
      console.error("Delete department error:", deleteError.message);
      return apiError("INTERNAL_ERROR", "Failed to delete department.", 500);
    }

    if (!deletedRows || deletedRows.length === 0) {
      return apiError("NOT_FOUND", "Department not found.", 404);
    }

    return apiSuccess({ deleted: true, id });
  } catch (err: unknown) {
    const authErr = apiGuard(err);
    if (authErr) return authErr;

    console.error("DELETE /api/admin/departments/[id] error:", err);
    return apiError("INTERNAL_ERROR", "Failed to delete department.", 500);
  }
}
