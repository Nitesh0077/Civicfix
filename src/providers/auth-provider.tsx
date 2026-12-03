"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { getQueryClient } from "@/providers/query-provider";
import {
  signInCitizen as authSignInCitizen,
  signInAdmin as authSignInAdmin,
  signUpCitizen as authSignUpCitizen,
  signOutUser as authSignOutUser,
  getCurrentProfile,
  type SignInParams,
  type SignUpCitizenParams,
} from "@/lib/auth/auth-service";
import type { Profile } from "@/types/database.types";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: "citizen" | "admin";
  avatarText: string;
  profileId?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  profile: Profile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isConfigured: boolean;
  signIn: (params: SignInParams) => Promise<{ role: "citizen" | "admin" }>;
  signInAdmin: (params: SignInParams) => Promise<void>;
  signUp: (params: SignUpCitizenParams) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function getInitials(name: string): string {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
}

function mapProfileToAuthUser(profile: Profile): AuthUser {
  return {
    id: profile.auth_user_id || profile.id,
    name: profile.name || "Citizen",
    email: profile.email || "",
    phone: profile.phone || undefined,
    role: profile.role,
    avatarText: getInitials(profile.name),
    profileId: profile.id,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const isConfigured = isSupabaseConfigured();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(() => isConfigured);

  const loadSession = useCallback(async () => {
    if (!isConfigured) {
      return;
    }

    try {
      const current = await getCurrentProfile();
      if (current) {
        setProfile(current);
        setUser(mapProfileToAuthUser(current));
      } else {
        setProfile(null);
        setUser(null);
      }
    } catch {
      setProfile(null);
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, [isConfigured]);

  useEffect(() => {
    if (!isConfigured) return;

    let cancelled = false;
    void (async () => {
      try {
        const current = await getCurrentProfile();
        if (cancelled) return;
        if (current) {
          setProfile(current);
          setUser(mapProfileToAuthUser(current));
        } else {
          setProfile(null);
          setUser(null);
        }
      } catch {
        if (!cancelled) {
          setProfile(null);
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    })();

    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event) => {
      if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED" || event === "USER_UPDATED") {
        const freshProfile = await getCurrentProfile();
        if (freshProfile) {
          setProfile(freshProfile);
          setUser(mapProfileToAuthUser(freshProfile));
        }
      } else if (event === "SIGNED_OUT") {
        setProfile(null);
        setUser(null);
        getQueryClient().clear();
      }
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [isConfigured]);

  const signIn = async (params: SignInParams): Promise<{ role: "citizen" | "admin" }> => {
    setIsLoading(true);
    try {
      const result = await authSignInCitizen(params);
      let userProfile = result.profile;
      if (!userProfile) {
        userProfile = await getCurrentProfile();
      }

      if (userProfile) {
        setProfile(userProfile);
        const authUser = mapProfileToAuthUser(userProfile);
        setUser(authUser);
        return { role: userProfile.role };
      }

      return { role: "citizen" };
    } finally {
      setIsLoading(false);
    }
  };

  const signInAdmin = async (params: SignInParams): Promise<void> => {
    setIsLoading(true);
    try {
      const result = await authSignInAdmin(params);
      if (result.profile) {
        setProfile(result.profile);
        setUser(mapProfileToAuthUser(result.profile));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async (params: SignUpCitizenParams): Promise<void> => {
    setIsLoading(true);
    try {
      await authSignUpCitizen(params);
      await loadSession();
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async (): Promise<void> => {
    setIsLoading(true);
    try {
      await authSignOutUser();
    } finally {
      setUser(null);
      setProfile(null);
      setIsLoading(false);
      getQueryClient().clear();
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
    }
  };

  const refreshProfile = async (): Promise<void> => {
    await loadSession();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isLoading,
        isAuthenticated: !!user,
        isConfigured,
        signIn,
        signInAdmin,
        signUp,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
