"use client";

import { useEffect, useState } from "react";
import type { CampaignFieldsConfig } from "@/lib/validation/campaign";

export interface CampaignDraft {
  name: string;
  description: string;
  brandColor: string;
  logoUrl: string;
  fieldsConfig: CampaignFieldsConfig;
  thankYouTitle: string;
  thankYouMsg: string;
  redirectUrl: string;
  shareOnTwitter: boolean;
}

export const DEFAULT_DRAFT: CampaignDraft = {
  name: "",
  description: "",
  brandColor: "#4F46E5",
  logoUrl: "",
  fieldsConfig: { rating: true, company: true, role: false, photo: true, video: true },
  thankYouTitle: "Thank you!",
  thankYouMsg: "We really appreciate you taking the time to share your experience.",
  redirectUrl: "",
  shareOnTwitter: false,
};

/** Persists the in-progress campaign wizard to sessionStorage so a refresh doesn't lose progress. */
export function useCampaignDraft(workspaceId: string) {
  const storageKey = `proof:campaign-draft:${workspaceId}`;
  const [draft, setDraft] = useState<CampaignDraft>(DEFAULT_DRAFT);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(storageKey);
      if (stored) setDraft({ ...DEFAULT_DRAFT, ...JSON.parse(stored) });
    } catch {
      // ignore corrupted storage
    } finally {
      setHydrated(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  useEffect(() => {
    if (!hydrated) return;
    sessionStorage.setItem(storageKey, JSON.stringify(draft));
  }, [draft, hydrated, storageKey]);

  function clearDraft() {
    sessionStorage.removeItem(storageKey);
    setDraft(DEFAULT_DRAFT);
  }

  return { draft, setDraft, clearDraft, hydrated };
}
