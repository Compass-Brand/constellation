import { DependencyList } from "./DependencyList";
import { MiniGraph } from "./MiniGraph";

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
  return (
    <div className="flex flex-col" data-testid="dependency-editor-step">
      <h2 className="mb-4 text-center font-headline text-2xl font-bold text-charcoal">
        Define dependencies
      </h2>
      <p className="mb-4 text-center text-sm text-charcoal/60">
        Declare which repositories depend on each other.
      </p>

      {hasCycles && (
        <div
          data-testid="cycle-error"
          className="mb-4 rounded-md bg-red-50 px-4 py-2 text-sm text-red-700"
        >
          Circular dependency detected. Remove an edge to continue.
        </div>
      )}

      <div className="flex gap-4">
        <div className="w-3/5 overflow-y-auto" style={{ maxHeight: "400px" }}>
          <DependencyList
            repos={repos}
            dependencies={dependencies}
            autoDetected={autoDetected}
            onAdd={onAdd}
            onRemove={onRemove}
          />
        </div>
        <div className="w-2/5" style={{ minHeight: "300px" }}>
          <MiniGraph repos={repos} dependencies={dependencies} hasCycles={hasCycles} />
        </div>
      </div>
    </div>
  );
}
