import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/types/database.types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "Email and password are required." },
        { status: 400 }
      );
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const cleanPassword = String(password);

    const response = NextResponse.json({
      success: true,
      message: "Admin authentication successful",
    });

    const isHttps = request.nextUrl.protocol === "https:";

    const supabase = createServerClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL || "",
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) => {
              response.cookies.set(name, value, {
                ...options,
                path: options?.path || "/",
                sameSite: options?.sameSite || "lax",
                secure: isHttps ? (options?.secure ?? true) : false,
              });
            });
          },
        },
      }
    );

    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password: cleanPassword,
    });

    if (error || !data?.user) {
      console.error("Admin login authentication failure:", error?.message || "User not found");
      return NextResponse.json(
        { success: false, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    // Verify profiles.role === 'admin' strictly from database
    let userRole: string | null = null;
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("auth_user_id", data.user.id)
      .maybeSingle();

    if (profile?.role) {
      userRole = profile.role;
    } else {
      // Fallback to service role admin client if user-scoped RLS is restricted
      try {
        const adminClient = createAdminClient();
        const { data: adminProfile } = await adminClient
          .from("profiles")
          .select("role")
          .eq("auth_user_id", data.user.id)
          .maybeSingle();
        if (adminProfile?.role) {
          userRole = adminProfile.role;
        }
      } catch (e) {
        console.error("Admin role check error:", e);
      }
    }

    if (userRole !== "admin") {
      await supabase.auth.signOut();
      return NextResponse.json(
        { success: false, error: "This account does not have admin access." },
        { status: 403 }
      );
    }

    // Ensure app_metadata has role: "admin" so edge middleware and JWTs reflect admin status immediately
    try {
      if ((data.user.app_metadata as Record<string, unknown> | undefined)?.role !== "admin") {
        const adminClient = createAdminClient();
        await adminClient.auth.admin.updateUserById(data.user.id, {
          app_metadata: { role: "admin" },
        });
      }
    } catch (syncErr) {
      console.warn("Could not sync admin app_metadata:", syncErr);
    }

    return new NextResponse(
      JSON.stringify({
        success: true,
        message: "Admin authentication successful",
        role: "admin",
      }),
      {
        status: 200,
        headers: response.headers,
      }
    );
  } catch (err: unknown) {
    console.error("Unhandled error in POST /api/auth/admin-login:", err);
    return NextResponse.json(
      { success: false, error: "An unexpected error occurred during admin authentication." },
      { status: 500 }
    );
  }
}
