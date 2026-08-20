"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, X, Eye, Trash2, MoreVertical, Pencil } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StarRating } from "@/components/shared/star-rating";
import { EmptyState } from "@/components/shared/state-views";
import { initials, truncate, formatDate } from "@/lib/utils/format";
import { updateTestimonialStatusAction, deleteTestimonialAction } from "@/lib/actions/testimonials";
import { TestimonialDetailSheet } from "@/components/testimonials/testimonial-detail-sheet";
import { EditTestimonialDialog } from "@/components/testimonials/edit-testimonial-dialog";
import { BulkActionBar } from "@/components/testimonials/bulk-action-bar";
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
import { MessageSquareQuote } from "lucide-react";

export interface TestimonialRow {
  id: string;
  customerName: string;
  customerCompany: string | null;
  customerRole: string | null;
  content: string | null;
  rating: number | null;
  photoUrl: string | null;
  videoUrl: string | null;
  status: string;
  createdAt: Date;
  campaign: { id: string; name: string; slug: string };
}

const statusVariant: Record<string, "warning" | "success" | "destructive"> = {
  pending: "warning",
  approved: "success",
  rejected: "destructive",
};

export function TestimonialsTable({ items }: { items: TestimonialRow[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [detailId, setDetailId] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const allSelected = items.length > 0 && selected.size === items.length;

  function toggleAll() {
    setSelected(allSelected ? new Set() : new Set(items.map((i) => i.id)));
  }

  function toggleOne(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleStatus(id: string, status: "approved" | "rejected") {
    startTransition(async () => {
      const result = await updateTestimonialStatusAction({ testimonialId: id, status });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(status === "approved" ? "Testimonial approved" : "Testimonial rejected");
      router.refresh();
    });
  }

  function handleDelete() {
    if (!deleteId) return;
    startTransition(async () => {
      const result = await deleteTestimonialAction(deleteId);
      setDeleteId(null);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Testimonial deleted");
      router.refresh();
    });
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={MessageSquareQuote}
        title="No testimonials found"
        description="No testimonials match your current filters, or none have been submitted yet."
      />
    );
  }

  return (
    <div className="rounded-xl border border-neutral-200 bg-white">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-10">
              <Checkbox checked={allSelected} onCheckedChange={toggleAll} aria-label="Select all" />
            </TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Rating</TableHead>
            <TableHead>Content</TableHead>
            <TableHead>Campaign</TableHead>
            <TableHead>Submitted</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((t) => (
            <TableRow key={t.id} data-state={selected.has(t.id) ? "selected" : undefined}>
              <TableCell>
                <Checkbox checked={selected.has(t.id)} onCheckedChange={() => toggleOne(t.id)} aria-label="Select row" />
              </TableCell>
              <TableCell>
                <button onClick={() => setDetailId(t.id)} className="flex items-center gap-2 text-left">
                  <Avatar className="h-8 w-8 shrink-0">
                    <AvatarFallback>{initials(t.customerName)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-medium text-foreground hover:underline">{t.customerName}</p>
                    {t.customerCompany && <p className="text-xs text-muted-foreground">{t.customerCompany}</p>}
                  </div>
                </button>
              </TableCell>
              <TableCell>{t.rating ? <StarRating rating={t.rating} size={14} /> : "—"}</TableCell>
              <TableCell className="max-w-xs">
                <p className="text-sm text-muted-foreground">{t.content ? truncate(t.content, 80) : "—"}</p>
              </TableCell>
              <TableCell className="text-sm text-muted-foreground">{t.campaign.name}</TableCell>
              <TableCell className="text-sm text-muted-foreground">{formatDate(t.createdAt)}</TableCell>
              <TableCell>
                <Badge variant={statusVariant[t.status]} className="capitalize">
                  {t.status}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                  {t.status === "pending" && (
                    <>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-success hover:bg-success/10"
                        disabled={isPending}
                        onClick={() => handleStatus(t.id, "approved")}
                        aria-label="Approve"
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-destructive hover:bg-destructive/10"
                        disabled={isPending}
                        onClick={() => handleStatus(t.id, "rejected")}
                        aria-label="Reject"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button size="icon" variant="ghost" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setDetailId(t.id)}>
                        <Eye className="h-4 w-4" /> View
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setEditId(t.id)}>
                        <Pencil className="h-4 w-4" /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem destructive onClick={() => setDeleteId(t.id)}>
                        <Trash2 className="h-4 w-4" /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <BulkActionBar
        selectedIds={Array.from(selected)}
        onClear={() => setSelected(new Set())}
        onDone={() => {
          setSelected(new Set());
          router.refresh();
        }}
      />

      {detailId && (
        <TestimonialDetailSheet testimonialId={detailId} open={!!detailId} onOpenChange={(o) => !o && setDetailId(null)} />
      )}
      {editId && (
        <EditTestimonialDialog
          testimonial={items.find((i) => i.id === editId)!}
          open={!!editId}
          onOpenChange={(o) => !o && setEditId(null)}
          onSaved={() => {
            setEditId(null);
            router.refresh();
          }}
        />
      )}

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this testimonial?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
