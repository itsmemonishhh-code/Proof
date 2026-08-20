import { NextResponse } from "next/server";
import { getActiveCampaignBySlug } from "@/lib/queries/public";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const campaign = await getActiveCampaignBySlug(slug);

  if (!campaign) {
    return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
  }

  return NextResponse.json({
    slug: campaign.slug,
    name: campaign.name,
    description: campaign.description,
    logoUrl: campaign.logoUrl,
    brandColor: campaign.brandColor,
    fieldsConfig: campaign.fieldsConfig,
    thankYouTitle: campaign.thankYouTitle,
    thankYouMsg: campaign.thankYouMsg,
    redirectUrl: campaign.redirectUrl,
    shareOnTwitter: campaign.shareOnTwitter,
    workspace: { name: campaign.workspace.name, slug: campaign.workspace.slug },
  });
}
