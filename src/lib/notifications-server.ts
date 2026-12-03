import { SupabaseClient } from "@supabase/supabase-js";

export interface CreateNotificationParams {
  userId: string;
  type: string;
  title: string;
  body: string;
  complaintId?: string | null;
}

/**
 * Format raw UUID into human-readable ticket ID (e.g. CF-1042)
 */
export function formatTicketId(id: string): string {
  if (!id) return "CF-0000";
  if (id.includes("-") && id.length >= 8) {
    return `CF-${id.slice(0, 6).toUpperCase()}`;
  }
  return id.startsWith("CF-") ? id : `CF-${id}`;
}

/**
 * Inserts a single notification for a specific user profile
 */
export async function createNotification(
  client: SupabaseClient,
  params: CreateNotificationParams
) {
  try {
    const { data, error } = await client.from("notifications").insert({
      user_id: params.userId,
      type: params.type,
      title: params.title,
      body: params.body,
      complaint_id: params.complaintId || null,
      read: false,
    });
    if (error) {
      console.warn("createNotification error:", error.message);
    }
    return data;
  } catch (err) {
    console.warn("createNotification exception:", err);
  }
}

/**
 * Broadcasts a notification to all administrator profiles
 */
export async function notifyAdmins(
  client: SupabaseClient,
  params: Omit<CreateNotificationParams, "userId">
) {
  try {
    const { data: admins, error } = await client
      .from("profiles")
      .select("id")
      .eq("role", "admin");

    if (error || !admins || admins.length === 0) return;

    const rows = admins.map((adm) => ({
      user_id: adm.id,
      type: params.type,
      title: params.title,
      body: params.body,
      complaint_id: params.complaintId || null,
      read: false,
    }));

    await client.from("notifications").insert(rows);
  } catch (err) {
    console.warn("notifyAdmins exception:", err);
  }
}

/**
 * Sends a notification directly to the owner of a complaint
 */
export async function notifyComplaintOwner(
  client: SupabaseClient,
  complaintId: string,
  params: Omit<CreateNotificationParams, "userId" | "complaintId">
) {
  try {
    const { data: complaint } = await client
      .from("complaints")
      .select("user_id")
      .eq("id", complaintId)
      .maybeSingle();

    if (!complaint?.user_id) return;

    await createNotification(client, {
      userId: complaint.user_id,
      complaintId,
      type: params.type,
      title: params.title,
      body: params.body,
    });
  } catch (err) {
    console.warn("notifyComplaintOwner exception:", err);
  }
}

