import { Zap, Layers, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

interface ActionButtonsProps {
  readonly repoFullName: string;
  readonly onStartCascade: () => void;
  readonly onIncludeInBatch: () => void;
}

export function ActionButtons({
  repoFullName,
  onStartCascade,
  onIncludeInBatch,
}: ActionButtonsProps) {
  const githubUrl = `https://github.com/${repoFullName}`;

  return (
    <div data-testid="action-buttons" className="flex flex-col gap-2 pt-1">
      <button
        data-testid="cascade-button"
        onClick={onStartCascade}
        className={cn(
          "flex items-center gap-2 rounded-md bg-goldenrod px-3 py-2",
          "text-xs font-medium text-charcoal transition-colors",
          "hover:bg-goldenrod/90",
        )}
      >
        <Zap size={14} />
        Start Cascade
      </button>
      <button
        data-testid="batch-button"
        onClick={onIncludeInBatch}
        className={cn(
          "flex items-center gap-2 rounded-md border border-mist-grey px-3 py-2",
          "text-xs font-medium text-charcoal transition-colors",
          "hover:bg-charcoal/5",
        )}
      >
        <Layers size={14} />
        Include in Batch
      </button>
      <a
        href={githubUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "flex items-center gap-2 rounded-md border border-mist-grey px-3 py-2",
          "text-xs font-medium text-charcoal transition-colors",
          "hover:bg-charcoal/5",
        )}
      >
        <ExternalLink size={14} />
        Open on GitHub
      </a>
    </div>
  );
}
