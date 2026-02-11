import { GitCommit } from "lucide-react";
import type { Commit } from "@/lib/types";

interface CommitListProps {
  readonly commits: Commit[];
}

export function CommitList({ commits }: CommitListProps) {
  return (
    <div data-testid="commit-list" className="border-b border-mist-grey pb-3">
      <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-charcoal/50">
        Recent Commits
      </h3>
      {commits.length === 0 ? (
        <p className="text-xs text-charcoal/40">No recent commits</p>
      ) : (
        <div className="space-y-1.5">
          {commits.map((commit) => (
            <div key={commit.sha} className="flex items-start gap-2 text-xs">
              <GitCommit size={12} className="mt-0.5 flex-shrink-0 text-charcoal/30" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-charcoal">{commit.message}</p>
                <p className="text-[10px] text-charcoal/40">
                  {commit.sha.slice(0, 7)} by {commit.author}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
