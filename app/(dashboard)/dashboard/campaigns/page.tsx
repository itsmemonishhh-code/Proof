import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Megaphone } from "lucide-react";
import { requireActiveWorkspace } from "@/lib/auth/session";
import { listCampaignsAction } from "@/lib/actions/campaigns";
import { prisma } from "@/lib/db/prisma";
import { PLANS, type PlanId } from "@/lib/stripe/plans";
import { Button } from "@/components/ui/button";
import { CampaignCard } from "@/components/campaigns/campaign-card";
import { EmptyState } from "@/components/shared/state-views";

export const metadata: Metadata = { title: "Campaigns — Proof" };

export default async function CampaignsPage() {
  const { workspace } = await requireActiveWorkspace();
  const [campaigns, subscription] = await Promise.all([
    listCampaignsAction(workspace.id),
    prisma.subscription.findUnique({ where: { workspaceId: workspace.id } }),
  ]);

  const plan: PlanId = (subscription?.plan as PlanId) ?? "free";
  const limit = PLANS[plan].campaignLimit;
  const atLimit = limit !== null && campaigns.length >= limit;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {campaigns.length} campaign{campaigns.length === 1 ? "" : "s"}
          {limit !== null && ` of ${limit} on your ${PLANS[plan].name} plan`}
        </p>
        <Button asChild disabled={atLimit}>
          <Link href={atLimit ? "/dashboard/billing" : "/dashboard/campaigns/new"}>
            <Plus className="h-4 w-4" /> New Campaign
          </Link>
        </Button>
      </div>

      {campaigns.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="Create your first campaign"
          description="Campaigns are shareable links that let customers submit testimonials directly to you."
          action={
            <Button asChild>
              <Link href="/dashboard/campaigns/new">
                <Plus className="h-4 w-4" /> New Campaign
              </Link>
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((campaign, index) => (
            <CampaignCard key={campaign.id} campaign={campaign} index={index} />
          ))}
        </div>
      )}
    </div>
  );
}
