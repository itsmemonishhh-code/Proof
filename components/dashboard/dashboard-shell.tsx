"use client";

import { useState } from "react";
import { Sidebar } from "@/components/dashboard/sidebar";
import { DashboardHeader } from "@/components/dashboard/header";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { Workspace } from "@prisma/client";

interface PendingTestimonial {
  id: string;
  customerName: string;
  createdAt: Date;
  campaign: { name: string };
}

export function DashboardShell({
  user,
  workspace,
  workspaces,
  pendingTestimonials,
  subscriptionStatus,
  children,
}: {
  user: { id: string; name: string | null; email: string };
  workspace: Workspace;
  workspaces: Workspace[];
  pendingTestimonials: PendingTestimonial[];
  subscriptionStatus: string;
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background">
      <div className={cn("hidden shrink-0 border-r border-neutral-200 bg-white md:block", collapsed ? "w-[72px]" : "w-64")}>
        <Sidebar
          workspace={workspace}
          workspaces={workspaces}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((c) => !c)}
        />
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <Sidebar
            workspace={workspace}
            workspaces={workspaces}
            collapsed={false}
            onNavigate={() => setMobileOpen(false)}
          />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader
          user={user}
          pendingTestimonials={pendingTestimonials}
          subscriptionStatus={subscriptionStatus}
          onOpenMobileNav={() => setMobileOpen(true)}
        />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
