import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Profile } from "@/types/database.types";

export interface SignUpCitizenParams {
  email: string;
  password: string;
  name: string;
  phone?: string;
}

export interface SignInParams {
  email: string;
  password: string;
}

/**
 * Sign up a new citizen using Supabase Auth.
 * Automatically provisions user metadata so trigger populates profiles table.
 */
export async function signUpCitizen({
  email,
  password,
  name,
  phone,
}: SignUpCitizenParams) {
  if (!isSupabaseConfigured()) {
    throw new Error(
      "Supabase credentials are not configured in .env.local. Please update NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
    );
  }

  const supabase = createClient();

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name,
        full_name: name,
        phone: phone || null,
      },
    },
  });

  if (error) {
    throw error;
  }

  return data;
}

/**
 * Sign in a citizen using Supabase Auth and fetch their profile.
 */
export async function signInCitizen({ email, password }: SignInParams) {
  if (!isSupabaseConfigured()) {
    throw new Error(
      "Supabase credentials are not configured in .env.local. Please update NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
    );
  }

  const supabase = createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw error;
  }

  let profile: Profile | null = null;
  if (data.user) {
    profile = await getCurrentProfile();
  }

  return { ...data, profile };
}

/**
 * Sign in an admin user using Supabase Auth and verify admin role in profile.
 */
export async function signInAdmin({ email, password }: SignInParams) {
  if (!isSupabaseConfigured()) {
    throw new Error(
      "Supabase credentials are not configured in .env.local. Please update NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
    );
  }

  const supabase = createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw error;
  }

  // Verify that the user has admin role
  const profile = await getCurrentProfile();

  if (!profile || profile.role !== "admin") {
    // If not admin, sign out immediately to prevent unauthorized session
    await supabase.auth.signOut();
    throw new Error("This account does not have admin access.");
  }

  return { ...data, profile };
}

/**
 * Sign out current user session.
 */
export async function signOutUser() {
  if (!isSupabaseConfigured()) return;
  const supabase = createClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw error;
  }
}

/**
 * Retrieve current user profile from Supabase.
 * If user exists in auth but profile record is missing, auto-creates it.
 */
export async function getCurrentProfile(): Promise<Profile | null> {
  if (!isSupabaseConfigured()) return null;

  try {
    const supabase = createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) return null;

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id, auth_user_id, name, email, phone, role, created_at")
      .eq("auth_user_id", user.id)
      .maybeSingle();

    if (!profileError && profile) {
      return profile as Profile;
    }

    // Fallback: If profile row is missing, insert a row directly
    const fallbackName =
      user.user_metadata?.name ||
      user.user_metadata?.full_name ||
      user.email?.split("@")[0] ||
      "Citizen";

    const userIsAdmin =
      (user.app_metadata as Record<string, unknown> | undefined)?.role === "admin";
    const fallbackRole = userIsAdmin ? "admin" : "citizen";

    const { data: createdProfile } = await supabase
      .from("profiles")
      .insert({
        auth_user_id: user.id,
        name: fallbackName,
        email: user.email || "",
        phone: user.user_metadata?.phone || null,
        role: fallbackRole,
      })
      .select("id, auth_user_id, name, email, phone, role, created_at")
      .maybeSingle();

    if (createdProfile) {
      return createdProfile as Profile;
    }

    // Synthetic profile if DB insert is restricted by RLS
    return {
      id: user.id,
      auth_user_id: user.id,
      name: fallbackName,
      email: user.email || "",
      phone: user.user_metadata?.phone || null,
      role: fallbackRole,
      created_at: new Date().toISOString(),
    } as Profile;
  } catch (err) {
    console.error("Failed to load profile:", err);
    return null;
  }
}
