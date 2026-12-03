import { NextResponse, type NextRequest } from "next/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { requireUser, apiGuard } from "@/lib/auth/guards";
import { changePasswordSchema } from "@/lib/validations/auth.schema";
import type { Database } from "@/types/database.types";

// In-memory rate limiting map: userId -> array of timestamp numbers (max 5 per 15 min)
const rateLimitMap = new Map<string, number[]>();

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 minutes
  const maxAttempts = 5;

  const attempts = rateLimitMap.get(userId) || [];
  const recentAttempts = attempts.filter((ts) => now - ts < windowMs);

  if (recentAttempts.length >= maxAttempts) {
    rateLimitMap.set(userId, recentAttempts);
    return false;
  }

  recentAttempts.push(now);
  rateLimitMap.set(userId, recentAttempts);
  return true;
}

export async function POST(request: NextRequest) {
  try {
    // 1. Require signed-in user
    const { user, profile } = await requireUser();

    // 2. Rate limit check (max 5 attempts per 15 mins per user)
    if (!checkRateLimit(user.id)) {
      return NextResponse.json(
        {
          success: false,
          error: "Too many password change attempts. Please try again after 15 minutes.",
        },
        { status: 429 }
      );
    }

    // 3. Validate body with zod schema
    const body = await request.json().catch(() => ({}));
    const parseResult = changePasswordSchema.safeParse(body);

    if (!parseResult.success) {
      const firstIssue = parseResult.error.issues[0];
      return NextResponse.json(
        {
          success: false,
          error: firstIssue?.message || "Invalid password data.",
          issues: parseResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { currentPassword, newPassword } = parseResult.data;

    // 4. Verify old password using throwaway client (no cookie persistence)
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://your-project.supabase.co";
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "dummy-anon-key";

    const throwawayClient = createSupabaseClient<Database>(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const emailToVerify = user.email || profile.email;
    if (!emailToVerify) {
      return NextResponse.json(
        { success: false, error: "User email not found for verification." },
        { status: 400 }
      );
    }

    const { error: verifyError } = await throwawayClient.auth.signInWithPassword({
      email: emailToVerify,
      password: currentPassword,
    });

    if (verifyError) {
      return NextResponse.json(
        { success: false, error: "Current password is incorrect." },
        { status: 400 }
      );
    }

    // 5. Update password using the cookie-based server client
    const supabase = await createClient();
    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (updateError) {
      console.error("Password update error:", updateError.message);
      return NextResponse.json(
        {
          success: false,
          error: updateError.message || "Failed to update password.",
        },
        { status: 500 }
      );
    }

    // Sign out from all other devices/sessions
    try {
      await supabase.auth.signOut({ scope: "others" });
    } catch {
      // Ignored for graceful handling
    }

    // 6. Return success (never logging or returning passwords)
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const authError = apiGuard(err);
    if (authError) return authError;

    console.error("Unhandled error in POST /api/auth/change-password:", err);
    return NextResponse.json(
      { success: false, error: "An unexpected error occurred while changing password." },
      { status: 500 }
    );
  }
}

