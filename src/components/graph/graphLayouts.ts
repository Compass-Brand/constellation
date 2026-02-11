import type { LayoutOptions } from "cytoscape";

export type LayoutMode = "hierarchical" | "force-directed";

export const layoutOptions: Record<LayoutMode, LayoutOptions> = {
  hierarchical: {
    name: "breadthfirst",
    directed: true,
    padding: 40,
    spacingFactor: 1.5,
    avoidOverlap: true,
  },
  "force-directed": {
    name: "cose",
    padding: 40,
    nodeRepulsion: () => 8000,
    idealEdgeLength: () => 120,
    edgeElasticity: () => 100,
    gravity: 0.5,
    animate: true,
    animationDuration: 300,
  } as LayoutOptions,
};
