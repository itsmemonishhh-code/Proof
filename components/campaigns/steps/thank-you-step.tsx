"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import type { CampaignDraft } from "@/hooks/use-campaign-draft";

export function ThankYouStep({
  draft,
  onChange,
}: {
  draft: CampaignDraft;
  onChange: (patch: Partial<CampaignDraft>) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="thank-you-title">Thank-you headline</Label>
        <Input
          id="thank-you-title"
          value={draft.thankYouTitle}
          onChange={(e) => onChange({ thankYouTitle: e.target.value })}
          maxLength={150}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="thank-you-msg">Thank-you message</Label>
        <Textarea
          id="thank-you-msg"
          value={draft.thankYouMsg}
          onChange={(e) => onChange({ thankYouMsg: e.target.value })}
          maxLength={500}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="redirect-url">Redirect URL (optional)</Label>
        <Input
          id="redirect-url"
          type="url"
          value={draft.redirectUrl}
          onChange={(e) => onChange({ redirectUrl: e.target.value })}
          placeholder="https://yourproduct.com/thanks"
        />
        <p className="text-xs text-muted-foreground">
          If set, customers are redirected here a few seconds after submitting.
        </p>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-neutral-200 px-4 py-3">
        <div>
          <p className="text-sm font-medium text-foreground">Prompt to share on Twitter/X</p>
          <p className="text-xs text-muted-foreground">Show a &quot;share on X&quot; button on the success screen.</p>
        </div>
        <Switch
          checked={draft.shareOnTwitter}
          onCheckedChange={(checked) => onChange({ shareOnTwitter: checked })}
        />
      </div>
    </div>
  );
}
