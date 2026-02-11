import { CheckCircle, XCircle, Loader2, ExternalLink } from "lucide-react";
import type { CascadeResult, CascadePath } from "@/lib/types";

interface CascadeProgressProps {
  readonly paths: CascadePath[];
  readonly result: CascadeResult | null;
  readonly isExecuting: boolean;
}

export function CascadeProgress({ paths, result, isExecuting }: CascadeProgressProps) {
  return (
    <div data-testid="cascade-progress" className="space-y-2">
      {paths.map((path) => {
        const createdPr = result?.created_prs.find(
          (pr) => pr.repo === path.to_repo,
        );
        const isFailed = result && !createdPr && result.status !== "success";

        return (
          <div
            key={`${path.from_repo}-${path.to_repo}`}
            className="flex items-center gap-2 rounded border border-mist-grey p-2 text-xs"
          >
            {isExecuting && !result && (
              <Loader2 size={14} className="animate-spin text-goldenrod" />
            )}
            {createdPr && (
              <CheckCircle size={14} className="text-sage" />
            )}
            {isFailed && (
              <XCircle size={14} className="text-burnt-clay" />
            )}

            <span className="text-charcoal">
              {path.from_repo} → {path.to_repo}
            </span>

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
          data-testid="cascade-summary"
          className={`mt-3 rounded p-2 text-xs font-medium ${
            result.status === "success"
              ? "bg-sage/10 text-sage"
              : result.status === "partial"
                ? "bg-amber-caution/10 text-amber-caution"
                : "bg-burnt-clay/10 text-burnt-clay"
          }`}
        >
          {result.status === "success" && `All ${result.created_prs.length} PRs created successfully`}
          {result.status === "partial" && `${result.created_prs.length} of ${paths.length} PRs created. Some failed.`}
          {result.status === "failed" && `Cascade failed: ${result.error ?? "Unknown error"}`}
        </div>
      )}
    </div>
  );
}
