"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCampaignDraft } from "@/hooks/use-campaign-draft";
import { WizardProgress, WIZARD_STEPS } from "@/components/campaigns/wizard-progress";
import { BasicsStep } from "@/components/campaigns/steps/basics-step";
import { FieldsStep } from "@/components/campaigns/steps/fields-step";
import { ThankYouStep } from "@/components/campaigns/steps/thank-you-step";
import { PublishStep } from "@/components/campaigns/steps/publish-step";
import { PublishSuccess } from "@/components/campaigns/publish-success";
import { createCampaignAction } from "@/lib/actions/campaigns";
import { campaignBasicsSchema } from "@/lib/validation/campaign";

export function CampaignWizard({ workspaceId }: { workspaceId: string }) {
  const { draft, setDraft, clearDraft, hydrated } = useCampaignDraft(workspaceId);
  const [step, setStep] = useState(1);
  const [publishing, setPublishing] = useState(false);
  const [publishedSlug, setPublishedSlug] = useState<string | null>(null);

  function patch(update: Partial<typeof draft>) {
    setDraft((d) => ({ ...d, ...update }));
  }

  const basicsValid = campaignBasicsSchema.safeParse(draft).success;
  const canProceed = step === 1 ? basicsValid : true;

  async function handlePublish() {
    setPublishing(true);
    const result = await createCampaignAction({ workspaceId, ...draft });
    setPublishing(false);
    if (!result.success) {
      toast.error(result.error);
      return;
    }
    toast.success("Campaign published");
    clearDraft();
    setPublishedSlug(result.slug ?? null);
  }

  if (publishedSlug) {
    return <PublishSuccess slug={publishedSlug} />;
  }

  if (!hydrated) {
    return <div className="h-96 animate-pulse rounded-xl bg-neutral-100" />;
  }

  return (
    <div>
      <WizardProgress currentStep={step} />
      <Card>
        <CardContent className="p-6">
          <h2 className="mb-6 text-lg font-semibold text-foreground">{WIZARD_STEPS[step - 1]}</h2>

          {step === 1 && <BasicsStep draft={draft} onChange={patch} workspaceId={workspaceId} />}
          {step === 2 && <FieldsStep draft={draft} onChange={patch} />}
          {step === 3 && <ThankYouStep draft={draft} onChange={patch} />}
          {step === 4 && <PublishStep draft={draft} />}

          <div className="mt-8 flex justify-between border-t border-neutral-100 pt-6">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1}
            >
              <ChevronLeft className="h-4 w-4" /> Back
            </Button>

            {step < WIZARD_STEPS.length ? (
              <Button type="button" onClick={() => setStep((s) => s + 1)} disabled={!canProceed}>
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button type="button" onClick={handlePublish} loading={publishing}>
                Publish campaign
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
