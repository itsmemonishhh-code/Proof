"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { WidgetPreview } from "@/components/widgets/widget-preview";
import { createWidgetAction, previewTestimonialsAction } from "@/lib/actions/widgets";

interface CampaignOption {
  id: string;
  name: string;
}

interface PreviewTestimonial {
  id: string;
  customerName: string;
  customerCompany: string | null;
  customerRole: string | null;
  content: string | null;
  rating: number | null;
}

export function WidgetGeneratorDialog({
  workspaceId,
  campaigns,
  open,
  onOpenChange,
  onCreated,
}: {
  workspaceId: string;
  campaigns: CampaignOption[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: () => void;
}) {
  const [name, setName] = useState("Website widget");
  const [type, setType] = useState<"grid" | "carousel" | "single">("grid");
  const [selectedCampaigns, setSelectedCampaigns] = useState<string[]>([]);
  const [useAllCampaigns, setUseAllCampaigns] = useState(true);
  const [maxCount, setMaxCount] = useState(6);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [preview, setPreview] = useState<PreviewTestimonial[]>([]);
  const [saving, setSaving] = useState(false);

  const campaignIds: "all" | string[] = useAllCampaigns ? "all" : selectedCampaigns;

  useEffect(() => {
    if (!open) return;
    previewTestimonialsAction({ workspaceId, campaignIds, maxCount }).then(setPreview);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, useAllCampaigns, JSON.stringify(selectedCampaigns), maxCount, workspaceId]);

  async function handleCreate() {
    setSaving(true);
    const result = await createWidgetAction({
      workspaceId,
      name,
      type,
      config: { campaignIds, maxCount, theme },
    });
    setSaving(false);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success("Widget created");
    onCreated();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>New widget</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="widget-name">Widget name</Label>
              <Input id="widget-name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={type} onValueChange={(v) => setType(v as typeof type)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="grid">Grid</SelectItem>
                  <SelectItem value="carousel">Carousel</SelectItem>
                  <SelectItem value="single">Single testimonial</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Source</Label>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="all-campaigns"
                  checked={useAllCampaigns}
                  onCheckedChange={(v) => setUseAllCampaigns(v === true)}
                />
                <Label htmlFor="all-campaigns" className="font-normal">
                  All approved testimonials
                </Label>
              </div>
              {!useAllCampaigns && (
                <div className="max-h-32 space-y-2 overflow-y-auto rounded-lg border border-neutral-200 p-3">
                  {campaigns.map((c) => (
                    <div key={c.id} className="flex items-center gap-2">
                      <Checkbox
                        id={`campaign-${c.id}`}
                        checked={selectedCampaigns.includes(c.id)}
                        onCheckedChange={(checked) =>
                          setSelectedCampaigns((prev) =>
                            checked ? [...prev, c.id] : prev.filter((id) => id !== c.id)
                          )
                        }
                      />
                      <Label htmlFor={`campaign-${c.id}`} className="font-normal">
                        {c.name}
                      </Label>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="max-count">Max count</Label>
                <Input
                  id="max-count"
                  type="number"
                  min={1}
                  max={50}
                  value={maxCount}
                  onChange={(e) => setMaxCount(Number(e.target.value) || 1)}
                />
              </div>
              <div className="space-y-2">
                <Label>Theme</Label>
                <Select value={theme} onValueChange={(v) => setTheme(v as typeof theme)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div>
            <Label className="mb-2 block">Live preview</Label>
            <div className="max-h-96 overflow-y-auto rounded-lg border border-neutral-200 bg-secondary/30 p-2">
              <WidgetPreview type={type} theme={theme} testimonials={preview} />
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleCreate} loading={saving} disabled={!name.trim()}>
            Create widget
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
