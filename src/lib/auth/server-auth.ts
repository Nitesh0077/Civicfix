import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Profile } from "@/types/database.types";

export interface CurrentUserSession {
  user: {
    id: string;
    email: string;
  } | null;
  profile: Profile | null;
  isAdmin: boolean;
}

/**
 * Gets the current authenticated Supabase user and their profile record.
 */
export async function getCurrentUserSession(): Promise<CurrentUserSession> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { user: null, profile: null, isAdmin: false };
    }

    // Fetch user profile
    const { data: profile } = await supabase
      .from("profiles")
      .select("id, auth_user_id, name, email, phone, role, created_at")
      .eq("auth_user_id", user.id)
      .single();

    if (profile) {
      return {
        user: { id: user.id, email: user.email || "" },
        profile: profile as Profile,
        isAdmin: profile.role === "admin",
      };
    }

    // If profile does not exist yet, create one using admin client (trust only app_metadata)
    const userIsAdmin =
      (user.app_metadata as Record<string, unknown> | undefined)?.role === "admin";

    const admin = createAdminClient();
    const newProfile = {
      auth_user_id: user.id,
      name: user.user_metadata?.name || user.user_metadata?.full_name || user.email?.split("@")[0] || "Citizen",
      email: user.email || "",
      phone: user.user_metadata?.phone || null,
      role: (userIsAdmin ? "admin" : "citizen") as "admin" | "citizen",
    };

    const { data: createdProfile } = await admin
      .from("profiles")
      .insert(newProfile)
      .select("id, auth_user_id, name, email, phone, role, created_at")
      .single();

    return {
      user: { id: user.id, email: user.email || "" },
      profile: (createdProfile as Profile) || null,
      isAdmin: createdProfile?.role === "admin",
    };
  } catch (err) {
    console.error("Session verification error:", err);
    return { user: null, profile: null, isAdmin: false };
  }
}
