import { requireUser, apiGuard } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { apiSuccess, apiError } from "@/lib/api/response";

/**
 * GET /api/profile
 * Returns the authenticated user's profile and complaint stats from Supabase.
 * Only the signed-in user's own profile may be read.
 */
export async function GET() {
  try {
    const { profile } = await requireUser();
    const admin = createAdminClient();

    // Get real complaint statistics for this specific user
    const { count: totalCount } = await admin
      .from("complaints")
      .select("id", { count: "exact", head: true })
      .eq("user_id", profile.id);

    const { count: resolvedCount } = await admin
      .from("complaints")
      .select("id", { count: "exact", head: true })
      .eq("user_id", profile.id)
      .eq("status", "resolved");

    return apiSuccess(
      {
        id: profile.id,
        name: profile.name || "Citizen",
        email: profile.email || "",
        phone: profile.phone || "",
        role: profile.role || "citizen",
        complaintsCount: totalCount || 0,
        resolvedCount: resolvedCount || 0,
      },
      200,
      {
        headers: { "Cache-Control": "private, max-age=0, must-revalidate" },
      }
    );
  } catch (err) {
    const authError = apiGuard(err);
    if (authError) return authError;

    console.error("Error fetching profile:", err);
    return apiError("INTERNAL_ERROR", "Failed to retrieve profile.", 500);
  }
}

/**
 * PATCH /api/profile
 * Updates the authenticated user's name and phone in Supabase profiles.
 * Only the signed-in user's own profile may be updated, and only 'name' and 'phone' fields.
 */
export async function PATCH(request: Request) {
  try {
    const { profile } = await requireUser();
    const admin = createAdminClient();

    let json: unknown;
    try {
      json = await request.json();
    } catch {
      return apiError("INVALID_JSON", "Request body must be valid JSON.", 400);
    }

    if (!json || typeof json !== "object") {
      return apiError("INVALID_INPUT", "Invalid profile update data.", 400);
    }

    const { name, phone } = json as Record<string, unknown>;

    // Strictly limit updates to name and phone only
    const updates: { name?: string; phone?: string | null } = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return apiError("INVALID_INPUT", "Name must be a non-empty string.", 400);
      }
      updates.name = name.trim();
    }

    if (phone !== undefined) {
      if (typeof phone === "string" && phone.trim()) {
        updates.phone = phone.trim();
      } else {
        updates.phone = null;
      }
    }

    if (Object.keys(updates).length === 0) {
      return apiSuccess({
        id: profile.id,
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
        role: profile.role,
      });
    }

    const { data: updated, error } = await admin
      .from("profiles")
      .update(updates)
      .eq("id", profile.id)
      .select("id, auth_user_id, name, email, phone, role, created_at")
      .single();

    if (error || !updated) {
      console.error("Profile update error:", error?.message);
      return apiError("INTERNAL_ERROR", "Failed to update profile.", 500);
    }

    const [{ count: totalCount }, { count: resolvedCount }] = await Promise.all([
      admin
        .from("complaints")
        .select("id", { count: "exact", head: true })
        .eq("user_id", profile.id),
      admin
        .from("complaints")
        .select("id", { count: "exact", head: true })
        .eq("user_id", profile.id)
        .eq("status", "resolved"),
    ]);

    return apiSuccess({
      id: updated.id,
      name: updated.name,
      email: updated.email,
      phone: updated.phone || "",
      role: updated.role,
      complaintsCount: totalCount || 0,
      resolvedCount: resolvedCount || 0,
    });
  } catch (err) {
    const authError = apiGuard(err);
    if (authError) return authError;

    console.error("Error updating profile:", err);
    return apiError("INTERNAL_ERROR", "Failed to update profile.", 500);
  }
}
