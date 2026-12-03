import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign in — CivicFix",
  description: "Sign in to CivicFix to report and track municipal civic issues.",
};

export default function LoginPage() {
  return <LoginForm variant="citizen" />;
}
