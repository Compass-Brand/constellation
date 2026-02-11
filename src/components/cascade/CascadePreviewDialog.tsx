import { X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { CascadePathView } from "./CascadePathView";
import { CascadeProgress } from "./CascadeProgress";
import type { CascadePreview, CascadeResult } from "@/lib/types";

interface CascadePreviewDialogProps {
  readonly preview: CascadePreview | null;
  readonly result: CascadeResult | null;
  readonly isExecuting: boolean;
  readonly onExecute: (cascadeId: string) => void;
  readonly onClose: () => void;
}

export function CascadePreviewDialog({
  preview,
  result,
  isExecuting,
  onExecute,
  onClose,
}: CascadePreviewDialogProps) {
  if (!preview) return null;

  const showProgress = isExecuting || result !== null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50">
      <div
        data-testid="cascade-dialog"
        className="mx-4 w-full max-w-lg rounded-lg border border-mist-grey bg-white p-6 shadow-xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-headline text-lg font-bold text-charcoal">
            {showProgress ? "Cascade Progress" : "Cascade Preview"}
          </h2>
          <button
            data-testid="close-cascade"
            onClick={onClose}
            className="rounded p-1 text-charcoal/50 hover:bg-charcoal/5 hover:text-charcoal"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <p className="mb-3 text-xs text-charcoal/60">
          Cascading from <strong>{preview.trigger_repo}</strong> —{" "}
          {preview.total_prs} PR{preview.total_prs !== 1 ? "s" : ""} will be created
        </p>

        {showProgress ? (
          <CascadeProgress
            paths={preview.paths}
            result={result}
            isExecuting={isExecuting}
          />
        ) : (
          <CascadePathView paths={preview.paths} />
        )}

        <div className="mt-4 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-md border border-mist-grey px-3 py-1.5 text-xs font-medium text-charcoal hover:bg-charcoal/5"
          >
            {result ? "Done" : "Cancel"}
          </button>
          {!showProgress && (
            <button
              data-testid="execute-cascade"
              onClick={() => onExecute(preview.cascade_id)}
              disabled={isExecuting}
              className={cn(
                "flex items-center gap-1.5 rounded-md bg-goldenrod px-3 py-1.5",
                "text-xs font-medium text-charcoal transition-colors",
                "hover:bg-goldenrod/90 disabled:opacity-50",
              )}
            >
              {isExecuting && <Loader2 size={12} className="animate-spin" />}
              Execute Cascade
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
