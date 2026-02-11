import { GitBranch, GitPullRequest, CheckCircle, XCircle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RepoNode } from "@/lib/types";

const STATUS_CONFIG = {
  up_to_date: { label: "Up to date", color: "bg-sage", icon: CheckCircle },
  updates_available: { label: "Updates available", color: "bg-amber-caution", icon: Clock },
  ci_failing: { label: "CI failing", color: "bg-burnt-clay", icon: XCircle },
  prs_active: { label: "PRs active", color: "bg-slate", icon: GitPullRequest },
} as const;

interface StatusBarProps {
  readonly node: RepoNode;
  readonly openPrCount: number;
}

export function StatusBar({ node, openPrCount }: StatusBarProps) {
  const config = STATUS_CONFIG[node.status];
  const StatusIcon = config.icon;

  return (
    <div data-testid="status-bar" className="border-b border-mist-grey pb-4">
      <h2 className="font-headline text-xl font-bold text-charcoal">
        {node.name}
      </h2>
      <div className="mt-2 flex items-center gap-3">
        <span className="flex items-center gap-1 text-xs text-charcoal/60">
          <GitBranch size={12} />
          {node.default_branch}
        </span>
        <span
          data-testid="status-badge"
          className={cn(
            "flex items-center gap-1 rounded-full px-2 py-0.5 text-xs text-cream",
            config.color,
          )}
        >
          <StatusIcon size={10} />
          {config.label}
        </span>
        {openPrCount > 0 && (
          <span className="flex items-center gap-1 text-xs text-slate">
            <GitPullRequest size={12} />
            {openPrCount} open
          </span>
        )}
      </div>
    </div>
  );
}
