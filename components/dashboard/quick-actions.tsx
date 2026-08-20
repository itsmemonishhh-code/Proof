import Link from "next/link";
import { Plus, Globe, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function QuickActions({ workspaceSlug }: { workspaceSlug: string }) {
  return (
    <div className="flex flex-wrap gap-3">
      <Button asChild>
        <Link href="/dashboard/campaigns/new">
          <Plus className="h-4 w-4" /> New Campaign
        </Link>
      </Button>
      <Button asChild variant="secondary">
        <Link href={`/w/${workspaceSlug}`} target="_blank">
          <Globe className="h-4 w-4" /> View Public Wall
        </Link>
      </Button>
      <Button asChild variant="secondary">
        <Link href="/dashboard/insights">
          <Sparkles className="h-4 w-4" /> Generate Insights
        </Link>
      </Button>
    </div>
  );
}
