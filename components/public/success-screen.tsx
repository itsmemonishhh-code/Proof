"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Twitter } from "lucide-react";
import { Button } from "@/components/ui/button";

export function SuccessScreen({
  title,
  message,
  redirectUrl,
  shareOnTwitter,
  shareText,
}: {
  title: string;
  message: string;
  redirectUrl: string | null;
  shareOnTwitter: boolean;
  shareText: string;
}) {
  const [secondsLeft, setSecondsLeft] = useState(5);

  useEffect(() => {
    if (!redirectUrl) return;
    if (secondsLeft <= 0) {
      window.location.href = redirectUrl;
      return;
    }
    const timeout = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timeout);
  }, [secondsLeft, redirectUrl]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="flex flex-col items-center py-12 text-center"
    >
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4, ease: "easeOut", delay: 0.1 }}
        className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-success/10"
      >
        <motion.svg viewBox="0 0 24 24" className="h-8 w-8 text-success" fill="none">
          <motion.path
            d="M5 13l4 4L19 7"
            stroke="currentColor"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.4, delay: 0.4, ease: "easeOut" }}
          />
        </motion.svg>
      </motion.div>

      <h1 className="text-2xl font-semibold text-foreground">{title}</h1>
      <p className="mt-2 max-w-sm text-muted-foreground">{message}</p>

      {shareOnTwitter && (
        <Button
          asChild
          variant="secondary"
          className="mt-6"
        >
          <a
            href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Twitter className="h-4 w-4" /> Share on X
          </a>
        </Button>
      )}

      {redirectUrl && (
        <p className="mt-6 text-sm text-muted-foreground">Redirecting you back in {secondsLeft}s…</p>
      )}
    </motion.div>
  );
}
