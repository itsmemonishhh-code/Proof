import { NextResponse } from "next/server";
import { getApprovedTestimonialsForWorkspace } from "@/lib/queries/public";

export async function GET(request: Request, { params }: { params: Promise<{ workspaceSlug: string }> }) {
  const { workspaceSlug } = await params;
  const { searchParams } = new URL(request.url);
  const campaignId = searchParams.get("campaignId") ?? undefined;
  const rating = searchParams.get("rating") ? Number(searchParams.get("rating")) : undefined;

  const data = await getApprovedTestimonialsForWorkspace(workspaceSlug, { campaignId, rating });
  if (!data) {
    return NextResponse.json({ error: "Workspace not found" }, { status: 404 });
  }

  return NextResponse.json({
    workspace: { name: data.workspace.name, slug: data.workspace.slug, logoUrl: data.workspace.logoUrl },
    testimonials: data.testimonials.map((t) => ({
      id: t.id,
      customerName: t.customerName,
      customerCompany: t.customerCompany,
      customerRole: t.customerRole,
      content: t.content,
      rating: t.rating,
      photoUrl: t.photoUrl,
      videoUrl: t.videoUrl,
      campaign: t.campaign,
      createdAt: t.createdAt,
    })),
  });
}
