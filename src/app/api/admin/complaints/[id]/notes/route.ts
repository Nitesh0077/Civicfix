import { NextResponse } from "next/server";
import { requireAdmin, apiGuard } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { apiSuccess, apiError } from "@/lib/api/response";

interface RouteParams {
  params: Promise<{ id: string }>;
}

interface NoteRow {
  id: string;
  complaint_id: string;
  author_id?: string | null;
  text: string;
  created_at: string;
  profiles?: { id: string; name?: string | null; email?: string | null; role?: string | null } | null;
}

/**
 * GET /api/admin/complaints/[id]/notes
 * Fetches all internal administrative notes for a complaint.
 */
export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    await requireAdmin();
    const admin = createAdminClient();

    const { data: notes, error } = await admin
      .from("complaint_notes")
      .select("id, complaint_id, author_id, text, created_at, profiles(id, name, email, role)")
      .eq("complaint_id", id)
      .order("created_at", { ascending: false });

    if (error) {
      console.warn("Fetch complaint notes fallback:", error.message);
      return apiSuccess([], 200, {
        headers: { "Cache-Control": "private, max-age=0, must-revalidate" },
      });
    }

    const formattedNotes = ((notes || []) as unknown as NoteRow[]).map((n) => ({
      id: n.id,
      text: n.text,
      createdAt: n.created_at,
      author: n.profiles?.name || "Admin Officer",
      authorEmail: n.profiles?.email || "",
      authorRole: n.profiles?.role || "admin",
    }));

    return apiSuccess(formattedNotes, 200, {
      headers: { "Cache-Control": "private, max-age=0, must-revalidate" },
    });
  } catch (err: unknown) {
    const authErr = apiGuard(err);
    if (authErr) return authErr;

    console.error("GET /api/admin/complaints/[id]/notes error:", err);
    return apiError("INTERNAL_ERROR", "Failed to retrieve notes.", 500);
  }
}

/**
 * POST /api/admin/complaints/[id]/notes
 * Creates an internal administrative note on a complaint.
 */
export async function POST(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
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

    const { text } = json as { text?: string };
    if (!text || !text.trim()) {
      return apiError("INVALID_INPUT", "Note text cannot be empty.", 400);
    }

    const { data: note, error } = await admin
      .from("complaint_notes")
      .insert({
        complaint_id: id,
        author_id: profile.id,
        text: text.trim(),
      })
      .select("id, complaint_id, author_id, text, created_at, profiles(id, name, email, role)")
      .single();

    if (error) {
      console.warn("Create note table fallback:", error.message);
      try {
        await admin.from("complaint_activity").insert({
          complaint_id: id,
          actor_id: profile.id,
          action: "Internal note",
          description: text.trim(),
        });
      } catch {
        // Suppress
      }

      return apiSuccess(
        {
          id: `note_${Date.now()}`,
          text: text.trim(),
          createdAt: new Date().toISOString(),
          author: profile.name || "Admin Officer",
          authorEmail: profile.email || "",
          authorRole: profile.role || "admin",
        },
        201
      );
    }

    const noteWithProfile = note as unknown as NoteRow;
    const formattedNote = {
      id: note.id,
      text: note.text,
      createdAt: note.created_at,
      author: noteWithProfile.profiles?.name || profile.name || "Admin Officer",
      authorEmail: noteWithProfile.profiles?.email || profile.email || "",
      authorRole: noteWithProfile.profiles?.role || "admin",
    };

    return apiSuccess(formattedNote, 201);
  } catch (err: unknown) {
    const authErr = apiGuard(err);
    if (authErr) return authErr;

    console.error("POST /api/admin/complaints/[id]/notes error:", err);
    return apiError("INTERNAL_ERROR", "Failed to create note.", 500);
  }
}

