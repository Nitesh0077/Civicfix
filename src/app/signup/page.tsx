import type { Metadata } from "next";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = {
  title: "Create account — CivicFix",
  description:
    "Join CivicFix to report municipal issues, track resolution timelines, and help build better communities.",
};

export default function SignUpPage() {
  return <SignupForm />;
}
