import { z } from "zod";

export const campaignFieldsConfigSchema = z.object({
  rating: z.boolean(),
  company: z.boolean(),
  role: z.boolean(),
  photo: z.boolean(),
  video: z.boolean(),
});

export type CampaignFieldsConfig = z.infer<typeof campaignFieldsConfigSchema>;

const hexColor = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, "Enter a valid hex color")
  .optional()
  .or(z.literal(""));

export const campaignBasicsSchema = z.object({
  name: z.string().min(1, "Campaign name is required").max(100),
  description: z.string().max(500).optional().or(z.literal("")),
  brandColor: hexColor,
  logoUrl: z.string().url().optional().or(z.literal("")),
});

export const campaignThankYouSchema = z.object({
  thankYouTitle: z.string().max(150).optional().or(z.literal("")),
  thankYouMsg: z.string().max(500).optional().or(z.literal("")),
  redirectUrl: z.string().url().optional().or(z.literal("")),
  shareOnTwitter: z.boolean().default(false),
});

export const createCampaignSchema = campaignBasicsSchema
  .merge(campaignThankYouSchema)
  .extend({
    workspaceId: z.string().uuid(),
    fieldsConfig: campaignFieldsConfigSchema,
  });

export const updateCampaignSchema = createCampaignSchema.extend({
  campaignId: z.string().uuid(),
});

export const campaignStatusSchema = z.object({
  campaignId: z.string().uuid(),
  status: z.enum(["active", "paused", "deleted"]),
});
