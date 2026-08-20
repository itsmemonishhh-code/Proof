import type { Metadata } from "next";
import { requireActiveWorkspace } from "@/lib/auth/session";
import { listTestimonialsAction } from "@/lib/actions/testimonials";
import { prisma } from "@/lib/db/prisma";
import { TestimonialsFilters } from "@/components/testimonials/testimonials-filters";
import { TestimonialsTable } from "@/components/testimonials/testimonials-table";

export const metadata: Metadata = { title: "Testimonials — Proof" };

export default async function TestimonialsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const { workspace } = await requireActiveWorkspace();

  const [result, campaigns] = await Promise.all([
    listTestimonialsAction({
      workspaceId: workspace.id,
      status: params.status ?? "all",
      campaignId: params.campaignId,
      rating: params.rating,
      search: params.search,
      dateFrom: params.dateFrom,
      dateTo: params.dateTo,
      page: params.page ?? "1",
    }),
    prisma.campaign.findMany({
      where: { workspaceId: workspace.id, status: { not: "deleted" } },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <TestimonialsFilters campaigns={campaigns} />
      <p className="text-sm text-muted-foreground">
        {result.total} testimonial{result.total === 1 ? "" : "s"}
      </p>
      <TestimonialsTable items={result.items} />
    </div>
  );
}
