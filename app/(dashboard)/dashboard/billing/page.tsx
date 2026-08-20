import type { Metadata } from "next";
import { Suspense } from "react";
import { requireActiveWorkspace } from "@/lib/auth/session";
import { getBillingUsageAction } from "@/lib/actions/billing";
import { BillingView } from "@/components/billing/billing-view";

export const metadata: Metadata = { title: "Billing — Proof" };

export default async function BillingPage() {
  const { workspace } = await requireActiveWorkspace();
  const usage = await getBillingUsageAction(workspace.id);

  return (
    <Suspense>
      <BillingView workspaceId={workspace.id} initialUsage={usage} />
    </Suspense>
  );
}
