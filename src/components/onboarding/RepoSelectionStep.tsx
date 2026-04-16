import { useState, useMemo } from "react";
import type { RepoNode } from "@/lib/types";

interface RepoSelectionStepProps {
  readonly orgRepos: RepoNode[];
  readonly localRepos: string[];
  readonly selectedRepos: string[];
  readonly onToggle: (name: string) => void;
  readonly onSelectAll: () => void;
  readonly onDeselectAll: () => void;
}

interface MergedRepo {
  name: string;
  defaultBranch: string;
  source: "GitHub" | "Local" | "Both";
}

export function RepoSelectionStep({
  orgRepos,
  localRepos,
  selectedRepos,
  onToggle,
  onSelectAll,
  onDeselectAll,
}: RepoSelectionStepProps) {
  const [search, setSearch] = useState("");

  const mergedRepos = useMemo((): MergedRepo[] => {
    const localSet = new Set(localRepos);
    const orgSet = new Set(orgRepos.map((r) => r.name));
    const result: MergedRepo[] = [];

    for (const repo of orgRepos) {
      result.push({
        name: repo.name,
        defaultBranch: repo.default_branch,
        source: localSet.has(repo.name) ? "Both" : "GitHub",
      });
    }

    for (const name of localRepos) {
      if (!orgSet.has(name)) {
        result.push({ name, defaultBranch: "main", source: "Local" });
      }
    }

    return result.sort((a, b) => a.name.localeCompare(b.name));
  }, [orgRepos, localRepos]);

  const filteredRepos = useMemo(() => {
    if (!search) return mergedRepos;
    const lower = search.toLowerCase();
    return mergedRepos.filter((r) => r.name.toLowerCase().includes(lower));
  }, [mergedRepos, search]);

  return (
    <div className="flex flex-col items-center" data-testid="repo-selection-step">
      <div className="w-full max-w-lg rounded-lg border border-mist-grey bg-white p-8 shadow-sm">
        <h2 className="mb-6 text-center font-headline text-2xl font-bold text-charcoal">
          Select repositories
        </h2>

        <div className="mb-4 flex items-center gap-2">
          <input
            data-testid="repo-search"
            type="text"
            placeholder="Filter repositories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 rounded-md border border-mist-grey px-3 py-2 text-sm text-charcoal outline-none focus:border-goldenrod"
          />
        </div>

        <div className="mb-3 flex gap-2">
          <button
            data-testid="select-all-button"
            onClick={onSelectAll}
            className="rounded-md border border-goldenrod/40 px-3 py-1 text-xs text-goldenrod transition-colors hover:bg-goldenrod/10"
          >
            Select All
          </button>
          <button
            data-testid="deselect-all-button"
            onClick={onDeselectAll}
            className="rounded-md border border-goldenrod/40 px-3 py-1 text-xs text-goldenrod transition-colors hover:bg-goldenrod/10"
          >
            Deselect All
          </button>
          <span className="ml-auto text-xs text-charcoal/50">
            {selectedRepos.length} of {mergedRepos.length} selected
          </span>
        </div>

        <div className="max-h-64 overflow-y-auto rounded-md border border-mist-grey">
          {filteredRepos.map((repo) => (
            <label
              key={repo.name}
              data-testid={`repo-toggle-${repo.name}`}
              className="flex cursor-pointer items-center gap-3 border-b border-mist-grey/50 px-4 py-2 last:border-b-0 hover:bg-cream"
            >
              <input
                type="checkbox"
                data-testid={`repo-checkbox-${repo.name}`}
                checked={selectedRepos.includes(repo.name)}
                onChange={() => onToggle(repo.name)}
                className="h-4 w-4 rounded accent-goldenrod"
              />
              <span className="flex-1 text-sm font-medium text-charcoal">
                {repo.name}
              </span>
              <SourceBadge source={repo.source} />
              <span className="text-xs text-charcoal/40">{repo.defaultBranch}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

function SourceBadge({ source }: { readonly source: "GitHub" | "Local" | "Both" }) {
  const colors = {
    GitHub: "bg-blue-100 text-blue-700",
    Local: "bg-green-100 text-green-700",
    Both: "bg-amber-100 text-amber-700",
  };

  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${colors[source]}`}>
      {source}
    </span>
  );
}
