"use client";

import { toast } from "sonner";
import { Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function WallHeader({ name, logoUrl }: { name: string; logoUrl: string | null }) {
  function handleShare() {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Wall link copied to clipboard");
  }

  return (
    <div className="mb-10 flex flex-col items-center gap-4 text-center">
      {logoUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logoUrl} alt={name} className="h-12 w-auto object-contain" />
      )}
      <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">What people say about {name}</h1>
      <Button variant="secondary" size="sm" onClick={handleShare}>
        <Share2 className="h-4 w-4" /> Share this wall
      </Button>
    </div>
  );
}
