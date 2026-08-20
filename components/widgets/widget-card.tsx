"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Copy, Trash2, LayoutGrid, GalleryHorizontal, Square } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { deleteWidgetAction } from "@/lib/actions/widgets";
import { publicEnv } from "@/lib/env";
import { formatDate } from "@/lib/utils/format";

const TYPE_ICON = { grid: LayoutGrid, carousel: GalleryHorizontal, single: Square };

interface WidgetItem {
  id: string;
  name: string;
  type: string;
  createdAt: Date;
}

export function WidgetCard({ widget, index }: { widget: WidgetItem; index: number }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const Icon = TYPE_ICON[widget.type as keyof typeof TYPE_ICON] ?? LayoutGrid;

  const embedCode = `<div id="proof-widget-${widget.id}"></div>\n<script src="${publicEnv.appUrl}/embed/${widget.id}.js" async></script>`;

  function copyEmbed() {
    navigator.clipboard.writeText(embedCode);
    toast.success("Widget copied to clipboard");
  }

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteWidgetAction({ widgetId: widget.id });
      setDeleteOpen(false);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Widget deleted");
      router.refresh();
    });
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2, delay: index * 0.03 }}>
      <Card>
        <CardContent className="p-6">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium text-foreground">{widget.name}</p>
                <Badge variant="outline" className="mt-1 capitalize">
                  {widget.type}
                </Badge>
              </div>
            </div>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setDeleteOpen(true)} disabled={isPending}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>

          <div className="mt-4 rounded-lg bg-neutral-950 p-3">
            <pre className="overflow-x-auto text-xs text-neutral-100">
              <code>{embedCode}</code>
            </pre>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <p className="text-xs text-muted-foreground">Created {formatDate(widget.createdAt)}</p>
            <Button size="sm" variant="secondary" onClick={copyEmbed}>
              <Copy className="h-4 w-4" /> Copy embed code
            </Button>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete &quot;{widget.name}&quot;?</AlertDialogTitle>
            <AlertDialogDescription>
              Any embed codes using this widget will stop rendering testimonials.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
}
