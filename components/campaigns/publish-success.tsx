"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { toast } from "sonner";
import { Check, Copy, PartyPopper } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { publicEnv } from "@/lib/env";

export function PublishSuccess({ slug }: { slug: string }) {
  const url = `${publicEnv.appUrl}/c/${slug}`;
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    QRCode.toDataURL(url, { width: 200, margin: 1, color: { dark: "#0F172A" } }).then(setQrDataUrl);
  }, [url]);

  function handleCopy() {
    navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success("Link copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-success/10">
          <PartyPopper className="h-7 w-7 text-success" />
        </div>
        <div>
          <h2 className="text-xl font-semibold text-foreground">Your campaign is live!</h2>
          <p className="mt-1 text-sm text-muted-foreground">Share this link with customers to start collecting testimonials.</p>
        </div>

        <div className="flex w-full max-w-md items-center gap-2 rounded-lg border border-neutral-200 bg-secondary/40 px-3 py-2">
          <code className="flex-1 truncate text-sm text-foreground">{url}</code>
          <Button size="sm" variant="secondary" onClick={handleCopy}>
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          </Button>
        </div>

        {qrDataUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={qrDataUrl} alt="QR code linking to the campaign" className="rounded-lg border border-neutral-200" />
        )}

        <div className="mt-2 flex gap-3">
          <Button asChild variant="secondary">
            <Link href="/dashboard/campaigns">Back to campaigns</Link>
          </Button>
          <Button asChild>
            <Link href={url} target="_blank">
              Open link
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
