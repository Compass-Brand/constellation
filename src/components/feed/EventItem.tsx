import {
  ArrowUp,
  GitPullRequest,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Zap,
  GitMerge,
} from "lucide-react";
import type { Event, EventType } from "@/lib/types";

const EVENT_ICONS: Record<EventType, typeof ArrowUp> = {
  push: ArrowUp,
  pr_opened: GitPullRequest,
  pr_merged: GitMerge,
  pr_closed: GitPullRequest,
  ci_pass: CheckCircle,
  ci_fail: XCircle,
  drift_detected: AlertTriangle,
  cascade_started: Zap,
  cascade_completed: Zap,
};

const EVENT_COLORS: Record<EventType, string> = {
  push: "text-sage",
  pr_opened: "text-slate",
  pr_merged: "text-sage",
  pr_closed: "text-charcoal/50",
  ci_pass: "text-sage",
  ci_fail: "text-burnt-clay",
  drift_detected: "text-amber-caution",
  cascade_started: "text-goldenrod",
  cascade_completed: "text-goldenrod",
};

function formatRelativeTime(timestamp: string): string {
  const now = Date.now();
  const then = new Date(timestamp).getTime();
  const diffMs = now - then;
  const diffMins = Math.floor(diffMs / 60_000);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

interface EventItemProps {
  readonly event: Event;
  readonly onClick?: (repoName: string) => void;
}

export function EventItem({ event, onClick }: EventItemProps) {
  const Icon = EVENT_ICONS[event.event_type];
  const colorClass = EVENT_COLORS[event.event_type];

  return (
    <button
      data-testid={`event-item-${event.id}`}
      onClick={() => onClick?.(event.repo_name)}
      className="flex w-full items-start gap-2.5 border-b border-mist-grey/20 px-3 py-2.5 text-left transition-colors hover:bg-cream/5"
    >
      <span className={`mt-0.5 flex-shrink-0 ${colorClass}`}>
        <Icon size={14} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-medium text-cream">
          {event.repo_name}
        </p>
        <p className="truncate text-xs text-cream/60">{event.description}</p>
        <p className="mt-0.5 text-[10px] text-cream/40">
          {formatRelativeTime(event.timestamp)}
        </p>
      </div>
    </button>
  );
}
