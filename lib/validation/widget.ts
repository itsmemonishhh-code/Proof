import { z } from "zod";

export const widgetConfigSchema = z.object({
  campaignIds: z.union([z.literal("all"), z.array(z.string().uuid())]),
  maxCount: z.coerce.number().int().min(1).max(50),
  theme: z.enum(["light", "dark"]),
});

export const createWidgetSchema = z.object({
  workspaceId: z.string().uuid(),
  name: z.string().min(1).max(100),
  type: z.enum(["grid", "carousel", "single"]),
  config: widgetConfigSchema,
});

export const updateWidgetSchema = createWidgetSchema.extend({
  widgetId: z.string().uuid(),
});

export const deleteWidgetSchema = z.object({
  widgetId: z.string().uuid(),
});
