"use client";

import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import type { CampaignDraft } from "@/hooks/use-campaign-draft";
import type { CampaignFieldsConfig } from "@/lib/validation/campaign";

const TOGGLES: { key: keyof CampaignFieldsConfig; label: string; help: string }[] = [
  { key: "rating", label: "Star rating", help: "Ask customers to rate their experience 1-5 stars." },
  { key: "company", label: "Company", help: "Collect the customer's company name." },
  { key: "role", label: "Role", help: "Collect the customer's job title." },
  { key: "photo", label: "Photo", help: "Let customers attach a photo to their testimonial." },
  { key: "video", label: "Video", help: "Let customers record or upload a short video testimonial." },
];

export function FieldsStep({
  draft,
  onChange,
}: {
  draft: CampaignDraft;
  onChange: (patch: Partial<CampaignDraft>) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between rounded-lg border border-neutral-200 bg-secondary/40 px-4 py-3">
        <div>
          <p className="text-sm font-medium text-foreground">Text testimonial</p>
          <p className="text-xs text-muted-foreground">Always collected — the core of every testimonial.</p>
        </div>
        <Switch checked disabled />
      </div>
      <div className="flex items-center justify-between rounded-lg border border-neutral-200 bg-secondary/40 px-4 py-3">
        <div>
          <p className="text-sm font-medium text-foreground">Customer name</p>
          <p className="text-xs text-muted-foreground">Always collected.</p>
        </div>
        <Switch checked disabled />
      </div>

      {TOGGLES.map((toggle) => (
        <div
          key={toggle.key}
          className="flex items-center justify-between rounded-lg border border-neutral-200 px-4 py-3"
        >
          <div>
            <Label htmlFor={toggle.key} className="text-sm font-medium">
              {toggle.label}
            </Label>
            <p className="text-xs text-muted-foreground">{toggle.help}</p>
          </div>
          <Switch
            id={toggle.key}
            checked={draft.fieldsConfig[toggle.key]}
            onCheckedChange={(checked) =>
              onChange({ fieldsConfig: { ...draft.fieldsConfig, [toggle.key]: checked } })
            }
          />
        </div>
      ))}
    </div>
  );
}
