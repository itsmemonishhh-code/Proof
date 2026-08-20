"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WidgetGeneratorDialog } from "@/components/widgets/widget-generator-dialog";
import { WidgetCard } from "@/components/widgets/widget-card";
import { EmptyState } from "@/components/shared/state-views";

interface WidgetItem {
  id: string;
  name: string;
  type: string;
  createdAt: Date;
}

export function WidgetsPageClient({
  workspaceId,
  campaigns,
  widgets,
}: {
  workspaceId: string;
  campaigns: { id: string; name: string }[];
  widgets: WidgetItem[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {widgets.length} widget{widgets.length === 1 ? "" : "s"}
        </p>
        <Button onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" /> New widget
        </Button>
      </div>

      {widgets.length === 0 ? (
        <EmptyState
          icon={LayoutGrid}
          title="You haven't created a widget yet"
          description="Turn your testimonials into an embeddable proof block for your website."
          action={
            <Button onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4" /> New widget
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {widgets.map((w, index) => (
            <WidgetCard key={w.id} widget={w} index={index} />
          ))}
        </div>
      )}

      <WidgetGeneratorDialog
        workspaceId={workspaceId}
        campaigns={campaigns}
        open={open}
        onOpenChange={setOpen}
        onCreated={() => {
          setOpen(false);
          router.refresh();
        }}
      />
    </div>
  );
}
