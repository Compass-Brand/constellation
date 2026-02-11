import { useState } from "react";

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
          <div key={repo} data-testid={`dep-row-${repo}`} className="rounded-md border border-mist-grey/50">
            <button
              onClick={() => setExpandedRepo(isExpanded ? null : repo)}
              className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-cream"
            >
              <span className="font-medium text-charcoal">{repo}</span>
              <span className="text-xs text-charcoal/40">
                {deps.length > 0 ? `${deps.length} dep${deps.length > 1 ? "s" : ""}` : "no deps"}
              </span>
            </button>

            {isExpanded && (
              <div className="border-t border-mist-grey/50 px-3 py-2">
                {deps.length === 0 && (
                  <p className="text-xs text-charcoal/40">No dependencies yet</p>
                )}

                <div className="flex flex-wrap gap-1">
                  {deps.map((dep) => (
                    <span
                      key={dep}
                      data-testid={`dep-chip-${repo}-${dep}`}
                      className="flex items-center gap-1 rounded-full bg-charcoal/10 px-2 py-0.5 text-xs"
                    >
                      {dep}
                      {autoDeps.includes(dep) && (
                        <span className="rounded bg-sage/20 px-1 text-sage">submodule</span>
                      )}
                      <button
                        data-testid={`remove-dep-${repo}-${dep}`}
                        onClick={() => onRemove(repo, dep)}
                        className="ml-0.5 text-charcoal/40 hover:text-charcoal"
                      >
                        x
                      </button>
                    </span>
                  ))}
                </div>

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
                    className="mt-1 text-xs text-goldenrod hover:underline"
                  >
                    + Add dependency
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
    <div className="mt-1 flex items-center gap-1">
      <select
        data-testid={`add-dep-select-${repo}`}
        onChange={(e) => {
          if (e.target.value) onAdd(e.target.value);
        }}
        className="rounded border border-mist-grey px-2 py-1 text-xs"
        defaultValue=""
      >
        <option value="" disabled>
          Select repo...
        </option>
        {options.map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>
      <button onClick={onCancel} className="text-xs text-charcoal/40 hover:text-charcoal">
        Cancel
      </button>
    </div>
  );
}
