import type { Metadata } from "next";
import { requireActiveWorkspace } from "@/lib/auth/session";
import { ProfileSettings } from "@/components/settings/profile-settings";
import { WorkspaceSettings } from "@/components/settings/workspace-settings";
import { PasswordSettings } from "@/components/settings/password-settings";
import { DangerZone } from "@/components/settings/danger-zone";

export const metadata: Metadata = { title: "Settings — Proof" };

export default async function SettingsPage() {
  const { user, workspace } = await requireActiveWorkspace();

  return (
    <div className="max-w-3xl space-y-6">
      <ProfileSettings initialName={user.name ?? ""} email={user.email} />
      <WorkspaceSettings
        workspaceId={workspace.id}
        initialName={workspace.name}
        initialLogoUrl={workspace.logoUrl ?? ""}
        initialBrandColor={workspace.brandColor ?? ""}
      />
      <PasswordSettings />
      <DangerZone workspaceId={workspace.id} workspaceName={workspace.name} />
    </div>
  );
}
