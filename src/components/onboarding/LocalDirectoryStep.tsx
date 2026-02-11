import { open } from "@tauri-apps/plugin-dialog";

interface LocalDirectoryStepProps {
  readonly localPath: string | null;
  readonly onSelect: (path: string) => void;
  readonly onSkip: () => void;
  readonly isScanning: boolean;
}

export function LocalDirectoryStep({
  localPath,
  onSelect,
  onSkip,
  isScanning,
}: LocalDirectoryStepProps) {
  const handleBrowse = async () => {
    const selected = await open({ directory: true });
    if (selected !== null) {
      onSelect(selected as string);
    }
  };

  return (
    <div className="flex flex-col items-center" data-testid="local-directory-step">
      <div className="w-full max-w-md rounded-lg border border-mist-grey bg-white p-8 shadow-sm">
        <h2 className="mb-2 text-center font-headline text-2xl font-bold text-charcoal">
          Point to your local workspace
        </h2>
        <p className="mb-6 text-center text-sm text-charcoal/60">
          Optional. Select a directory containing your cloned repositories.
        </p>

        <div className="flex flex-col items-center gap-4">
          <button
            data-testid="browse-button"
            onClick={handleBrowse}
            disabled={isScanning}
            className="rounded-full bg-goldenrod px-6 py-2 text-white transition-colors hover:bg-goldenrod/90 disabled:opacity-50"
          >
            Browse...
          </button>

          {localPath && (
            <div className="w-full rounded-md bg-cream px-4 py-2 text-center">
              <code className="text-sm text-charcoal">{localPath}</code>
            </div>
          )}

          {isScanning && (
            <div data-testid="scanning-indicator" className="flex items-center gap-2 text-sm text-charcoal/60">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-goldenrod border-t-transparent" />
              Scanning directory...
            </div>
          )}
        </div>

        <div className="mt-8 flex justify-center gap-3">
          <button
            data-testid="skip-button"
            onClick={onSkip}
            className="rounded-full bg-charcoal/10 px-6 py-2 text-sm text-charcoal transition-colors hover:bg-charcoal/20"
          >
            Skip
          </button>
        </div>
      </div>
    </div>
  );
}
