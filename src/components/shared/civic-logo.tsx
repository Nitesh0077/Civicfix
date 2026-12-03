"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";

interface CivicLogoProps {
  isAdmin?: boolean;
  href?: string;
  className?: string;
}

export function CivicLogo({
  isAdmin = false,
  href,
  className,
}: CivicLogoProps) {
  const { user, isAuthenticated } = useAuth();
  const isUserAdmin = isAdmin || user?.role === "admin";
  const defaultTarget = isUserAdmin ? "/admin/dashboard" : "/dashboard";
  const targetHref =
    href !== undefined ? href : isAuthenticated ? defaultTarget : "/";

  return (
    <Link
      href={targetHref}
      className={cn(
        "inline-flex items-center gap-1.5 group select-none transition-opacity hover:opacity-90",
        className
      )}
    >
      <span className="font-heading text-2xl sm:text-3xl font-semibold tracking-tight text-foreground">
        CivicFix
      </span>
    </Link>
  );
}

export default CivicLogo;
