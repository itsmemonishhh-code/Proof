import type { Metadata } from "next";
import { requireActiveWorkspace } from "@/lib/auth/session";
import { CampaignWizard } from "@/components/campaigns/campaign-wizard";

export const metadata: Metadata = { title: "New Campaign — Proof" };

export default async function NewCampaignPage() {
  const { workspace } = await requireActiveWorkspace();

  return (
    <div className="mx-auto max-w-2xl">
      <CampaignWizard workspaceId={workspace.id} />
    </div>
  );
}
