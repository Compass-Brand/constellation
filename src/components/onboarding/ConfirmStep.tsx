import { MiniGraph } from "./MiniGraph";

interface ConfirmStepProps {
  readonly workspaceName: string;
  readonly org: string | null;
  readonly repoCount: number;
  readonly depCount: number;
  readonly localPath: string | null;
  readonly defaultBranch: string;
  readonly repos: string[];
  readonly dependencies: Record<string, string[]>;
  readonly onNameChange: (name: string) => void;
  readonly onBranchChange: (branch: string) => void;
  readonly onCreate: () => void;
  readonly isCreating: boolean;
}

export function ConfirmStep({
  workspaceName,
  org,
  repoCount,
  depCount,
  localPath,
  defaultBranch,
  repos,
  dependencies,
  onNameChange,
  onBranchChange,
  onCreate,
  isCreating,
}: ConfirmStepProps) {
  return (
    <div className="flex flex-col items-center" data-testid="confirm-step">
      <h2 className="mb-4 text-center font-headline text-2xl font-bold text-charcoal">
        Confirm workspace
      </h2>

      <div className="flex w-full max-w-2xl gap-6">
        <div className="flex-1 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-charcoal/60">
              Workspace Name
            </label>
            <input
              data-testid="workspace-name-input"
              type="text"
              value={workspaceName}
              onChange={(e) => onNameChange(e.target.value)}
              className="w-full rounded-md border border-mist-grey px-3 py-2 text-sm text-charcoal outline-none focus:border-goldenrod"
            />
          </div>

          <div className="rounded-md border border-mist-grey bg-cream/50 p-4">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-charcoal/60">Organization</dt>
                <dd className="font-medium text-charcoal">{org}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-charcoal/60">Repositories</dt>
                <dd className="font-medium text-charcoal">{repoCount}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-charcoal/60">Dependencies</dt>
                <dd className="font-medium text-charcoal">{depCount}</dd>
              </div>
              {localPath && (
                <div className="flex justify-between">
                  <dt className="text-charcoal/60">Local Path</dt>
                  <dd className="font-medium text-charcoal">{localPath}</dd>
                </div>
              )}
            </dl>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-charcoal/60">
              Default Branch
            </label>
            <input
              data-testid="default-branch-input"
              type="text"
              value={defaultBranch}
              onChange={(e) => onBranchChange(e.target.value)}
              className="w-full rounded-md border border-mist-grey px-3 py-2 text-sm text-charcoal outline-none focus:border-goldenrod"
            />
          </div>

          <button
            data-testid="create-workspace-button"
            onClick={onCreate}
            disabled={isCreating}
            className="w-full rounded-full bg-goldenrod px-6 py-2 text-white transition-colors hover:bg-goldenrod/90 disabled:opacity-50"
          >
            {isCreating ? (
              <span className="flex items-center justify-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Creating...
              </span>
            ) : (
              "Create Workspace"
            )}
          </button>
        </div>

        <div className="flex-1" style={{ minHeight: "300px" }}>
          <MiniGraph repos={repos} dependencies={dependencies} />
        </div>
      </div>
    </div>
  );
}
