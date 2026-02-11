import { useRef, useEffect, useCallback, useState } from "react";
import cytoscape, { type Core, type EventObject } from "cytoscape";
import { GitBranch, Maximize, ZoomIn, ZoomOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { graphStyles } from "./graphStyles";
import { layoutOptions, type LayoutMode } from "./graphLayouts";
import type { Graph } from "@/lib/types";

interface DependencyGraphProps {
  readonly graph: Graph | null;
  readonly onNodeClick?: (repoName: string) => void;
  readonly onEdgeClick?: (fromRepo: string, toRepo: string) => void;
}

function graphToElements(graph: Graph) {
  const nodes = graph.nodes.map((node) => ({
    data: {
      id: node.name,
      label: node.name,
      status: node.status,
      fullName: node.full_name,
    },
  }));

  const edges = graph.edges.map((edge) => ({
    data: {
      id: `${edge.from_repo}->${edge.to_repo}`,
      source: edge.from_repo,
      target: edge.to_repo,
      isStale: edge.is_stale,
      depType: edge.dep_type,
    },
  }));

  return [...nodes, ...edges];
}

export function DependencyGraph({
  graph,
  onNodeClick,
  onEdgeClick,
}: DependencyGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<Core | null>(null);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>("hierarchical");

  useEffect(() => {
    if (!containerRef.current) return;

    const cy = cytoscape({
      container: containerRef.current,
      style: graphStyles,
      layout: layoutOptions[layoutMode],
      minZoom: 0.2,
      maxZoom: 3,
      wheelSensitivity: 0.3,
    });

    cyRef.current = cy;

    return () => {
      cy.destroy();
      cyRef.current = null;
    };
  // Only re-create on mount
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const cy = cyRef.current;
    if (!cy || !graph) return;

    cy.elements().remove();
    cy.add(graphToElements(graph));
    cy.layout(layoutOptions[layoutMode]).run();
  }, [graph, layoutMode]);

  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;

    const handleNodeTap = (evt: EventObject) => {
      const nodeId = evt.target.id() as string;
      onNodeClick?.(nodeId);
    };

    const handleEdgeTap = (evt: EventObject) => {
      const source = evt.target.data("source") as string;
      const target = evt.target.data("target") as string;
      onEdgeClick?.(source, target);
    };

    cy.on("tap", "node", handleNodeTap);
    cy.on("tap", "edge", handleEdgeTap);

    return () => {
      cy.off("tap", "node", handleNodeTap);
      cy.off("tap", "edge", handleEdgeTap);
    };
  }, [onNodeClick, onEdgeClick]);

  const handleFit = useCallback(() => {
    cyRef.current?.fit(undefined, 40);
  }, []);

  const handleZoomIn = useCallback(() => {
    const cy = cyRef.current;
    if (cy) cy.zoom(cy.zoom() * 1.3);
  }, []);

  const handleZoomOut = useCallback(() => {
    const cy = cyRef.current;
    if (cy) cy.zoom(cy.zoom() / 1.3);
  }, []);

  const toggleLayout = useCallback(() => {
    setLayoutMode((prev) =>
      prev === "hierarchical" ? "force-directed" : "hierarchical",
    );
  }, []);

  return (
    <div data-testid="graph-container" className="relative h-full w-full">
      <div ref={containerRef} className="h-full w-full" />

      <div className="absolute right-3 top-3 flex flex-col gap-1">
        <button
          data-testid="layout-toggle"
          onClick={toggleLayout}
          className={cn(
            "rounded bg-charcoal/80 p-2 text-cream/80 transition-colors",
            "hover:bg-charcoal hover:text-cream",
          )}
          aria-label={`Switch to ${layoutMode === "hierarchical" ? "force-directed" : "hierarchical"} layout`}
          title={`Current: ${layoutMode}`}
        >
          <GitBranch size={16} />
        </button>
        <button
          onClick={handleZoomIn}
          className="rounded bg-charcoal/80 p-2 text-cream/80 hover:bg-charcoal hover:text-cream"
          aria-label="Zoom in"
        >
          <ZoomIn size={16} />
        </button>
        <button
          onClick={handleZoomOut}
          className="rounded bg-charcoal/80 p-2 text-cream/80 hover:bg-charcoal hover:text-cream"
          aria-label="Zoom out"
        >
          <ZoomOut size={16} />
        </button>
        <button
          onClick={handleFit}
          className="rounded bg-charcoal/80 p-2 text-cream/80 hover:bg-charcoal hover:text-cream"
          aria-label="Fit to screen"
        >
          <Maximize size={16} />
        </button>
      </div>
    </div>
  );
}
