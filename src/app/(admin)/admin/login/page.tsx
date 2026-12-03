import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Admin Sign In — CivicFix",
  description: "Administrative login portal for CivicFix municipal personnel and department supervisors.",
};

export default function AdminLoginPage() {
  return <LoginForm variant="admin" />;
}
