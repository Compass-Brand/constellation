import { X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { BatchProgress } from "./BatchProgress";
import type { BatchPreview, BatchResult } from "@/lib/types";

interface BatchPreviewDialogProps {
  readonly preview: BatchPreview | null;
  readonly result: BatchResult | null;
  readonly isExecuting: boolean;
  readonly onExecute: (batchId: string) => void;
  readonly onClose: () => void;
}

export function BatchPreviewDialog({
  preview,
  result,
  isExecuting,
  onExecute,
  onClose,
}: BatchPreviewDialogProps) {
  if (!preview) return null;

  const showProgress = isExecuting || result !== null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/50">
      <div
        data-testid="batch-dialog"
        className="mx-4 w-full max-w-lg rounded-lg border border-mist-grey bg-white p-6 shadow-xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-headline text-lg font-bold text-charcoal">
            {showProgress ? "Batch Progress" : "Batch Preview"}
          </h2>
          <button
            data-testid="close-batch"
            onClick={onClose}
            className="rounded p-1 text-charcoal/50 hover:bg-charcoal/5 hover:text-charcoal"
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <p className="mb-3 text-xs text-charcoal/60">
          {preview.total_prs} PR{preview.total_prs !== 1 ? "s" : ""} will be
          created in merge order
        </p>

        {showProgress ? (
          <BatchProgress
            promotions={preview.promotions}
            mergeOrder={preview.merge_order}
            result={result}
            isExecuting={isExecuting}
          />
        ) : (
          <div data-testid="batch-merge-order" className="space-y-2">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-charcoal/40">
              Merge Order
            </p>
            {preview.merge_order.map((repo, index) => (
              <div
                key={repo}
                className="flex items-center gap-2 rounded border border-mist-grey bg-cream p-2 text-xs"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-charcoal text-[10px] font-bold text-cream">
                  {index + 1}
                </span>
                <span className="font-medium text-charcoal">{repo}</span>
              </div>
            ))}
          </div>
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
              data-testid="execute-batch"
              onClick={() => onExecute(preview.batch_id)}
              disabled={isExecuting}
              className={cn(
                "flex items-center gap-1.5 rounded-md bg-goldenrod px-3 py-1.5",
                "text-xs font-medium text-charcoal transition-colors",
                "hover:bg-goldenrod/90 disabled:opacity-50",
              )}
            >
              {isExecuting && <Loader2 size={12} className="animate-spin" />}
              Execute Batch
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
