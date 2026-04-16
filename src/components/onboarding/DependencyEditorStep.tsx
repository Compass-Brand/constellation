import { DependencyList } from "./DependencyList";
import { MiniGraph } from "./MiniGraph";
import { AlertTriangle } from "lucide-react";

interface DependencyEditorStepProps {
  readonly repos: string[];
  readonly dependencies: Record<string, string[]>;
  readonly autoDetected: Record<string, string[]>;
  readonly hasCycles: boolean;
  readonly onAdd: (repo: string, dependsOn: string) => void;
  readonly onRemove: (repo: string, dependsOn: string) => void;
}

export function DependencyEditorStep({
  repos,
  dependencies,
  autoDetected,
  hasCycles,
  onAdd,
  onRemove,
}: DependencyEditorStepProps) {
  const totalDeps = Object.values(dependencies).reduce((sum, deps) => sum + deps.length, 0);

  return (
    <div className="flex min-h-0 flex-1 flex-col" data-testid="dependency-editor-step">
      <h2 className="mb-2 text-center font-headline text-2xl font-bold text-charcoal">
        Define dependencies
      </h2>
      <p className="mb-6 text-center text-sm text-charcoal/50">
        Declare which repositories depend on each other.
      </p>

      {hasCycles && (
        <div
          data-testid="cycle-error"
          className="mb-4 flex items-center gap-2 rounded-lg border border-burnt-clay/20 bg-burnt-clay/5 px-4 py-3 text-sm text-burnt-clay"
        >
          <AlertTriangle size={16} />
          Circular dependency detected. Remove an edge to continue.
        </div>
      )}

      <div className="flex min-h-0 flex-1 gap-6">
        <div className="w-2/5 overflow-y-auto pr-2">
          <div className="mb-3 flex items-baseline justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-charcoal/40">
              Repositories
            </h3>
            {totalDeps > 0 && (
              <span className="text-xs text-charcoal/30">
                {totalDeps} {totalDeps === 1 ? "dependency" : "dependencies"}
              </span>
            )}
          </div>
          <DependencyList
            repos={repos}
            dependencies={dependencies}
            autoDetected={autoDetected}
            onAdd={onAdd}
            onRemove={onRemove}
          />
        </div>
        <div className="w-3/5 min-h-0 rounded-xl border border-mist-grey bg-white p-4 shadow-sm">
          <MiniGraph repos={repos} dependencies={dependencies} hasCycles={hasCycles} />
        </div>
      </div>
    </div>
  );
}
