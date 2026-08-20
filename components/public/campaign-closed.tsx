import { FrownIcon } from "lucide-react";

export function CampaignClosed() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-secondary">
        <FrownIcon className="h-7 w-7 text-muted-foreground" />
      </div>
      <h1 className="text-xl font-semibold text-foreground">This campaign is no longer accepting submissions</h1>
      <p className="mt-2 max-w-sm text-muted-foreground">
        The link you followed may be paused or no longer active. Please check with the business that shared it.
      </p>
    </div>
  );
}
