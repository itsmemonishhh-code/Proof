"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireUser, requireWorkspaceMember } from "@/lib/auth/session";
import { createCampaignSchema, updateCampaignSchema, campaignStatusSchema } from "@/lib/validation/campaign";
import { slugify, uniqueSuffix } from "@/lib/utils/slugify";
import { PLANS, type PlanId } from "@/lib/stripe/plans";
import type { ActionResult } from "@/lib/actions/auth";

async function generateUniqueCampaignSlug(name: string): Promise<string> {
  const base = slugify(name) || "campaign";
  let slug = base;
  for (let attempt = 0; attempt < 5; attempt++) {
    const existing = await prisma.campaign.findUnique({ where: { slug } });
    if (!existing) return slug;
    slug = `${base}-${uniqueSuffix(4)}`;
  }
  return `${base}-${uniqueSuffix(8)}`;
}

export async function createCampaignAction(
  input: unknown
): Promise<ActionResult & { campaignId?: string; slug?: string }> {
  const parsed = createCampaignSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const user = await requireUser();
  await requireWorkspaceMember(user.id, parsed.data.workspaceId);

  const subscription = await prisma.subscription.findUnique({ where: { workspaceId: parsed.data.workspaceId } });
  const plan: PlanId = (subscription?.plan as PlanId) ?? "free";
  const limit = PLANS[plan].campaignLimit;

  if (limit !== null) {
    const activeCount = await prisma.campaign.count({
      where: { workspaceId: parsed.data.workspaceId, status: { not: "deleted" } },
    });
    if (activeCount >= limit) {
      return {
        success: false,
        error: `Your ${PLANS[plan].name} plan allows up to ${limit} campaign${limit === 1 ? "" : "s"}. Upgrade to create more.`,
      };
    }
  }

  const slug = await generateUniqueCampaignSlug(parsed.data.name);

  const campaign = await prisma.campaign.create({
    data: {
      workspaceId: parsed.data.workspaceId,
      name: parsed.data.name,
      slug,
      description: parsed.data.description || null,
      brandColor: parsed.data.brandColor || null,
      logoUrl: parsed.data.logoUrl || null,
      fieldsConfig: parsed.data.fieldsConfig,
      thankYouTitle: parsed.data.thankYouTitle || null,
      thankYouMsg: parsed.data.thankYouMsg || null,
      redirectUrl: parsed.data.redirectUrl || null,
      shareOnTwitter: parsed.data.shareOnTwitter,
      status: "active",
    },
  });

  revalidatePath("/dashboard/campaigns");
  return { success: true, campaignId: campaign.id, slug: campaign.slug };
}

export async function updateCampaignAction(input: unknown): Promise<ActionResult> {
  const parsed = updateCampaignSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const user = await requireUser();
  await requireWorkspaceMember(user.id, parsed.data.workspaceId);

  const existing = await prisma.campaign.findUnique({ where: { id: parsed.data.campaignId } });
  if (!existing || existing.workspaceId !== parsed.data.workspaceId) {
    return { success: false, error: "Campaign not found." };
  }

  await prisma.campaign.update({
    where: { id: parsed.data.campaignId },
    data: {
      name: parsed.data.name,
      description: parsed.data.description || null,
      brandColor: parsed.data.brandColor || null,
      logoUrl: parsed.data.logoUrl || null,
      fieldsConfig: parsed.data.fieldsConfig,
      thankYouTitle: parsed.data.thankYouTitle || null,
      thankYouMsg: parsed.data.thankYouMsg || null,
      redirectUrl: parsed.data.redirectUrl || null,
      shareOnTwitter: parsed.data.shareOnTwitter,
    },
  });

  revalidatePath("/dashboard/campaigns");
  return { success: true };
}

export async function setCampaignStatusAction(input: unknown): Promise<ActionResult> {
  const parsed = campaignStatusSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const user = await requireUser();
  const campaign = await prisma.campaign.findUnique({ where: { id: parsed.data.campaignId } });
  if (!campaign) return { success: false, error: "Campaign not found." };
  await requireWorkspaceMember(user.id, campaign.workspaceId);

  await prisma.campaign.update({ where: { id: parsed.data.campaignId }, data: { status: parsed.data.status } });

  revalidatePath("/dashboard/campaigns");
  return { success: true };
}

export async function listCampaignsAction(workspaceId: string) {
  const user = await requireUser();
  await requireWorkspaceMember(user.id, workspaceId);

  return prisma.campaign.findMany({
    where: { workspaceId, status: { not: "deleted" } },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { testimonials: true } } },
  });
}

export async function getCampaignForEditAction(campaignId: string) {
  const user = await requireUser();
  const campaign = await prisma.campaign.findUniqueOrThrow({ where: { id: campaignId } });
  await requireWorkspaceMember(user.id, campaign.workspaceId);
  return campaign;
}
