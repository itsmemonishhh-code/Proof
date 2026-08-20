import { z } from "zod";

export const createWorkspaceSchema = z.object({
  name: z.string().min(1, "Workspace name is required").max(100),
});

export const updateWorkspaceSchema = z.object({
  workspaceId: z.string().uuid(),
  name: z.string().min(1, "Workspace name is required").max(100),
  brandColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, "Enter a valid hex color")
    .optional()
    .or(z.literal("")),
  logoUrl: z.string().url().optional().or(z.literal("")),
});

export const deleteWorkspaceSchema = z.object({
  workspaceId: z.string().uuid(),
  confirmName: z.string(),
});
