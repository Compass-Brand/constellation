import { ArrowUp, ArrowDown, AlertTriangle } from "lucide-react";
import type { DependencyEdge } from "@/lib/types";

interface DependencyListProps {
  readonly upstream: DependencyEdge[];
  readonly downstream: DependencyEdge[];
}

function DepItem({ edge, direction }: { readonly edge: DependencyEdge; readonly direction: "up" | "down" }) {
  const Icon = direction === "up" ? ArrowUp : ArrowDown;
  const repoName = direction === "up" ? edge.to_repo : edge.from_repo;

  return (
    <div className="flex items-center gap-2 py-1 text-xs">
      <Icon size={12} className="text-charcoal/40" />
      <span className="text-charcoal">{repoName}</span>
      <span className="text-charcoal/40">({edge.dep_type})</span>
      {edge.is_stale && (
        <AlertTriangle size={12} className="text-amber-caution" />
      )}
    </div>
  );
}

export function DependencyList({ upstream, downstream }: DependencyListProps) {
  return (
    <div data-testid="dependency-list" className="border-b border-mist-grey pb-3">
      <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-charcoal/50">
        Dependencies
      </h3>
      {upstream.length > 0 && (
        <div className="mb-1">
          <p className="text-[10px] text-charcoal/40">Upstream</p>
          {upstream.map((edge) => (
            <DepItem key={`${edge.from_repo}-${edge.to_repo}`} edge={edge} direction="up" />
          ))}
        </div>
      )}
      {downstream.length > 0 && (
        <div>
          <p className="text-[10px] text-charcoal/40">Downstream</p>
          {downstream.map((edge) => (
            <DepItem key={`${edge.from_repo}-${edge.to_repo}`} edge={edge} direction="down" />
          ))}
        </div>
      )}
      {upstream.length === 0 && downstream.length === 0 && (
        <p className="text-xs text-charcoal/40">No dependencies</p>
      )}
    </div>
  );
}
