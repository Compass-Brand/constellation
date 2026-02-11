import { useState, useCallback, useMemo } from "react";
import { CheckCircle, XCircle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { DriftInfo } from "@/lib/types";

const CI_ICONS = {
  passing: { icon: CheckCircle, color: "text-sage" },
  failing: { icon: XCircle, color: "text-burnt-clay" },
  pending: { icon: Clock, color: "text-amber-caution" },
} as const;

function formatTimeBehind(hours: number): string {
  if (hours < 1) return "<1h";
  if (hours < 24) return `${Math.floor(hours)}h`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
}

interface DriftOverviewProps {
  readonly driftItems: DriftInfo[];
  readonly onPromoteSelected: (repoNames: string[]) => void;
}

export function DriftOverview({ driftItems, onPromoteSelected }: DriftOverviewProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const allRepoNames = useMemo(
    () => driftItems.map((d) => d.repo_name),
    [driftItems],
  );

  const handleToggle = useCallback((repo: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(repo)) {
        next.delete(repo);
      } else {
        next.add(repo);
      }
      return next;
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    setSelected(new Set(allRepoNames));
  }, [allRepoNames]);

  const handleDeselectAll = useCallback(() => {
    setSelected(new Set());
  }, []);

  const handlePromote = useCallback(() => {
    onPromoteSelected(Array.from(selected));
  }, [selected, onPromoteSelected]);

  return (
    <div data-testid="drift-overview" className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="font-headline text-lg font-bold text-charcoal">
          Drift Overview
        </h2>
        <div className="flex gap-2">
          <button
            data-testid="select-all"
            onClick={handleSelectAll}
            className="text-xs text-goldenrod hover:underline"
          >
            Select All
          </button>
          <button
            data-testid="deselect-all"
            onClick={handleDeselectAll}
            className="text-xs text-charcoal/50 hover:underline"
          >
            Deselect All
          </button>
        </div>
      </div>

      {driftItems.length === 0 ? (
        <p className="text-sm text-charcoal/50">No drifted repositories</p>
      ) : (
        <div className="overflow-x-auto rounded border border-mist-grey">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-mist-grey bg-charcoal/5">
                <th className="px-3 py-2 text-left font-medium text-charcoal/60" />
                <th className="px-3 py-2 text-left font-medium text-charcoal/60">Repo</th>
                <th className="px-3 py-2 text-left font-medium text-charcoal/60">Dependency</th>
                <th className="px-3 py-2 text-right font-medium text-charcoal/60">Behind</th>
                <th className="px-3 py-2 text-right font-medium text-charcoal/60">Time</th>
                <th className="px-3 py-2 text-center font-medium text-charcoal/60">CI</th>
              </tr>
            </thead>
            <tbody>
              {driftItems.map((item) => {
                const ciConfig = CI_ICONS[item.upstream_ci_status];
                const CiIcon = ciConfig.icon;
                return (
                  <tr
                    key={`${item.repo_name}-${item.dependency}`}
                    className="border-b border-mist-grey/50 last:border-0"
                  >
                    <td className="px-3 py-2">
                      <input
                        type="checkbox"
                        data-testid={`drift-check-${item.repo_name}`}
                        checked={selected.has(item.repo_name)}
                        onChange={() => handleToggle(item.repo_name)}
                        className="accent-goldenrod"
                      />
                    </td>
                    <td className="px-3 py-2 font-medium text-charcoal">
                      {item.repo_name}
                    </td>
                    <td className="px-3 py-2 text-charcoal/70">
                      {item.dependency}
                    </td>
                    <td className="px-3 py-2 text-right text-charcoal/70">
                      {item.commits_behind} commit{item.commits_behind !== 1 ? "s" : ""}
                    </td>
                    <td className="px-3 py-2 text-right text-charcoal/70">
                      {formatTimeBehind(item.time_behind_hours)}
                    </td>
                    <td className="px-3 py-2 text-center">
                      <CiIcon size={14} className={cn("inline", ciConfig.color)} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <button
        data-testid="promote-selected"
        onClick={handlePromote}
        disabled={selected.size === 0}
        className={cn(
          "self-end rounded-md bg-goldenrod px-4 py-2 text-xs font-medium text-charcoal",
          "transition-colors hover:bg-goldenrod/90",
          "disabled:cursor-not-allowed disabled:opacity-50",
        )}
      >
        Promote Selected ({selected.size})
      </button>
    </div>
  );
}
