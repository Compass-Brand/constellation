import { ExternalLink, CheckCircle, XCircle, Clock, Circle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { PullRequest } from "@/lib/types";

const CI_CONFIG = {
  passing: { icon: CheckCircle, color: "text-sage" },
  failing: { icon: XCircle, color: "text-burnt-clay" },
  pending: { icon: Clock, color: "text-amber-caution" },
  none: { icon: Circle, color: "text-charcoal/30" },
} as const;

interface PullRequestListProps {
  readonly pullRequests: PullRequest[];
}

export function PullRequestList({ pullRequests }: PullRequestListProps) {
  return (
    <div data-testid="pr-list" className="border-b border-mist-grey pb-3">
      <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-charcoal/50">
        Pull Requests
      </h3>
      {pullRequests.length === 0 ? (
        <p className="text-xs text-charcoal/40">No open pull requests</p>
      ) : (
        <div className="space-y-2">
          {pullRequests.map((pr) => {
            const ci = CI_CONFIG[pr.ci_status];
            const CiIcon = ci.icon;
            return (
              <div key={pr.number} className="flex items-start gap-2 text-xs">
                <CiIcon size={12} className={cn("mt-0.5 flex-shrink-0", ci.color)} />
                <div className="min-w-0 flex-1">
                  <a
                    href={pr.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-charcoal hover:text-goldenrod"
                  >
                    <span className="truncate">
                      #{pr.number} {pr.title}
                    </span>
                    <ExternalLink size={10} className="flex-shrink-0" />
                  </a>
                  <p className="text-[10px] text-charcoal/40">
                    by {pr.author}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
