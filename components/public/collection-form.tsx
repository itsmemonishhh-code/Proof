"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { CheckCircle2, Twitter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { StarRating } from "@/components/shared/star-rating";
import { MediaUploader } from "@/components/shared/media-uploader";
import { submitTestimonialAction } from "@/lib/actions/public-submit";
import { requestPublicUploadUrlAction } from "@/lib/actions/storage";
import { submitTestimonialSchema } from "@/lib/validation/testimonial";
import { SuccessScreen } from "@/components/public/success-screen";
import type { CampaignFieldsConfig } from "@/lib/validation/campaign";

interface CampaignPublicData {
  slug: string;
  name: string;
  description: string | null;
  brandColor: string | null;
  logoUrl: string | null;
  fieldsConfig: CampaignFieldsConfig;
  thankYouTitle: string | null;
  thankYouMsg: string | null;
  redirectUrl: string | null;
  shareOnTwitter: boolean;
}

const MIN_CONTENT_LENGTH = 10;
const MAX_CONTENT_LENGTH = 3000;

export function CollectionForm({ campaign }: { campaign: CampaignPublicData }) {
  const accent = campaign.brandColor || "#4F46E5";
  const [rating, setRating] = useState(0);
  const [content, setContent] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);

  const payload = {
    campaignSlug: campaign.slug,
    customerName: name,
    customerCompany: company,
    customerRole: role,
    rating: campaign.fieldsConfig.rating ? rating || undefined : undefined,
    content,
    photoUrl,
    videoUrl,
    consentGiven: consent as true,
  };
  const isValid = submitTestimonialSchema.safeParse(payload).success;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTouched(true);
    if (!isValid) return;

    setSubmitting(true);
    setError(null);
    const result = await submitTestimonialAction(payload);
    setSubmitting(false);

    if (!result.success) {
      setError(result.error);
      toast.error(result.error);
      return;
    }
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <SuccessScreen
        title={campaign.thankYouTitle || "Thank you!"}
        message={campaign.thankYouMsg || "We appreciate you sharing your experience."}
        redirectUrl={campaign.redirectUrl}
        shareOnTwitter={campaign.shareOnTwitter}
        shareText={`I just left a testimonial for ${campaign.name}!`}
      />
    );
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      onSubmit={handleSubmit}
      className="space-y-6 pb-24 sm:pb-0"
      noValidate
    >
      {campaign.fieldsConfig.rating && (
        <div className="space-y-2 text-center">
          <Label>How would you rate your experience?</Label>
          <div className="flex justify-center">
            <StarRating rating={rating} size={40} interactive onChange={setRating} />
          </div>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="content">Your testimonial</Label>
        <Textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={campaign.description || "Share your experience..."}
          maxLength={MAX_CONTENT_LENGTH}
          className="min-h-[140px] text-base"
        />
        <p className="text-right text-xs text-muted-foreground">
          {content.length}/{MAX_CONTENT_LENGTH}
          {content.length > 0 && content.length < MIN_CONTENT_LENGTH && ` — at least ${MIN_CONTENT_LENGTH} characters`}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name">Your name</Label>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" className="h-12 text-base" />
        </div>
        {campaign.fieldsConfig.company && (
          <div className="space-y-2">
            <Label htmlFor="company">Company</Label>
            <Input id="company" value={company} onChange={(e) => setCompany(e.target.value)} className="h-12 text-base" />
          </div>
        )}
        {campaign.fieldsConfig.role && (
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="role">Role</Label>
            <Input id="role" value={role} onChange={(e) => setRole(e.target.value)} className="h-12 text-base" />
          </div>
        )}
      </div>

      {campaign.fieldsConfig.photo && (
        <div className="space-y-2">
          <Label>Photo (optional)</Label>
          <MediaUploader
            kind="photo"
            value={photoUrl}
            onChange={setPhotoUrl}
            requestUploadUrl={(file) =>
              requestPublicUploadUrlAction({
                kind: "photo",
                campaignSlug: campaign.slug,
                mimeType: file.type,
                sizeBytes: file.size,
              })
            }
          />
        </div>
      )}

      {campaign.fieldsConfig.video && (
        <div className="space-y-2">
          <Label>Video (optional)</Label>
          <MediaUploader
            kind="video"
            value={videoUrl}
            onChange={setVideoUrl}
            requestUploadUrl={(file) =>
              requestPublicUploadUrlAction({
                kind: "video",
                campaignSlug: campaign.slug,
                mimeType: file.type,
                sizeBytes: file.size,
              })
            }
          />
        </div>
      )}

      <div className="flex items-start gap-2">
        <Checkbox id="consent" checked={consent} onCheckedChange={(v) => setConsent(v === true)} className="mt-0.5" />
        <Label htmlFor="consent" className="text-sm font-normal text-muted-foreground">
          I agree this testimonial may be used publicly
        </Label>
      </div>

      {touched && !isValid && !error && (
        <p className="text-sm text-destructive">Please fill in the required fields and accept the consent checkbox.</p>
      )}
      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-neutral-200 bg-white p-4 sm:static sm:border-0 sm:bg-transparent sm:p-0">
        <Button
          type="submit"
          className="w-full"
          size="lg"
          style={{ backgroundColor: accent }}
          disabled={!isValid}
          loading={submitting}
        >
          Submit testimonial
        </Button>
      </div>
    </motion.form>
  );
}
