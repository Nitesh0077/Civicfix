import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { createAdminClient } from "@/lib/supabase/admin";
import { signupSchema } from "@/lib/validations/auth.schema";
import type { Database } from "@/types/database.types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));

    // Normalize body for signupSchema validation
    const payload = {
      fullName: body.fullName || body.name || "",
      email: body.email || "",
      password: body.password || "",
      confirmPassword:
        "confirmPassword" in body ? body.confirmPassword || "" : body.password || "",
    };

    const parseResult = signupSchema.safeParse(payload);
    if (!parseResult.success) {
      const firstError = parseResult.error.issues[0]?.message || "Invalid registration details.";
      return NextResponse.json(
        { success: false, error: firstError },
        { status: 400 }
      );
    }

    const cleanEmail = payload.email.trim().toLowerCase();
    const cleanPassword = payload.password;
    const cleanName = payload.fullName.trim();

    // 1. Create user in Supabase with admin client.
    // NOTE: Role is NEVER passed in user_metadata; new users are strictly "citizen".
    const admin = createAdminClient();
    const { data: adminUser, error: adminError } = await admin.auth.admin.createUser({
      email: cleanEmail,
      password: cleanPassword,
      email_confirm: true,
      user_metadata: {
        name: cleanName,
        full_name: cleanName,
      },
    });

    if (adminError) {
      console.error("Supabase user creation error:", adminError.message);

      const isConflict =
        adminError.message.toLowerCase().includes("already registered") ||
        adminError.message.toLowerCase().includes("already exists") ||
        ("code" in adminError && (adminError as { code: string }).code === "email_exists");

      if (isConflict) {
        return NextResponse.json(
          { success: false, error: "An account with this email already exists. Please sign in." },
          { status: 409 }
        );
      }

      return NextResponse.json(
        { success: false, error: "Unable to create account. Please verify your details and try again." },
        { status: 400 }
      );
    }

    if (!adminUser?.user) {
      return NextResponse.json(
        { success: false, error: "Unable to provision user account." },
        { status: 500 }
      );
    }

    // Ensure profiles record exists with role "citizen"
    try {
      await admin.from("profiles").upsert(
        {
          auth_user_id: adminUser.user.id,
          name: cleanName,
          email: cleanEmail,
          role: "citizen",
        },
        { onConflict: "auth_user_id" }
      );
    } catch (profileErr) {
      console.error("Profile provision error on signup:", profileErr);
    }

    // 2. Automatically establish session cookies on response
    const response = NextResponse.json({
      success: true,
      message: "Account created and authenticated successfully",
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

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password: cleanPassword,
    });

    if (signInError) {
      console.error("Session sign-in failure after signup:", signInError.message);
      return NextResponse.json(
        { success: false, error: "Account created successfully. Please sign in." },
        { status: 401 }
      );
    }

    return response;
  } catch (err: unknown) {
    console.error("Unhandled error in POST /api/auth/signup:", err);
    return NextResponse.json(
      { success: false, error: "An unexpected error occurred during signup." },
      { status: 500 }
    );
  }
}
