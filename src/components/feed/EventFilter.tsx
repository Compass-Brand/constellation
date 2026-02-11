import { cn } from "@/lib/utils";
import type { EventType } from "@/lib/types";

const ALL_EVENT_TYPES: EventType[] = [
  "push",
  "pr_opened",
  "pr_merged",
  "pr_closed",
  "ci_pass",
  "ci_fail",
  "drift_detected",
  "cascade_started",
  "cascade_completed",
];

const EVENT_TYPE_LABELS: Record<EventType, string> = {
  push: "Push",
  pr_opened: "PR Opened",
  pr_merged: "PR Merged",
  pr_closed: "PR Closed",
  ci_pass: "CI Pass",
  ci_fail: "CI Fail",
  drift_detected: "Drift",
  cascade_started: "Cascade Start",
  cascade_completed: "Cascade Done",
};

interface EventFilterBarProps {
  readonly repoNames: string[];
  readonly selectedRepos: string[];
  readonly selectedTypes: EventType[];
  readonly onRepoToggle: (repo: string) => void;
  readonly onTypeToggle: (type: EventType) => void;
}

export function EventFilterBar({
  repoNames,
  selectedRepos,
  selectedTypes,
  onRepoToggle,
  onTypeToggle,
}: EventFilterBarProps) {
  return (
    <div data-testid="event-filter" className="border-b border-mist-grey/20 p-3">
      {repoNames.length > 0 && (
        <div className="mb-2">
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-cream/40">
            Repos
          </p>
          <div className="flex flex-wrap gap-1">
            {repoNames.map((repo) => (
              <button
                key={repo}
                data-testid={`filter-repo-${repo}`}
                onClick={() => onRepoToggle(repo)}
                className={cn(
                  "rounded px-1.5 py-0.5 text-[10px] transition-colors",
                  selectedRepos.includes(repo)
                    ? "bg-goldenrod/20 text-goldenrod"
                    : "bg-cream/5 text-cream/40 hover:text-cream/60",
                )}
              >
                {repo}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-cream/40">
          Types
        </p>
        <div className="flex flex-wrap gap-1">
          {ALL_EVENT_TYPES.map((type) => (
            <button
              key={type}
              data-testid={`filter-type-${type}`}
              onClick={() => onTypeToggle(type)}
              className={cn(
                "rounded px-1.5 py-0.5 text-[10px] transition-colors",
                selectedTypes.includes(type)
                  ? "bg-goldenrod/20 text-goldenrod"
                  : "bg-cream/5 text-cream/40 hover:text-cream/60",
              )}
            >
              {EVENT_TYPE_LABELS[type]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
