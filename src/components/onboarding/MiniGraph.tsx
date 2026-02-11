import { useRef, useEffect, useMemo } from "react";
import cytoscape from "cytoscape";
import type { StylesheetCSS, StylesheetStyle } from "cytoscape";

type Stylesheet = StylesheetCSS | StylesheetStyle;

interface MiniGraphProps {
  readonly repos: string[];
  readonly dependencies: Record<string, string[]>;
  readonly hasCycles?: boolean;
}

const miniGraphStyles: Stylesheet[] = [
  {
    selector: "node",
    style: {
      label: "data(label)",
      "text-valign": "bottom",
      "text-halign": "center",
      "text-margin-y": 6,
      "background-color": "#5C6B7F",
      color: "#1A1A1A",
      "font-size": "11px",
      "font-family": "Inter, sans-serif",
      "font-weight": 500,
      width: 28,
      height: 28,
      "text-wrap": "ellipsis",
      "text-max-width": "100px",
      "border-width": 2,
      "border-color": "#FFFFFF",
      "overlay-opacity": 0,
    },
  },
  {
    selector: "node[?hasOutgoing]",
    style: {
      "background-color": "#C2A676",
      width: 32,
      height: 32,
    },
  },
  {
    selector: "node[?isRoot]",
    style: {
      "background-color": "#4A5D4E",
      width: 36,
      height: 36,
      "font-weight": 600,
    },
  },
  {
    selector: "edge",
    style: {
      width: 1.5,
      "line-color": "#C2A676",
      "target-arrow-color": "#C2A676",
      "target-arrow-shape": "triangle",
      "curve-style": "bezier",
      "arrow-scale": 0.6,
      opacity: 0.5,
    },
  },
];

const cycleEdgeStyle: Stylesheet[] = [
  {
    selector: "edge",
    style: {
      "line-color": "#A05040",
      "target-arrow-color": "#A05040",
      opacity: 0.7,
    },
  },
];

export function MiniGraph({ repos, dependencies, hasCycles = false }: MiniGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<cytoscape.Core | null>(null);

  const hasEdges = useMemo(
    () => Object.values(dependencies).some((deps) => deps.length > 0),
    [dependencies],
  );

  const elements = useMemo(() => {
    const depTargets = new Set(Object.values(dependencies).flat());
    const hasOutgoing = new Set(
      Object.entries(dependencies)
        .filter(([, deps]) => deps.length > 0)
        .map(([repo]) => repo),
    );

    // Only show nodes that participate in at least one dependency
    const connectedRepos = repos.filter(
      (name) => hasOutgoing.has(name) || depTargets.has(name),
    );

    const nodes = connectedRepos.map((name) => ({
      data: {
        id: name,
        label: name,
        isRoot: hasOutgoing.has(name) && !depTargets.has(name),
        hasOutgoing: hasOutgoing.has(name),
      },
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

    const cy = cytoscape({
      container: containerRef.current,
      elements,
      style: [...miniGraphStyles, ...(hasCycles ? cycleEdgeStyle : [])] as cytoscape.StylesheetCSS[],
      layout: {
        name: "breadthfirst",
        directed: true,
        padding: 32,
        spacingFactor: 1.8,
        avoidOverlap: true,
      },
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
        <div className="flex h-full flex-col items-center justify-center gap-2">
          <div className="h-12 w-12 rounded-full border-2 border-dashed border-mist-grey" />
          <p className="text-sm text-charcoal/30">Add dependencies to see the graph</p>
        </div>
      )}
      <div
        ref={containerRef}
        className={`h-full w-full ${hasEdges ? "" : "hidden"}`}
      />
    </div>
  );
}
