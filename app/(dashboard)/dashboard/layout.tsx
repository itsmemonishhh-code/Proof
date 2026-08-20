import { requireActiveWorkspace } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, workspace, workspaces } = await requireActiveWorkspace();

  const [pendingTestimonials, subscription] = await Promise.all([
    prisma.testimonial.findMany({
      where: { workspaceId: workspace.id, status: "pending" },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, customerName: true, createdAt: true, campaign: { select: { name: true } } },
    }),
    prisma.subscription.findUnique({ where: { workspaceId: workspace.id } }),
  ]);

  return (
    <DashboardShell
      user={{ id: user.id, name: user.name, email: user.email }}
      workspace={workspace}
      workspaces={workspaces}
      pendingTestimonials={pendingTestimonials}
      subscriptionStatus={subscription?.status ?? "active"}
    >
      {children}
    </DashboardShell>
  );
}
