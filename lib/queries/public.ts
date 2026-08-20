import "server-only";
import { prisma } from "@/lib/db/prisma";

/** Public, unauthenticated: only ever returns an active campaign. */
export async function getActiveCampaignBySlug(slug: string) {
  return prisma.campaign.findFirst({
    where: { slug, status: "active" },
    include: { workspace: { select: { id: true, name: true, slug: true } } },
  });
}

/** Public, unauthenticated: only ever returns approved testimonials for a workspace. */
export async function getApprovedTestimonialsForWorkspace(
  workspaceSlug: string,
  filters?: { campaignId?: string; rating?: number }
) {
  const workspace = await prisma.workspace.findUnique({ where: { slug: workspaceSlug } });
  if (!workspace) return null;

  const testimonials = await prisma.testimonial.findMany({
    where: {
      workspaceId: workspace.id,
      status: "approved",
      ...(filters?.campaignId ? { campaignId: filters.campaignId } : {}),
      ...(filters?.rating ? { rating: filters.rating } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: { campaign: { select: { id: true, name: true } } },
  });

  return { workspace, testimonials };
}

/** Public, unauthenticated: only ever returns approved testimonials for a widget's configured scope. */
export async function getApprovedTestimonialsForWidget(widgetId: string) {
  const widget = await prisma.widget.findUnique({ where: { id: widgetId } });
  if (!widget) return null;

  const config = widget.config as { campaignIds: "all" | string[]; maxCount: number; theme: "light" | "dark" };

  const testimonials = await prisma.testimonial.findMany({
    where: {
      workspaceId: widget.workspaceId,
      status: "approved",
      ...(config.campaignIds !== "all" ? { campaignId: { in: config.campaignIds } } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: config.maxCount,
  });

  return { widget, testimonials, config };
}
