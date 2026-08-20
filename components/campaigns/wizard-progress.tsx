import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export const WIZARD_STEPS = ["Basics", "Fields", "Thank you", "Publish"];

export function WizardProgress({ currentStep }: { currentStep: number }) {
  return (
    <div className="mb-8">
      <div className="hidden items-center sm:flex">
        {WIZARD_STEPS.map((label, index) => {
          const step = index + 1;
          const isComplete = step < currentStep;
          const isActive = step === currentStep;
          return (
            <div key={label} className="flex flex-1 items-center last:flex-none">
              <div className="flex flex-col items-center gap-1.5">
                <div
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-medium transition-colors",
                    isComplete && "border-primary bg-primary text-primary-foreground",
                    isActive && "border-primary text-primary",
                    !isComplete && !isActive && "border-neutral-300 text-muted-foreground"
                  )}
                >
                  {isComplete ? <Check className="h-4 w-4" /> : step}
                </div>
                <span className={cn("text-xs font-medium", isActive ? "text-foreground" : "text-muted-foreground")}>
                  {label}
                </span>
              </div>
              {step < WIZARD_STEPS.length && (
                <div className={cn("mx-2 h-0.5 flex-1", isComplete ? "bg-primary" : "bg-neutral-200")} />
              )}
            </div>
          );
        })}
      </div>

      <div className="sm:hidden">
        <div className="mb-2 flex justify-between text-xs font-medium text-muted-foreground">
          <span>
            Step {currentStep} of {WIZARD_STEPS.length}
          </span>
          <span>{WIZARD_STEPS[currentStep - 1]}</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${(currentStep / WIZARD_STEPS.length) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
