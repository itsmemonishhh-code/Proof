"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db/prisma";
import { requireUser, requireWorkspaceMember } from "@/lib/auth/session";
import { createWidgetSchema, updateWidgetSchema, deleteWidgetSchema } from "@/lib/validation/widget";
import type { ActionResult } from "@/lib/actions/auth";

export async function listWidgetsAction(workspaceId: string) {
  const user = await requireUser();
  await requireWorkspaceMember(user.id, workspaceId);
  return prisma.widget.findMany({ where: { workspaceId }, orderBy: { createdAt: "desc" } });
}

export async function createWidgetAction(input: unknown): Promise<ActionResult & { widgetId?: string }> {
  const parsed = createWidgetSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };

  const user = await requireUser();
  await requireWorkspaceMember(user.id, parsed.data.workspaceId);

  const widget = await prisma.widget.create({
    data: {
      workspaceId: parsed.data.workspaceId,
      name: parsed.data.name,
      type: parsed.data.type,
      config: parsed.data.config,
    },
  });

  revalidatePath("/dashboard/widgets");
  return { success: true, widgetId: widget.id };
}

export async function updateWidgetAction(input: unknown): Promise<ActionResult> {
  const parsed = updateWidgetSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };

  const user = await requireUser();
  await requireWorkspaceMember(user.id, parsed.data.workspaceId);

  const existing = await prisma.widget.findUnique({ where: { id: parsed.data.widgetId } });
  if (!existing || existing.workspaceId !== parsed.data.workspaceId) {
    return { success: false, error: "Widget not found." };
  }

  await prisma.widget.update({
    where: { id: parsed.data.widgetId },
    data: { name: parsed.data.name, type: parsed.data.type, config: parsed.data.config },
  });

  revalidatePath("/dashboard/widgets");
  return { success: true };
}

export async function deleteWidgetAction(input: unknown): Promise<ActionResult> {
  const parsed = deleteWidgetSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };

  const user = await requireUser();
  const widget = await prisma.widget.findUnique({ where: { id: parsed.data.widgetId } });
  if (!widget) return { success: false, error: "Widget not found." };
  await requireWorkspaceMember(user.id, widget.workspaceId);

  await prisma.widget.delete({ where: { id: parsed.data.widgetId } });

  revalidatePath("/dashboard/widgets");
  return { success: true };
}

export async function previewTestimonialsAction(input: {
  workspaceId: string;
  campaignIds: "all" | string[];
  maxCount: number;
}) {
  const user = await requireUser();
  await requireWorkspaceMember(user.id, input.workspaceId);

  return prisma.testimonial.findMany({
    where: {
      workspaceId: input.workspaceId,
      status: "approved",
      ...(input.campaignIds !== "all" ? { campaignId: { in: input.campaignIds } } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: input.maxCount,
  });
}
