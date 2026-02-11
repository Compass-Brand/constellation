import { ArrowRight } from "lucide-react";
import type { CascadePath } from "@/lib/types";

interface CascadePathViewProps {
  readonly paths: CascadePath[];
}

export function CascadePathView({ paths }: CascadePathViewProps) {
  return (
    <div data-testid="cascade-path" className="space-y-2">
      {paths.map((path, index) => (
        <div
          key={`${path.from_repo}-${path.to_repo}`}
          className="flex items-center gap-2 rounded border border-mist-grey bg-cream p-2 text-xs"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-charcoal text-[10px] font-bold text-cream">
            {index + 1}
          </span>
          <span className="font-medium text-charcoal">{path.from_repo}</span>
          <ArrowRight size={12} className="text-charcoal/40" />
          <span className="font-medium text-charcoal">{path.to_repo}</span>
          <span className="ml-auto truncate text-charcoal/50">
            {path.pr_title}
          </span>
        </div>
      ))}
    </div>
  );
}
