import { useState } from "react";
import { ChevronDown, ChevronRight, GitBranch, Plus, X } from "lucide-react";

interface DependencyListProps {
  readonly repos: string[];
  readonly dependencies: Record<string, string[]>;
  readonly autoDetected: Record<string, string[]>;
  readonly onAdd: (repo: string, dependsOn: string) => void;
  readonly onRemove: (repo: string, dependsOn: string) => void;
}

export function DependencyList({
  repos,
  dependencies,
  autoDetected,
  onAdd,
  onRemove,
}: DependencyListProps) {
  const [expandedRepo, setExpandedRepo] = useState<string | null>(null);
  const [addingFor, setAddingFor] = useState<string | null>(null);

  return (
    <div className="space-y-1">
      {repos.map((repo) => {
        const deps = dependencies[repo] ?? [];
        const autoDeps = autoDetected[repo] ?? [];
        const isExpanded = expandedRepo === repo;

        return (
          <div
            key={repo}
            data-testid={`dep-row-${repo}`}
            className={`rounded-lg border transition-colors ${
              isExpanded
                ? "border-goldenrod/30 bg-white shadow-sm"
                : "border-transparent hover:border-mist-grey hover:bg-white/60"
            }`}
          >
            <button
              onClick={() => setExpandedRepo(isExpanded ? null : repo)}
              className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm"
            >
              <span className="text-charcoal/30">
                {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </span>
              <GitBranch size={14} className={deps.length > 0 ? "text-goldenrod" : "text-charcoal/20"} />
              <span className="flex-1 font-medium text-charcoal">{repo}</span>
              {deps.length > 0 && (
                <span className="rounded-full bg-goldenrod/10 px-2 py-0.5 text-xs font-medium text-goldenrod">
                  {deps.length}
                </span>
              )}
            </button>

            {isExpanded && (
              <div className="border-t border-mist-grey/50 px-3 pb-3 pt-2">
                {deps.length === 0 && (
                  <p className="py-1 text-xs text-charcoal/30">No dependencies declared</p>
                )}

                {deps.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {deps.map((dep) => (
                      <span
                        key={dep}
                        data-testid={`dep-chip-${repo}-${dep}`}
                        className="flex items-center gap-1.5 rounded-full border border-mist-grey bg-cream/50 px-2.5 py-1 text-xs text-charcoal"
                      >
                        {dep}
                        {autoDeps.includes(dep) && (
                          <span className="rounded bg-sage/15 px-1 py-0.5 text-[10px] font-medium text-sage">
                            auto
                          </span>
                        )}
                        <button
                          data-testid={`remove-dep-${repo}-${dep}`}
                          onClick={() => onRemove(repo, dep)}
                          className="ml-0.5 rounded-full p-0.5 text-charcoal/30 transition-colors hover:bg-burnt-clay/10 hover:text-burnt-clay"
                        >
                          <X size={10} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {addingFor === repo ? (
                  <AddDependencyDropdown
                    repo={repo}
                    repos={repos}
                    existing={deps}
                    onAdd={(dependsOn) => {
                      onAdd(repo, dependsOn);
                      setAddingFor(null);
                    }}
                    onCancel={() => setAddingFor(null)}
                  />
                ) : (
                  <button
                    onClick={() => setAddingFor(repo)}
                    className="mt-2 flex items-center gap-1 text-xs text-goldenrod transition-colors hover:text-goldenrod/80"
                  >
                    <Plus size={12} />
                    Add dependency
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function AddDependencyDropdown({
  repo,
  repos,
  existing,
  onAdd,
  onCancel,
}: {
  readonly repo: string;
  readonly repos: string[];
  readonly existing: string[];
  readonly onAdd: (dependsOn: string) => void;
  readonly onCancel: () => void;
}) {
  const options = repos.filter((r) => r !== repo && !existing.includes(r));

  return (
    <div className="mt-2 flex items-center gap-2">
      <select
        data-testid={`add-dep-select-${repo}`}
        onChange={(e) => {
          if (e.target.value) onAdd(e.target.value);
        }}
        className="flex-1 rounded-lg border border-mist-grey bg-white px-2.5 py-1.5 text-xs text-charcoal focus:border-goldenrod focus:outline-none"
        defaultValue=""
      >
        <option value="" disabled>
          Select repository...
        </option>
        {options.map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>
      <button
        onClick={onCancel}
        className="rounded-md px-2 py-1 text-xs text-charcoal/40 transition-colors hover:bg-charcoal/5 hover:text-charcoal"
      >
        Cancel
      </button>
    </div>
  );
}
