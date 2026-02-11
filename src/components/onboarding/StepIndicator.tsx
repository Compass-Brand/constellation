const STEP_LABELS = ["Organization", "Directory", "Repositories", "Dependencies", "Confirm"];

interface StepIndicatorProps {
  readonly currentStep: number;
  readonly totalSteps: number;
}

export function StepIndicator({ currentStep, totalSteps }: StepIndicatorProps) {
  const steps = STEP_LABELS.slice(0, totalSteps);

  return (
    <div data-testid="step-indicator" className="flex items-center justify-center gap-0 px-8 py-4">
      {steps.map((label, index) => {
        const stepNum = index + 1;
        const isActive = stepNum <= currentStep;

        return (
          <div key={label} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                data-testid={`step-circle-${stepNum}`}
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${
                  isActive
                    ? "bg-goldenrod text-white"
                    : "bg-charcoal/20 text-charcoal/50"
                }`}
              >
                {stepNum}
              </div>
              <span className="mt-1 text-xs text-charcoal/60">{label}</span>
            </div>
            {stepNum < totalSteps && (
              <div
                className={`mx-2 mb-5 h-0.5 w-12 ${
                  stepNum < currentStep ? "bg-goldenrod" : "bg-charcoal/20"
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
