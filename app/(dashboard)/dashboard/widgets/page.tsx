import type { Metadata } from "next";
import { requireActiveWorkspace } from "@/lib/auth/session";
import { listWidgetsAction } from "@/lib/actions/widgets";
import { prisma } from "@/lib/db/prisma";
import { WidgetsPageClient } from "@/components/widgets/widgets-page-client";

export const metadata: Metadata = { title: "Widgets — Proof" };

export default async function WidgetsPage() {
  const { workspace } = await requireActiveWorkspace();

  const [widgets, campaigns] = await Promise.all([
    listWidgetsAction(workspace.id),
    prisma.campaign.findMany({
      where: { workspaceId: workspace.id, status: { not: "deleted" } },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return <WidgetsPageClient workspaceId={workspace.id} campaigns={campaigns} widgets={widgets} />;
}
