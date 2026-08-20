"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { requireUser, requireWorkspaceMember, ACTIVE_WORKSPACE_COOKIE } from "@/lib/auth/session";
import { createWorkspaceSchema, updateWorkspaceSchema, deleteWorkspaceSchema } from "@/lib/validation/workspace";
import { slugify, uniqueSuffix } from "@/lib/utils/slugify";
import type { ActionResult } from "@/lib/actions/auth";

async function generateUniqueWorkspaceSlug(name: string): Promise<string> {
  const base = slugify(name) || "workspace";
  let slug = base;
  for (let attempt = 0; attempt < 5; attempt++) {
    const existing = await prisma.workspace.findUnique({ where: { slug } });
    if (!existing) return slug;
    slug = `${base}-${uniqueSuffix(4)}`;
  }
  return `${base}-${uniqueSuffix(8)}`;
}

export async function createWorkspaceAction(input: unknown): Promise<ActionResult & { workspaceId?: string }> {
  const parsed = createWorkspaceSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const user = await requireUser();
  const slug = await generateUniqueWorkspaceSlug(parsed.data.name);

  const workspace = await prisma.workspace.create({
    data: {
      name: parsed.data.name,
      slug,
      members: { create: { userId: user.id, role: "owner" } },
      subscription: { create: { plan: "free", status: "active" } },
    },
  });

  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_WORKSPACE_COOKIE, workspace.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });

  return { success: true, workspaceId: workspace.id };
}

export async function updateWorkspaceAction(input: unknown): Promise<ActionResult> {
  const parsed = updateWorkspaceSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const user = await requireUser();
  await requireWorkspaceMember(user.id, parsed.data.workspaceId);

  await prisma.workspace.update({
    where: { id: parsed.data.workspaceId },
    data: {
      name: parsed.data.name,
      brandColor: parsed.data.brandColor || null,
      logoUrl: parsed.data.logoUrl || null,
    },
  });

  return { success: true };
}

export async function deleteWorkspaceAction(input: unknown): Promise<ActionResult> {
  const parsed = deleteWorkspaceSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const user = await requireUser();
  const member = await requireWorkspaceMember(user.id, parsed.data.workspaceId);

  if (parsed.data.confirmName !== member.workspace.name) {
    return { success: false, error: "Workspace name doesn't match." };
  }

  await prisma.workspace.delete({ where: { id: parsed.data.workspaceId } });

  const cookieStore = await cookies();
  cookieStore.delete(ACTIVE_WORKSPACE_COOKIE);

  return { success: true };
}

export async function setActiveWorkspaceAction(workspaceId: string) {
  const user = await requireUser();
  await requireWorkspaceMember(user.id, workspaceId);

  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_WORKSPACE_COOKIE, workspaceId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });

  redirect("/dashboard");
}
