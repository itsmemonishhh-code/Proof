import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { createSupabaseServerClient } from "@/lib/auth/supabase-server";

export const ACTIVE_WORKSPACE_COOKIE = "proof_active_workspace";

export class AuthError extends Error {}
export class ForbiddenError extends Error {}

/**
 * Resolves the authenticated Supabase user and ensures a matching row exists
 * in our `users` table (created lazily on first authenticated request since
 * Supabase Auth, not our own signup action, is the source of truth for the
 * account existing at all — e.g. after email verification or magic link).
 */
export async function getCurrentUser() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser || !authUser.email) return null;

  const user = await prisma.user.upsert({
    where: { id: authUser.id },
    update: { email: authUser.email },
    create: {
      id: authUser.id,
      email: authUser.email,
      name: (authUser.user_metadata?.name as string | undefined) ?? null,
    },
  });

  return user;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new AuthError("You must be signed in.");
  return user;
}

/** Same as requireUser but redirects instead of throwing — for use in Server Components/pages. */
export async function requireUserOrRedirect() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function getUserWorkspaces(userId: string) {
  return prisma.workspace.findMany({
    where: { members: { some: { userId } } },
    orderBy: { createdAt: "asc" },
  });
}

/**
 * The single source of truth for workspace authorization: never trust a
 * workspaceId from the client without verifying membership here first.
 */
export async function requireWorkspaceMember(userId: string, workspaceId: string) {
  const member = await prisma.workspaceMember.findUnique({
    where: { userId_workspaceId: { userId, workspaceId } },
    include: { workspace: true },
  });
  if (!member) throw new ForbiddenError("You do not have access to this workspace.");
  return member;
}

/** For pages: resolves the user + verifies workspace membership, redirecting on failure. */
export async function requireWorkspaceAccess(workspaceId: string) {
  const user = await requireUserOrRedirect();
  try {
    const member = await requireWorkspaceMember(user.id, workspaceId);
    return { user, workspace: member.workspace, member };
  } catch {
    redirect("/dashboard");
  }
}

/**
 * Resolves the "current" workspace for the dashboard: the one named by the
 * active-workspace cookie if the user is still a member of it, otherwise
 * their oldest workspace. Redirects to onboarding if they have none yet.
 */
export async function requireActiveWorkspace() {
  const user = await requireUserOrRedirect();
  const workspaces = await getUserWorkspaces(user.id);

  if (workspaces.length === 0) {
    redirect("/onboarding");
  }

  const cookieStore = await cookies();
  const activeId = cookieStore.get(ACTIVE_WORKSPACE_COOKIE)?.value;
  const workspace = workspaces.find((w) => w.id === activeId) ?? workspaces[0]!;

  return { user, workspace, workspaces };
}
