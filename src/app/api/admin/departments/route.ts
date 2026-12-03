import { NextResponse } from "next/server";
import { requireAdmin, apiGuard } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { apiSuccess, apiError } from "@/lib/api/response";
import type { DepartmentWithStats, DepartmentSummaryStats } from "@/types/department.types";

/**
 * GET /api/admin/departments
 * Returns all departments from Supabase with real-time aggregated complaint statistics.
 */
export async function GET() {
  try {
    await requireAdmin();
    const admin = createAdminClient();

    // 1. Fetch all departments
    const { data: deptRows, error: deptError } = await admin
      .from("departments")
      .select("id, name, description, status, head_name, contact_email, contact_phone, created_at")
      .order("name", { ascending: true });

    if (deptError) {
      console.error("Departments fetch error:", deptError.message);
      return apiError("INTERNAL_ERROR", "Failed to retrieve departments.", 500);
    }

    // 2. Fetch all complaints for accurate aggregation
    const { data: complaints, error: compError } = await admin
      .from("complaints")
      .select("id, department_id, status, created_at, updated_at");

    if (compError) {
      console.error("Complaints aggregation error:", compError.message);
      return apiError("INTERNAL_ERROR", "Failed to calculate department stats.", 500);
    }

    const allComplaints = complaints || [];
    let unassignedComplaints = 0;
    let assignedComplaints = 0;

    // Map department id to complaint stats
    const statsMap = new Map<
      string,
      {
        total: number;
        pending: number;
        inProgress: number;
        resolved: number;
        resolutionDurations: number[]; // in hours
      }
    >();

    for (const d of deptRows || []) {
      statsMap.set(d.id, {
        total: 0,
        pending: 0,
        inProgress: 0,
        resolved: 0,
        resolutionDurations: [],
      });
    }

    for (const c of allComplaints) {
      if (!c.department_id) {
        unassignedComplaints++;
        continue;
      }

      assignedComplaints++;
      let entry = statsMap.get(c.department_id);
      if (!entry) {
        // If department ID exists on complaint but wasn't in deptRows yet
        entry = {
          total: 0,
          pending: 0,
          inProgress: 0,
          resolved: 0,
          resolutionDurations: [],
        };
        statsMap.set(c.department_id, entry);
      }

      entry.total++;
      if (c.status === "pending") entry.pending++;
      else if (c.status === "in_progress") entry.inProgress++;
      else if (c.status === "resolved") {
        entry.resolved++;
        if (c.created_at && c.updated_at) {
          const start = new Date(c.created_at).getTime();
          const end = new Date(c.updated_at).getTime();
          if (end > start) {
            const hours = (end - start) / (1000 * 60 * 60);
            entry.resolutionDurations.push(hours);
          }
        }
      }
    }

    // Find max complaints for workload percentage
    let maxComplaints = 1;
    for (const s of statsMap.values()) {
      if (s.total > maxComplaints) maxComplaints = s.total;
    }

    const departmentsWithStats: DepartmentWithStats[] = (deptRows || []).map((d) => {
      const stats = statsMap.get(d.id) || {
        total: 0,
        pending: 0,
        inProgress: 0,
        resolved: 0,
        resolutionDurations: [],
      };

      const resolutionRate =
        stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0;

      const avgHours =
        stats.resolutionDurations.length > 0
          ? Math.round(
              stats.resolutionDurations.reduce((a, b) => a + b, 0) /
                stats.resolutionDurations.length
            )
          : 0;

      const workloadPercentage = Math.round((stats.total / maxComplaints) * 100);

      return {
        id: d.id,
        name: d.name,
        description: d.description || "",
        status: (d.status as "active" | "inactive") || "active",
        headName: d.head_name || undefined,
        contactEmail: d.contact_email || undefined,
        contactPhone: d.contact_phone || undefined,
        createdAt: d.created_at,
        totalComplaints: stats.total,
        pendingCount: stats.pending,
        inProgressCount: stats.inProgress,
        resolvedCount: stats.resolved,
        resolutionRate,
        workloadPercentage,
        avgResolutionHours: avgHours,
        activeComplaintsCount: stats.pending + stats.inProgress,
        resolvedComplaintsCount: stats.resolved,
      };
    });

    const activeCount = departmentsWithStats.filter((d) => d.status === "active").length;

    const summary: DepartmentSummaryStats = {
      totalDepartments: departmentsWithStats.length,
      activeDepartments: activeCount,
      assignedComplaints,
      unassignedComplaints,
    };

    return apiSuccess(
      {
        departments: departmentsWithStats,
        summary,
      },
      200,
      {
        headers: { "Cache-Control": "private, no-store, max-age=0" },
      }
    );
  } catch (err: unknown) {
    const authErr = apiGuard(err);
    if (authErr) return authErr;

    console.error("GET /api/admin/departments error:", err);
    return apiError("INTERNAL_ERROR", "Failed to retrieve departments.", 500);
  }
}

/**
 * POST /api/admin/departments
 * Create a new municipal department in Supabase.
 */
export async function POST(request: Request) {
  try {
    await requireAdmin();
    const admin = createAdminClient();

    let json: unknown;
    try {
      json = await request.json();
    } catch {
      return apiError("INVALID_JSON", "Request body must be valid JSON.", 400);
    }

    if (!json || typeof json !== "object") {
      return apiError("INVALID_INPUT", "Invalid department payload.", 400);
    }

    const body = json as Record<string, unknown>;
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name) {
      return apiError("INVALID_INPUT", "Department name is required.", 400);
    }

    const description = typeof body.description === "string" ? body.description.trim() : "";
    const status = body.status === "inactive" ? "inactive" : "active";
    const headName =
      typeof body.headName === "string"
        ? body.headName.trim()
        : typeof body.head_name === "string"
        ? body.head_name.trim()
        : null;
    const contactEmail =
      typeof body.contactEmail === "string"
        ? body.contactEmail.trim()
        : typeof body.contact_email === "string"
        ? body.contact_email.trim()
        : null;
    const contactPhone =
      typeof body.contactPhone === "string"
        ? body.contactPhone.trim()
        : typeof body.contact_phone === "string"
        ? body.contact_phone.trim()
        : null;

    const { data: created, error } = await admin
      .from("departments")
      .insert({
        name,
        description,
        status,
        head_name: headName,
        contact_email: contactEmail,
        contact_phone: contactPhone,
      })
      .select("id, name, description, status, head_name, contact_email, contact_phone, created_at")
      .single();

    if (error) {
      if (error.code === "23505") {
        return apiError("CONFLICT", `Department with name "${name}" already exists.`, 409);
      }
      console.error("Create department error:", error.message);
      return apiError("INTERNAL_ERROR", "Failed to create department.", 500);
    }

    return apiSuccess(created, 201);
  } catch (err: unknown) {
    const authErr = apiGuard(err);
    if (authErr) return authErr;

    console.error("POST /api/admin/departments error:", err);
    return apiError("INTERNAL_ERROR", "Failed to create department.", 500);
  }
}

