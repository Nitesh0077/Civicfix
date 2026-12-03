"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { User, Mail, AlertCircle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/auth/password-input";
import { AuthCard } from "@/components/auth/auth-card";
import { signupSchema, type SignupInput } from "@/lib/validations/auth.schema";
import { useAuth } from "@/providers/auth-provider";
import { cn } from "@/lib/utils";

export function SignupForm() {
  const router = useRouter();
  const { isConfigured, refreshProfile } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (errorMessage && errorSummaryRef.current) {
      errorSummaryRef.current.focus();
    }
  }, [errorMessage]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (data: SignupInput) => {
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
        res = await fetch("/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullName: data.fullName.trim(),
            name: data.fullName.trim(),
            email: data.email.trim().toLowerCase(),
            password: data.password,
            confirmPassword: data.confirmPassword,
          }),
        });
      } catch {
        throw new Error("Network problem. Check your connection and try again.");
      }

      const resData = await res.json().catch(() => ({}));

      if (!res.ok || !resData.success) {
        throw new Error(
          resData.error || "Unable to create account. Please verify your details."
        );
      }

      toast.success("Account created successfully! Welcome to CivicFix.", {
        icon: <CheckCircle2 className="w-4 h-4 text-brand-600" />,
      });
      await refreshProfile();
      router.replace("/dashboard");
      router.refresh();
    } catch (authErr: unknown) {
      const errorMsg =
        authErr instanceof Error ? authErr.message : "Unable to create account. Please try again.";
      setErrorMessage(errorMsg);
      toast.error(errorMsg, {
        icon: <AlertCircle className="w-4 h-4 text-rose-500" />,
      });
      setIsLoading(false);
    }
  };

  const footer = (
    <p>
      Already have an account?{" "}
      <Link
        href="/login"
        className="font-semibold text-primary hover:underline transition-colors"
      >
        Sign in
      </Link>
    </p>
  );

  return (
    <AuthCard
      title="Create account"
      subtitle="Join CivicFix to report and track municipal civic issues."
      footer={footer}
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

        {/* Signup Form */}
        <form onSubmit={handleSubmit(onSubmit)} method="post" noValidate className="space-y-4">
          {/* Full Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="fullName"
              className="block text-sm font-medium text-text"
            >
              Full name
            </label>
            <div className="relative">
              <input
                id="fullName"
                type="text"
                autoComplete="name"
                placeholder="e.g. Yash Sharma"
                disabled={isLoading}
                aria-invalid={Boolean(errors.fullName)}
                aria-describedby={errors.fullName ? "fullName-error" : undefined}
                {...register("fullName")}
                className={cn(
                  "w-full h-12 pl-10 pr-3.5 text-base sm:text-sm rounded-xl border bg-surface text-text placeholder:text-text-subtle transition-colors duration-300",
                  "focus-visible:outline-none focus-visible:border-brand-600 focus-visible:ring-2 focus-visible:ring-brand-600/30",
                  "disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-text-subtle disabled:opacity-60",
                  errors.fullName
                    ? "border-rose-500 focus-visible:border-rose-500 focus-visible:ring-rose-500/30"
                    : "border-line hover:border-line-strong"
                )}
              />
              <User
                className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-subtle pointer-events-none"
                aria-hidden="true"
              />
            </div>
            {errors.fullName && (
              <p id="fullName-error" className="flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400 font-medium" role="alert">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.fullName.message}</span>
              </p>
            )}
          </div>

          {/* Email */}
          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="block text-sm font-medium text-text"
            >
              Email
            </label>
            <div className="relative">
              <input
                id="email"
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
              <p id="email-error" className="flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400 font-medium" role="alert">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.email.message}</span>
              </p>
            )}
          </div>

          {/* Password with 4-Segment Strength Meter */}
          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="block text-sm font-medium text-text"
            >
              Password
            </label>
            <PasswordInput
              id="password"
              autoComplete="new-password"
              placeholder="At least 8 characters"
              disabled={isLoading}
              showStrengthMeter
              error={errors.password?.message}
              {...register("password")}
            />
          </div>

          {/* Confirm Password */}
          <div className="space-y-1.5">
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-medium text-text"
            >
              Confirm password
            </label>
            <PasswordInput
              id="confirmPassword"
              autoComplete="new-password"
              placeholder="Re-enter password"
              disabled={isLoading}
              error={errors.confirmPassword?.message}
              {...register("confirmPassword")}
            />
          </div>

          {/* Primary CTA */}
          <Button
            type="submit"
            size="lg"
            loading={isLoading}
            disabled={isLoading}
            className="w-full h-12 text-base font-semibold mt-2"
          >
            Create account
          </Button>
        </form>
      </div>
    </AuthCard>
  );
}

export default SignupForm;