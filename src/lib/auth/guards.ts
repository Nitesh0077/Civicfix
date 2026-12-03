import { NextResponse } from "next/server";
import { getCurrentUserSession } from "@/lib/auth/server-auth";
import { apiError } from "@/lib/api/response";
import type { Profile } from "@/types/database.types";

export class AuthGuardError extends Error {
  code: string;
  status: number;

  constructor(code: string, message: string, status: number) {
    super(message);
    this.name = "AuthGuardError";
    this.code = code;
    this.status = status;
  }
}

export interface AuthenticatedUser {
  id: string;
  email: string;
}

export interface GuardedSession {
  user: AuthenticatedUser;
  profile: Profile;
}

/**
 * Ensures an authenticated user and their profile exist.
 * Throws an AuthGuardError with status 401 if unauthenticated.
 */
export async function requireUser(): Promise<GuardedSession> {
  const session = await getCurrentUserSession();

  if (!session.user || !session.profile) {
    throw new AuthGuardError(
      "UNAUTHORIZED",
      "Authentication required. Please sign in to continue.",
      401
    );
  }

  return {
    user: session.user,
    profile: session.profile,
  };
}

/**
 * Ensures the authenticated user has an 'admin' role in the database.
 * Throws 401 if unauthenticated, or 403 if the user is not an admin.
 */
export async function requireAdmin(): Promise<GuardedSession> {
  const { user, profile } = await requireUser();

  if (profile.role !== "admin") {
    throw new AuthGuardError(
      "FORBIDDEN",
      "Forbidden: Administrative privileges required.",
      403
    );
  }

  return { user, profile };
}

/**
 * Converts an AuthGuardError into a standard apiError NextResponse.
 * Returns null if the error is not an AuthGuardError.
 */
export function apiGuard(err: unknown): NextResponse | null {
  if (err instanceof AuthGuardError) {
    return apiError(err.code, err.message, err.status);
  }
  return null;
}

/**
 * Higher-order wrapper that executes an action and catches AuthGuardError automatically.
 */
export async function withApiGuard<T extends Response | NextResponse>(
  action: () => Promise<T>
): Promise<T | NextResponse> {
  try {
    return await action();
  } catch (err: unknown) {
    if (err instanceof AuthGuardError) {
      return apiError(err.code, err.message, err.status);
    }
    throw err;
  }
}
