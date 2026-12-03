import Link from "next/link";
import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";

export default function AccountRecoveryPage() {
  return (
    <AuthCard title="Recover your admin account" subtitle="Self-service password reset is unavailable. Contact CivicFix support for help regaining access." backHref="/admin/login" backLabel="Return to sign in">
      <Button asChild className="w-full"><Link href="/contact">Contact support</Link></Button>
    </AuthCard>
  );
}
