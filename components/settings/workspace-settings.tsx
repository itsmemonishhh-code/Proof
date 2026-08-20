"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { MediaUploader } from "@/components/shared/media-uploader";
import { updateWorkspaceSchema } from "@/lib/validation/workspace";
import { updateWorkspaceAction } from "@/lib/actions/workspace";
import { requestAuthenticatedUploadUrlAction } from "@/lib/actions/storage";

export function WorkspaceSettings({
  workspaceId,
  initialName,
  initialLogoUrl,
  initialBrandColor,
}: {
  workspaceId: string;
  initialName: string;
  initialLogoUrl: string;
  initialBrandColor: string;
}) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [logoUrl, setLogoUrl] = useState(initialLogoUrl);
  const [brandColor, setBrandColor] = useState(initialBrandColor || "#4F46E5");
  const [saving, setSaving] = useState(false);

  const payload = { workspaceId, name, brandColor, logoUrl };
  const isValid = updateWorkspaceSchema.safeParse(payload).success;

  async function handleSave() {
    setSaving(true);
    const result = await updateWorkspaceAction(payload);
    setSaving(false);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success("Workspace updated");
    router.refresh();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Workspace</CardTitle>
        <CardDescription>Name, logo, and brand color used across your public pages.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="workspace-name">Workspace name</Label>
            <Input id="workspace-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="workspace-color">Brand color</Label>
            <Input id="workspace-color" value={brandColor} onChange={(e) => setBrandColor(e.target.value)} />
          </div>
        </div>
        <div className="space-y-2">
          <Label>Logo</Label>
          <MediaUploader
            kind="logo"
            value={logoUrl}
            onChange={setLogoUrl}
            requestUploadUrl={(file) =>
              requestAuthenticatedUploadUrlAction({ kind: "logo", workspaceId, mimeType: file.type, sizeBytes: file.size })
            }
            className="max-w-sm"
          />
        </div>
        <Button onClick={handleSave} disabled={!isValid} loading={saving}>
          Save changes
        </Button>
      </CardContent>
    </Card>
  );
}
