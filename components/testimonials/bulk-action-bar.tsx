"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { AnimatePresence, motion } from "framer-motion";
import { Check, X, Trash2 } from "lucide-react";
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
import { bulkUpdateTestimonialStatusAction, bulkDeleteTestimonialsAction } from "@/lib/actions/testimonials";

export function BulkActionBar({
  selectedIds,
  onClear,
  onDone,
}: {
  selectedIds: string[];
  onClear: () => void;
  onDone: () => void;
}) {
  const [isPending, startTransition] = useTransition();
  const [confirmDelete, setConfirmDelete] = useState(false);

  function bulkStatus(status: "approved" | "rejected") {
    startTransition(async () => {
      const result = await bulkUpdateTestimonialStatusAction({ testimonialIds: selectedIds, status });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(`${selectedIds.length} testimonial${selectedIds.length === 1 ? "" : "s"} ${status}`);
      onDone();
    });
  }

  function bulkDelete() {
    startTransition(async () => {
      const result = await bulkDeleteTestimonialsAction({ testimonialIds: selectedIds });
      setConfirmDelete(false);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(`${selectedIds.length} testimonial${selectedIds.length === 1 ? "" : "s"} deleted`);
      onDone();
    });
  }

  return (
    <>
      <AnimatePresence>
        {selectedIds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.15 }}
            className="sticky bottom-4 z-10 mx-4 mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white p-3 shadow-md"
          >
            <p className="pl-2 text-sm font-medium text-foreground">
              {selectedIds.length} selected
            </p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" disabled={isPending} onClick={() => bulkStatus("approved")}>
                <Check className="h-4 w-4" /> Approve
              </Button>
              <Button size="sm" variant="secondary" disabled={isPending} onClick={() => bulkStatus("rejected")}>
                <X className="h-4 w-4" /> Reject
              </Button>
              <Button size="sm" variant="destructive" disabled={isPending} onClick={() => setConfirmDelete(true)}>
                <Trash2 className="h-4 w-4" /> Delete
              </Button>
              <Button size="sm" variant="ghost" onClick={onClear}>
                Clear
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {selectedIds.length} testimonials?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={bulkDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
