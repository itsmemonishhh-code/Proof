import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getApprovedTestimonialsForWorkspace } from "@/lib/queries/public";
import { prisma } from "@/lib/db/prisma";
import { WallHeader } from "@/components/public/wall-header";
import { WallFilters } from "@/components/public/wall-filters";
import { TestimonialWallCard } from "@/components/public/testimonial-wall-card";
import { EmptyState } from "@/components/shared/state-views";
import { MessageSquareQuote } from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ workspaceSlug: string }>;
}): Promise<Metadata> {
  const { workspaceSlug } = await params;
  const workspace = await prisma.workspace.findUnique({ where: { slug: workspaceSlug }, select: { name: true } });
  return { title: workspace ? `${workspace.name} — Testimonials` : "Testimonial wall" };
}

export default async function TestimonialWallPage({
  params,
  searchParams,
}: {
  params: Promise<{ workspaceSlug: string }>;
  searchParams: Promise<{ campaignId?: string; rating?: string }>;
}) {
  const { workspaceSlug } = await params;
  const { campaignId, rating } = await searchParams;

  const [data, campaigns] = await Promise.all([
    getApprovedTestimonialsForWorkspace(workspaceSlug, {
      campaignId,
      rating: rating ? Number(rating) : undefined,
    }),
    prisma.workspace
      .findUnique({ where: { slug: workspaceSlug } })
      .then((w) =>
        w
          ? prisma.campaign.findMany({ where: { workspaceId: w.id, status: { not: "deleted" } }, select: { id: true, name: true } })
          : []
      ),
  ]);

  if (!data) notFound();

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <WallHeader name={data.workspace.name} logoUrl={data.workspace.logoUrl} />
        <WallFilters campaigns={campaigns} />

        {data.testimonials.length === 0 ? (
          <EmptyState
            icon={MessageSquareQuote}
            title="No testimonials yet"
            description="Check back soon — approved testimonials will appear here."
          />
        ) : (
          <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
            {data.testimonials.map((t, index) => (
              <TestimonialWallCard key={t.id} testimonial={t} index={index} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
