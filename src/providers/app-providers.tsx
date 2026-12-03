"use client";

import * as React from "react";
import { ThemeProvider } from "./theme-provider";
import { QueryProvider } from "./query-provider";
import { AuthProvider } from "./auth-provider";
import { NotificationsProvider } from "@/state/notifications-state";
import { Toaster } from "@/components/ui/sonner";
import { MotionProvider } from "@/components/shared/motion";

interface AppProvidersProps {
  children: React.ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      forcedTheme="light"
      themes={["light"]}
      enableSystem={false}
      disableTransitionOnChange
    >
      <MotionProvider>
        <QueryProvider>
          <AuthProvider>
            <NotificationsProvider>
              {children}
              <Toaster
                position="top-right"
                richColors
                closeButton
                duration={4000}
                visibleToasts={3}
                expand={false}
              />
            </NotificationsProvider>
          </AuthProvider>
        </QueryProvider>
      </MotionProvider>
    </ThemeProvider>
  );
}
