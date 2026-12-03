import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { loginSchema } from "@/lib/validations/auth.schema";
import type { Database } from "@/types/database.types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const parseResult = loginSchema.safeParse(body);

    if (!parseResult.success) {
      return NextResponse.json(
        { success: false, error: "Email and password are required." },
        { status: 400 }
      );
    }

    const { email, password } = parseResult.data;
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password;

    const response = NextResponse.json({
      success: true,
      message: "Authentication successful",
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
      console.error("Login authentication failure:", error?.message || "User not found");
      return NextResponse.json(
        { success: false, error: "Invalid email or password." },
        { status: 401 }
      );
    }

    let userRole = "citizen";
    const appRole = (data.user.app_metadata as Record<string, unknown> | undefined)?.role;
    if (appRole === "admin") {
      userRole = "admin";
    } else {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("auth_user_id", data.user.id)
        .maybeSingle();
      if (profile?.role === "admin") {
        userRole = "admin";
      }
    }

    return new NextResponse(
      JSON.stringify({
        success: true,
        message: "Authentication successful",
        role: userRole,
      }),
      {
        status: 200,
        headers: response.headers,
      }
    );
  } catch (err: unknown) {
    console.error("Unhandled error in POST /api/auth/login:", err);
    return NextResponse.json(
      { success: false, error: "An unexpected error occurred during login." },
      { status: 500 }
    );
  }
}
