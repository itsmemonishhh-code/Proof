"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Copy, MoreVertical, Pause, Play, Trash2, ExternalLink, MessageSquareQuote } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { setCampaignStatusAction } from "@/lib/actions/campaigns";
import { publicEnv } from "@/lib/env";
import { formatDate } from "@/lib/utils/format";

interface CampaignCardProps {
  campaign: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    status: string;
    createdAt: Date;
    _count: { testimonials: number };
  };
  index: number;
}

export function CampaignCard({ campaign, index }: CampaignCardProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [deleteOpen, setDeleteOpen] = useState(false);

  function handleStatusChange(status: "active" | "paused" | "deleted") {
    startTransition(async () => {
      const result = await setCampaignStatusAction({ campaignId: campaign.id, status });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(
        status === "deleted" ? "Campaign deleted" : status === "paused" ? "Campaign paused" : "Campaign resumed"
      );
      router.refresh();
    });
  }

  function copyLink() {
    navigator.clipboard.writeText(`${publicEnv.appUrl}/c/${campaign.slug}`);
    toast.success("Campaign link copied to clipboard");
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: index * 0.03, ease: "easeOut" }}
      whileHover={{ y: -2 }}
    >
      <Card className="transition-shadow hover:shadow-md">
        <CardContent className="p-6">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="truncate font-semibold text-foreground">{campaign.name}</h3>
                <Badge variant={campaign.status === "active" ? "success" : "secondary"} className="shrink-0 capitalize">
                  {campaign.status}
                </Badge>
              </div>
              {campaign.description && (
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{campaign.description}</p>
              )}
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" disabled={isPending}>
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={copyLink}>
                  <Copy className="h-4 w-4" /> Copy link
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href={`/c/${campaign.slug}`} target="_blank">
                    <ExternalLink className="h-4 w-4" /> View public page
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {campaign.status === "active" ? (
                  <DropdownMenuItem onClick={() => handleStatusChange("paused")}>
                    <Pause className="h-4 w-4" /> Pause
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem onClick={() => handleStatusChange("active")}>
                    <Play className="h-4 w-4" /> Resume
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem destructive onClick={() => setDeleteOpen(true)}>
                  <Trash2 className="h-4 w-4" /> Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <MessageSquareQuote className="h-4 w-4" />
              {campaign._count.testimonials} testimonial{campaign._count.testimonials === 1 ? "" : "s"}
            </span>
            <span>{formatDate(campaign.createdAt)}</span>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete &quot;{campaign.name}&quot;?</AlertDialogTitle>
            <AlertDialogDescription>
              This will stop accepting new submissions and hide the campaign from your dashboard. Existing
              testimonials are kept.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => handleStatusChange("deleted")}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
}
