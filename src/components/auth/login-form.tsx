"use client";

import React, { Suspense, useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, AlertCircle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/auth/password-input";
import { AuthCard } from "@/components/auth/auth-card";
import { loginSchema, type LoginInput } from "@/lib/validations/auth.schema";
import { useAuth } from "@/providers/auth-provider";
import { cn } from "@/lib/utils";

export interface LoginFormProps {
  variant?: "citizen" | "admin";
}

function LoginUrlErrorBanner({
  hasFormError,
  errorRef,
}: {
  hasFormError: boolean;
  errorRef: React.RefObject<HTMLDivElement | null>;
}) {
  const searchParams = useSearchParams();
  const urlError = searchParams.get("error");
  const urlErrorDesc = searchParams.get("error_description");

  if (hasFormError || !urlError) return null;
  const msg = urlErrorDesc || `Authentication error: ${urlError}`;

  return (
    <div
      ref={errorRef}
      tabIndex={-1}
      role="alert"
      className="p-3 rounded-xl bg-status-urgent-bg border border-status-urgent-border text-status-urgent-fg text-xs flex items-center gap-2.5 animate-hero-fade focus:outline-none focus:ring-2 focus:ring-rose-500"
    >
      <AlertCircle className="w-4 h-4 text-status-urgent-dot shrink-0" />
      <p className="font-medium">{msg}</p>
    </div>
  );
}

export function LoginForm({ variant = "citizen" }: LoginFormProps) {
  const router = useRouter();
  const { isConfigured, refreshProfile } = useAuth();

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  const isAdmin = variant === "admin";
  const storageKey = isAdmin ? "civicfix_last_admin_email" : "civicfix_last_email";
  const endpoint = isAdmin ? "/api/auth/admin-login" : "/api/auth/login";

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  // Prefill last used email from localStorage
  useEffect(() => {
    try {
      const savedEmail = localStorage.getItem(storageKey);
      if (savedEmail && !getValues("email")) {
        setValue("email", savedEmail, { shouldValidate: false });
      }
    } catch {
      // Ignore storage errors (private browsing, etc.)
    }
  }, [storageKey, setValue, getValues]);

  // Focus error summary for accessibility when an error occurs
  useEffect(() => {
    if (errorMessage && errorSummaryRef.current) {
      errorSummaryRef.current.focus();
    }
  }, [errorMessage]);

  const onSubmit = async (data: LoginInput) => {
    setIsLoading(true);
    setErrorMessage(null);

    if (!isConfigured) {
      const msg = "Supabase credentials are not configured in .env.local.";
      setErrorMessage(msg);
      toast.error(msg, {
        icon: <AlertCircle className="w-4 h-4 text-rose-500" />,
      });
      setIsLoading(false);
      return;
    }

    try {
      let res: Response;
      try {
        res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: data.email.trim().toLowerCase(),
            password: data.password,
          }),
        });
      } catch {
        throw new Error("Network problem. Check your connection and try again.");
      }

      const resData = await res.json().catch(() => ({}));

      if (!res.ok || !resData.success) {
        throw new Error(
          resData.error || "Invalid credentials. Please verify your email and password."
        );
      }

      // Save email for subsequent visits
      try {
        localStorage.setItem(storageKey, data.email.trim().toLowerCase());
      } catch {
        // Ignore storage write errors
      }

      toast.success(
        isAdmin ? "Signed in to Admin Portal!" : "Signed in successfully!",
        {
          icon: <CheckCircle2 className="w-4 h-4 text-brand-600" />,
        }
      );

      const returnedRole = resData?.role;
      const isUserAdmin = isAdmin || returnedRole === "admin";
      const redirectTo =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("redirectTo")
          : null;
      let safeRedirect: string;
      if (isUserAdmin) {
        // Admin accounts should always land in the admin portal
        if (redirectTo && redirectTo.startsWith("/admin") && !redirectTo.startsWith("//")) {
          safeRedirect = redirectTo;
        } else {
          safeRedirect = "/admin/dashboard";
        }
      } else {
        // Citizen accounts should land in citizen portal, never admin routes
        if (
          redirectTo &&
          redirectTo.startsWith("/") &&
          !redirectTo.startsWith("//") &&
          !redirectTo.startsWith("/admin")
        ) {
          safeRedirect = redirectTo;
        } else {
          safeRedirect = "/dashboard";
        }
      }

      await refreshProfile();
      router.replace(safeRedirect);
      router.refresh();
    } catch (authErr: unknown) {
      const errorMsg =
        authErr instanceof Error
          ? authErr.message
          : "Invalid email or password.";
      setErrorMessage(errorMsg);
      toast.error(errorMsg, {
        icon: <AlertCircle className="w-4 h-4 text-rose-500" />,
      });
      setIsLoading(false);
    }
  };

  const title = isAdmin ? "Admin sign in" : "Welcome back";
  const subtitle = isAdmin
    ? "Sign in to access municipal operations & dispatch."
    : "Sign in to report and track municipal civic issues.";

  const badge = isAdmin ? (
    <span className="px-2 py-0.5 rounded-full text-xs font-semibold tracking-wide bg-primary/10 text-primary border border-primary/25">
      Admin
    </span>
  ) : null;

  const forgotPasswordHref = isAdmin
    ? "/admin/forgot-password"
    : "/forgot-password";

  const footer = isAdmin ? (
    <p>
      Looking for citizen portal?{" "}
      <Link
        href="/login"
        className="font-semibold text-primary hover:underline transition-colors"
      >
        Citizen login
      </Link>
    </p>
  ) : (
    <div className="space-y-2">
      <p>
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          className="font-semibold text-primary hover:underline transition-colors"
        >
          Create account
        </Link>
      </p>
      <div>
        <Link
          href="/admin/login"
          className="text-text-subtle hover:text-text transition-colors"
        >
          Admin portal
        </Link>
      </div>
    </div>
  );

  const visual = isAdmin
    ? {
        src: "/images/indian-ward-crew.jpg",
        alt: "Indian municipal engineers inspecting a freshly repaired stormwater drain and streetlight pole",
        eyebrow: "Municipal Operations Desk",
        caption: "Coordinate ward field teams, verify site repairs, and resolve active civic tickets.",
        secondarySrc: "/images/indian-civic-street.jpg",
        secondaryAlt: "Clean Indian residential street lined with neem trees and footpaths",
      }
    : {
        src: "/images/indian-civic-street.jpg",
        alt: "Clean Indian residential street in warm morning sunlight with sandstone buildings and streetlights",
        eyebrow: "Citizen Service Portal",
        caption: "Report potholes, streetlights, drainage, and sanitation issues across your neighborhood.",
        secondarySrc: "/images/indian-ward-crew.jpg",
        secondaryAlt: "Indian municipal engineers inspecting neighborhood road and drainage infrastructure",
      };

  return (
    <AuthCard
      title={title}
      subtitle={subtitle}
      badge={badge}
      footer={footer}
      visual={visual}
    >
      <div className="space-y-4">
        {/* Error message banner */}
        {errorMessage && (
          <div
            ref={errorSummaryRef}
            tabIndex={-1}
            role="alert"
            className="p-3 rounded-xl bg-status-urgent-bg border border-status-urgent-border text-status-urgent-fg text-xs flex items-center gap-2.5 animate-hero-fade focus:outline-none focus:ring-2 focus:ring-rose-500"
          >
            <AlertCircle className="w-4 h-4 text-status-urgent-dot shrink-0" />
            <p className="font-medium">{errorMessage}</p>
          </div>
        )}
        <Suspense fallback={null}>
          <LoginUrlErrorBanner
            hasFormError={Boolean(errorMessage)}
            errorRef={errorSummaryRef}
          />
        </Suspense>

        {/* Login Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          method="post"
          noValidate
          className="space-y-4"
        >
          {/* Email field */}
          <div className="space-y-1.5">
            <label
              htmlFor={isAdmin ? "admin-email" : "email"}
              className="block text-sm font-medium text-text"
            >
              Email address
            </label>
            <div className="relative">
              <input
                id={isAdmin ? "admin-email" : "email"}
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                placeholder="name@example.com"
                disabled={isLoading}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "email-error" : undefined}
                {...register("email")}
                className={cn(
                  "w-full h-12 pl-10 pr-3.5 text-base sm:text-sm rounded-xl border bg-surface text-text placeholder:text-text-subtle transition-colors duration-300",
                  "focus-visible:outline-none focus-visible:border-brand-600 focus-visible:ring-2 focus-visible:ring-brand-600/30",
                  "disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-text-subtle disabled:opacity-60",
                  errors.email
                    ? "border-rose-500 focus-visible:border-rose-500 focus-visible:ring-rose-500/30"
                    : "border-line hover:border-line-strong"
                )}
              />
              <Mail
                className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-subtle pointer-events-none"
                aria-hidden="true"
              />
            </div>
            {errors.email && (
              <p
                id="email-error"
                className="flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400 font-medium"
                role="alert"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.email.message}</span>
              </p>
            )}
          </div>

          {/* Password field */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor={isAdmin ? "admin-password" : "password"}
                className="block text-sm font-medium text-text"
              >
                Password
              </label>
              <Link
                href={forgotPasswordHref}
                className="text-xs font-medium text-primary hover:underline transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            <PasswordInput
              id={isAdmin ? "admin-password" : "password"}
              autoComplete="current-password"
              placeholder="Enter password"
              disabled={isLoading}
              error={errors.password?.message}
              {...register("password")}
            />
          </div>

          {/* Primary CTA Button */}
          <Button
            type="submit"
            size="lg"
            loading={isLoading}
            disabled={isLoading}
            className="w-full h-12 text-base font-semibold mt-2"
          >
            Sign in
          </Button>
        </form>
      </div>
    </AuthCard>
  );
}

export default LoginForm;
