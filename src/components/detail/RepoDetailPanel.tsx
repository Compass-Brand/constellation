import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { StatusBar } from "./StatusBar";
import { DependencyList } from "./DependencyList";
import { PullRequestList } from "./PullRequestList";
import { CommitList } from "./CommitList";
import { ActionButtons } from "./ActionButtons";
import type { RepoDetail } from "@/lib/types";

interface RepoDetailPanelProps {
  readonly detail: RepoDetail | null;
  readonly isLoading: boolean;
  readonly onClose: () => void;
  readonly onStartCascade: (repoName: string) => void;
  readonly onIncludeInBatch: (repoName: string) => void;
}

export function RepoDetailPanel({
  detail,
  isLoading,
  onClose,
  onStartCascade,
  onIncludeInBatch,
}: RepoDetailPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  const isOpen = detail !== null || isLoading;

  return (
    <div
      ref={panelRef}
      data-testid="detail-panel"
      className={cn(
        "absolute right-0 top-0 h-full w-[400px] border-l border-mist-grey bg-cream",
        "transform overflow-y-auto shadow-lg transition-transform duration-300",
        isOpen ? "translate-x-0" : "translate-x-full",
      )}
    >
      <div className="flex items-center justify-between border-b border-mist-grey p-4">
        <h3 className="font-headline text-sm font-semibold text-charcoal">
          Repository Details
        </h3>
        <button
          data-testid="close-detail"
          onClick={onClose}
          className="rounded p-1 text-charcoal/50 transition-colors hover:bg-charcoal/5 hover:text-charcoal"
          aria-label="Close detail panel"
        >
          <X size={16} />
        </button>
      </div>

      <div className="space-y-4 p-4">
        {isLoading && (
          <div data-testid="detail-loading" className="space-y-3">
            <div className="h-6 w-32 animate-pulse rounded bg-mist-grey" />
            <div className="h-4 w-48 animate-pulse rounded bg-mist-grey" />
            <div className="h-4 w-40 animate-pulse rounded bg-mist-grey" />
          </div>
        )}

        {detail && (
          <>
            <StatusBar
              node={detail.node}
              openPrCount={detail.open_prs.filter((pr) => pr.state === "open").length}
            />
            <DependencyList
              upstream={detail.upstream_deps}
              downstream={detail.downstream_deps}
            />
            <PullRequestList pullRequests={detail.open_prs} />
            <CommitList commits={detail.recent_commits} />
            <ActionButtons
              repoFullName={detail.node.full_name}
              onStartCascade={() => onStartCascade(detail.node.name)}
              onIncludeInBatch={() => onIncludeInBatch(detail.node.name)}
            />
          </>
        )}
      </div>
    </div>
  );
}
