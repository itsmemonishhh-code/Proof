"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { createSignedUploadUrl, type UploadKind } from "@/lib/storage/upload";
import { requireUser, requireWorkspaceMember } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { checkRateLimit, getClientIp } from "@/lib/utils/rate-limit";

const requestUploadSchema = z.object({
  kind: z.enum(["photo", "video", "logo"]),
  workspaceId: z.string().uuid(),
  mimeType: z.string(),
  sizeBytes: z.number(),
});

/** Authenticated dashboard uploads (campaign/workspace logos) — verifies workspace membership. */
export async function requestAuthenticatedUploadUrlAction(input: unknown) {
  const parsed = requestUploadSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false as const, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const user = await requireUser();
  await requireWorkspaceMember(user.id, parsed.data.workspaceId);

  try {
    const result = await createSignedUploadUrl({
      kind: parsed.data.kind as UploadKind,
      contextId: parsed.data.workspaceId,
      mimeType: parsed.data.mimeType,
      sizeBytes: parsed.data.sizeBytes,
    });
    return { success: true as const, ...result };
  } catch (err) {
    return { success: false as const, error: err instanceof Error ? err.message : "Upload failed" };
  }
}

const requestPublicUploadSchema = z.object({
  kind: z.enum(["photo", "video"]),
  campaignSlug: z.string(),
  mimeType: z.string(),
  sizeBytes: z.number(),
});

/** Public, unauthenticated upload for the testimonial collection form — scoped to an active campaign only. */
export async function requestPublicUploadUrlAction(input: unknown) {
  const parsed = requestPublicUploadSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false as const, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const campaign = await prisma.campaign.findFirst({
    where: { slug: parsed.data.campaignSlug, status: "active" },
  });
  if (!campaign) {
    return { success: false as const, error: "This campaign is no longer accepting submissions." };
  }

  const ip = getClientIp(await headers());
  const rate = await checkRateLimit(`upload:${campaign.id}:${ip}`, { limit: 10, windowSeconds: 3600 });
  if (!rate.allowed) {
    return { success: false as const, error: "Too many uploads from this device. Please try again later." };
  }

  try {
    const result = await createSignedUploadUrl({
      kind: parsed.data.kind as UploadKind,
      contextId: campaign.id,
      mimeType: parsed.data.mimeType,
      sizeBytes: parsed.data.sizeBytes,
    });
    return { success: true as const, ...result };
  } catch (err) {
    return { success: false as const, error: err instanceof Error ? err.message : "Upload failed" };
  }
}
