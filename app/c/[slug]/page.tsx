import type { Metadata } from "next";
import { getActiveCampaignBySlug } from "@/lib/queries/public";
import { CollectionForm } from "@/components/public/collection-form";
import { CampaignClosed } from "@/components/public/campaign-closed";
import type { CampaignFieldsConfig } from "@/lib/validation/campaign";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const campaign = await getActiveCampaignBySlug(slug);
  return { title: campaign ? `${campaign.name} — Share your experience` : "Campaign not found" };
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const campaign = await getActiveCampaignBySlug(slug);

  if (!campaign) {
    return <CampaignClosed />;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-lg px-4 py-10 sm:py-16">
        <div className="mb-8 text-center">
          {campaign.logoUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={campaign.logoUrl} alt={campaign.workspace.name} className="mx-auto mb-4 h-12 w-auto object-contain" />
          )}
          <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">{campaign.name}</h1>
          {campaign.description && <p className="mt-2 text-muted-foreground">{campaign.description}</p>}
        </div>

        <CollectionForm
          campaign={{
            slug: campaign.slug,
            name: campaign.name,
            description: campaign.description,
            brandColor: campaign.brandColor,
            logoUrl: campaign.logoUrl,
            fieldsConfig: campaign.fieldsConfig as unknown as CampaignFieldsConfig,
            thankYouTitle: campaign.thankYouTitle,
            thankYouMsg: campaign.thankYouMsg,
            redirectUrl: campaign.redirectUrl,
            shareOnTwitter: campaign.shareOnTwitter,
          }}
        />
      </div>
    </div>
  );
}
