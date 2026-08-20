import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { requireUserOrRedirect, getUserWorkspaces } from "@/lib/auth/session";
import { OnboardingForm } from "@/components/auth/onboarding-form";

export const metadata: Metadata = { title: "Create your workspace — Proof" };

export default async function OnboardingPage() {
  const user = await requireUserOrRedirect();
  const workspaces = await getUserWorkspaces(user.id);
  if (workspaces.length > 0) redirect("/dashboard");

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 py-12">
      <Link href="/" className="mb-8 text-xl font-semibold tracking-tight text-foreground">
        Proof
      </Link>
      <div className="w-full max-w-md">
        <OnboardingForm />
      </div>
    </div>
  );
}
