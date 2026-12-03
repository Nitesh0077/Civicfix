import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database.types";

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // If Supabase credentials are not configured in dev, allow navigation without blocking
  if (
    !supabaseUrl ||
    !supabaseAnonKey ||
    supabaseUrl.includes("your-project") ||
    supabaseAnonKey === "your-anon-key-here" ||
    supabaseAnonKey === "dummy-anon-key"
  ) {
    return supabaseResponse;
  }

  const supabase = createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({
          request,
        });
        const isHttps = request.nextUrl.protocol === "https:";
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, {
            ...options,
            secure: isHttps ? (options?.secure ?? true) : false,
          })
        );
      },
    },
  });

  // Call getUser() exactly once to validate session and refresh cookies
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;

  // Resolve user role: check server-controlled app_metadata and fallback to profiles table
  // Never trust client-writable user_metadata.role
  let isAdmin = false;
  if (user) {
    const appRole = (user.app_metadata as Record<string, unknown> | undefined)?.role;
    isAdmin = appRole === "admin";

    if (!isAdmin) {
      try {
        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("auth_user_id", user.id)
          .maybeSingle();

        if (profile?.role === "admin") {
          isAdmin = true;
        }
      } catch (err) {
        console.warn("Proxy profile role fallback check failed:", err);
      }
    }
  }

  // 1. If user is already authenticated and visits citizen /login or /signup
  if (user && (path === "/login" || path === "/signup")) {
    const url = request.nextUrl.clone();
    url.pathname = isAdmin ? "/admin/dashboard" : "/dashboard";
    return NextResponse.redirect(url);
  }

  // 2. Admin routes handling
  if (path.startsWith("/admin")) {
    const isAdminAuthRoute = path === "/admin/login" || path === "/admin/forgot-password";

    if (isAdminAuthRoute) {
      if (user && path === "/admin/login" && isAdmin) {
        const url = request.nextUrl.clone();
        url.pathname = "/admin/dashboard";
        return NextResponse.redirect(url);
      }
      return supabaseResponse;
    }

    // For every other /admin/* path:
    if (!user) {
      const url = request.nextUrl.clone();
      url.pathname = "/admin/login";
      url.search = "";
      url.searchParams.set("redirectTo", path + request.nextUrl.search);
      return NextResponse.redirect(url);
    }

    if (!isAdmin) {
      const url = request.nextUrl.clone();
      url.pathname = "/dashboard";
      return NextResponse.redirect(url);
    }

    return supabaseResponse;
  }

  // 3. Protect citizen routes: /dashboard, /my-complaints, /complaints, /report, /profile, /map, /notifications
  const isProtectedCitizenRoute =
    path.startsWith("/dashboard") ||
    path.startsWith("/my-complaints") ||
    path.startsWith("/complaints") ||
    path.startsWith("/report") ||
    path.startsWith("/profile") ||
    path.startsWith("/map") ||
    path.startsWith("/notifications");

  if (isProtectedCitizenRoute && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("redirectTo", path + request.nextUrl.search);
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/dashboard/:path*",
    "/my-complaints/:path*",
    "/complaints/:path*",
    "/report/:path*",
    "/profile/:path*",
    "/map/:path*",
    "/notifications/:path*",
    "/login",
    "/signup",
  ],
};
