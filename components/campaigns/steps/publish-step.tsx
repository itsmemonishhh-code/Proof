"use client";

import { Badge } from "@/components/ui/badge";
import type { CampaignDraft } from "@/hooks/use-campaign-draft";

function SummaryRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-neutral-100 py-3 last:border-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-right text-sm font-medium text-foreground">{value}</span>
    </div>
  );
}

export function PublishStep({ draft }: { draft: CampaignDraft }) {
  const enabledFields = [
    "Text",
    "Name",
    draft.fieldsConfig.rating && "Star rating",
    draft.fieldsConfig.company && "Company",
    draft.fieldsConfig.role && "Role",
    draft.fieldsConfig.photo && "Photo",
    draft.fieldsConfig.video && "Video",
  ].filter(Boolean) as string[];

  return (
    <div className="space-y-6">
      <p className="text-sm text-muted-foreground">
        Review your campaign before publishing. You can edit these details later from the campaign settings.
      </p>

      <div className="rounded-xl border border-neutral-200 p-4">
        <SummaryRow label="Campaign name" value={draft.name || "—"} />
        <SummaryRow label="Description" value={draft.description || "—"} />
        <SummaryRow
          label="Brand color"
          value={
            <span className="inline-flex items-center gap-2">
              <span className="h-4 w-4 rounded-full border border-neutral-200" style={{ backgroundColor: draft.brandColor }} />
              {draft.brandColor}
            </span>
          }
        />
        <SummaryRow
          label="Collected fields"
          value={
            <div className="flex flex-wrap justify-end gap-1">
              {enabledFields.map((f) => (
                <Badge key={f} variant="outline">
                  {f}
                </Badge>
              ))}
            </div>
          }
        />
        <SummaryRow label="Thank-you headline" value={draft.thankYouTitle || "—"} />
        <SummaryRow label="Redirect URL" value={draft.redirectUrl || "None"} />
        <SummaryRow label="Share on X prompt" value={draft.shareOnTwitter ? "Enabled" : "Disabled"} />
      </div>
    </div>
  );
}
