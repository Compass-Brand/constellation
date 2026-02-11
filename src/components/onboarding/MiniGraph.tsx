import { useRef, useEffect, useMemo } from "react";
import cytoscape from "cytoscape";
import { graphStyles } from "@/components/graph/graphStyles";
import { layoutOptions } from "@/components/graph/graphLayouts";

interface MiniGraphProps {
  readonly repos: string[];
  readonly dependencies: Record<string, string[]>;
  readonly hasCycles?: boolean;
}

export function MiniGraph({ repos, dependencies, hasCycles = false }: MiniGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<cytoscape.Core | null>(null);

  const hasEdges = useMemo(
    () => Object.values(dependencies).some((deps) => deps.length > 0),
    [dependencies],
  );

  const elements = useMemo(() => {
    const nodes = repos.map((name) => ({
      data: { id: name, label: name },
    }));

    const edges: { data: { id: string; source: string; target: string } }[] = [];
    for (const [repo, deps] of Object.entries(dependencies)) {
      for (const dep of deps) {
        if (repos.includes(dep)) {
          edges.push({
            data: { id: `${repo}->${dep}`, source: repo, target: dep },
          });
        }
      }
    }

    return [...nodes, ...edges];
  }, [repos, dependencies]);

  useEffect(() => {
    if (!containerRef.current || !hasEdges) {
      if (cyRef.current) {
        cyRef.current.destroy();
        cyRef.current = null;
      }
      return;
    }

    const cycleStyle = hasCycles
      ? [{ selector: "edge", style: { "line-color": "#A05040", "target-arrow-color": "#A05040" } }]
      : [];

    const cy = cytoscape({
      container: containerRef.current,
      elements,
      style: [...graphStyles, ...cycleStyle] as cytoscape.StylesheetCSS[],
      layout: layoutOptions.hierarchical,
      userZoomingEnabled: false,
      userPanningEnabled: false,
      boxSelectionEnabled: false,
      autoungrabify: true,
    });

    cyRef.current = cy;

    return () => {
      cy.destroy();
      cyRef.current = null;
    };
  }, [elements, hasEdges, hasCycles]);

  return (
    <div data-testid="mini-graph" className="relative h-full w-full">
      {!hasEdges && (
        <div className="flex h-full items-center justify-center text-sm text-charcoal/40">
          Add dependencies to see the graph
        </div>
      )}
      <div
        ref={containerRef}
        className={`h-full w-full ${hasEdges ? "" : "hidden"}`}
      />
    </div>
  );
}
