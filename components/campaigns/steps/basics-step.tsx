"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MediaUploader } from "@/components/shared/media-uploader";
import { requestAuthenticatedUploadUrlAction } from "@/lib/actions/storage";
import type { CampaignDraft } from "@/hooks/use-campaign-draft";

const SWATCHES = ["#4F46E5", "#0EA5E9", "#16A34A", "#D97706", "#DC2626", "#0F172A"];

export function BasicsStep({
  draft,
  onChange,
  workspaceId,
}: {
  draft: CampaignDraft;
  onChange: (patch: Partial<CampaignDraft>) => void;
  workspaceId: string;
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="campaign-name">Campaign name</Label>
        <Input
          id="campaign-name"
          value={draft.name}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder="Customer Success Stories"
          maxLength={100}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="campaign-description">Prompt shown to customers</Label>
        <Textarea
          id="campaign-description"
          value={draft.description}
          onChange={(e) => onChange({ description: e.target.value })}
          placeholder="Tell us about your experience working with us."
          maxLength={500}
        />
        <p className="text-xs text-muted-foreground">{draft.description.length}/500</p>
      </div>

      <div className="space-y-2">
        <Label>Brand color</Label>
        <div className="flex flex-wrap items-center gap-2">
          {SWATCHES.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => onChange({ brandColor: color })}
              className="h-8 w-8 rounded-full ring-offset-2 transition-all"
              style={{
                backgroundColor: color,
                boxShadow: draft.brandColor === color ? `0 0 0 2px ${color}` : undefined,
              }}
              aria-label={color}
            />
          ))}
          <Input
            type="text"
            value={draft.brandColor}
            onChange={(e) => onChange({ brandColor: e.target.value })}
            className="w-28"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Logo</Label>
        <MediaUploader
          kind="logo"
          value={draft.logoUrl}
          onChange={(url) => onChange({ logoUrl: url })}
          requestUploadUrl={async (file) => {
            const result = await requestAuthenticatedUploadUrlAction({
              kind: "logo",
              workspaceId,
              mimeType: file.type,
              sizeBytes: file.size,
            });
            return result;
          }}
          className="max-w-sm"
        />
      </div>
    </div>
  );
}
