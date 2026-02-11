import { CheckCircle, XCircle, Loader2, ExternalLink } from "lucide-react";
import type { BatchResult, CascadePath } from "@/lib/types";

interface BatchProgressProps {
  readonly promotions: CascadePath[];
  readonly mergeOrder: string[];
  readonly result: BatchResult | null;
  readonly isExecuting: boolean;
}

export function BatchProgress({
  mergeOrder,
  result,
  isExecuting,
}: BatchProgressProps) {
  return (
    <div data-testid="batch-progress" className="space-y-2">
      {mergeOrder.map((repo) => {
        const createdPr = result?.created_prs.find((pr) => pr.repo === repo);
        const isFailed = result && !createdPr && result.status !== "success";

        return (
          <div
            key={repo}
            className="flex items-center gap-2 rounded border border-mist-grey p-2 text-xs"
          >
            {isExecuting && !result && (
              <Loader2 size={14} className="animate-spin text-goldenrod" />
            )}
            {createdPr && <CheckCircle size={14} className="text-sage" />}
            {isFailed && <XCircle size={14} className="text-burnt-clay" />}

            <span className="text-charcoal">{repo}</span>

            {createdPr && (
              <a
                href={createdPr.pr_url}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-auto flex items-center gap-1 text-goldenrod hover:underline"
              >
                PR #{createdPr.pr_number}
                <ExternalLink size={10} />
              </a>
            )}
          </div>
        );
      })}

      {result && (
        <div
          data-testid="batch-summary"
          className={`mt-3 rounded p-2 text-xs font-medium ${
            result.status === "success"
              ? "bg-sage/10 text-sage"
              : result.status === "partial"
                ? "bg-amber-caution/10 text-amber-caution"
                : "bg-burnt-clay/10 text-burnt-clay"
          }`}
        >
          {result.status === "success" &&
            `All ${result.created_prs.length} PRs created successfully`}
          {result.status === "partial" &&
            `${result.created_prs.length} of ${mergeOrder.length} PRs created. Some failed.`}
          {result.status === "failed" &&
            `Batch failed: ${result.error ?? "Unknown error"}`}
        </div>
      )}
    </div>
  );
}
