import { z } from "zod";

export const createCheckoutSessionSchema = z.object({
  workspaceId: z.string().uuid(),
  plan: z.enum(["pro", "business"]),
});

export const createPortalSessionSchema = z.object({
  workspaceId: z.string().uuid(),
});
