"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { editTestimonialAction } from "@/lib/actions/testimonials";
import { editTestimonialSchema } from "@/lib/validation/testimonial";
import type { TestimonialRow } from "@/components/testimonials/testimonials-table";

export function EditTestimonialDialog({
  testimonial,
  open,
  onOpenChange,
  onSaved,
}: {
  testimonial: TestimonialRow;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState(testimonial.customerName);
  const [company, setCompany] = useState(testimonial.customerCompany ?? "");
  const [role, setRole] = useState(testimonial.customerRole ?? "");
  const [content, setContent] = useState(testimonial.content ?? "");
  const [saving, setSaving] = useState(false);

  const payload = { testimonialId: testimonial.id, customerName: name, customerCompany: company, customerRole: role, content };
  const isValid = editTestimonialSchema.safeParse(payload).success;

  async function handleSave() {
    setSaving(true);
    const result = await editTestimonialAction(payload);
    setSaving(false);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success("Testimonial updated");
    onSaved();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit testimonial</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit-name">Name</Label>
            <Input id="edit-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-company">Company</Label>
              <Input id="edit-company" value={company} onChange={(e) => setCompany(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-role">Role</Label>
              <Input id="edit-role" value={role} onChange={(e) => setRole(e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-content">Testimonial text</Label>
            <Textarea id="edit-content" value={content} onChange={(e) => setContent(e.target.value)} className="min-h-[120px]" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!isValid} loading={saving}>
            Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
