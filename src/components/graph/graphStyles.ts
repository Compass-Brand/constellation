import type { StylesheetCSS, StylesheetStyle } from "cytoscape";

type Stylesheet = StylesheetCSS | StylesheetStyle;

const STATUS_COLORS: Record<string, string> = {
  up_to_date: "#4A5D4E",
  updates_available: "#D4A84B",
  ci_failing: "#A05040",
  prs_active: "#5C6B7F",
};

export const graphStyles: Stylesheet[] = [
  {
    selector: "node",
    style: {
      label: "data(label)",
      "text-valign": "center",
      "text-halign": "center",
      "background-color": "#5C6B7F",
      color: "#F7F5F0",
      "font-size": "11px",
      "font-family": "Inter, sans-serif",
      width: 50,
      height: 50,
      "text-wrap": "wrap",
      "text-max-width": "80px",
      "border-width": 2,
      "border-color": "#1A1A1A",
    },
  },
  {
    selector: "node[status = 'up_to_date']",
    style: {
      "background-color": STATUS_COLORS.up_to_date,
    },
  },
  {
    selector: "node[status = 'updates_available']",
    style: {
      "background-color": STATUS_COLORS.updates_available,
    },
  },
  {
    selector: "node[status = 'ci_failing']",
    style: {
      "background-color": STATUS_COLORS.ci_failing,
    },
  },
  {
    selector: "node[status = 'prs_active']",
    style: {
      "background-color": STATUS_COLORS.prs_active,
      "border-width": 3,
      "border-color": "#C2A676",
    },
  },
  {
    selector: "node:selected",
    style: {
      "border-width": 3,
      "border-color": "#C2A676",
    },
  },
  {
    selector: "edge",
    style: {
      width: 2,
      "line-color": "#5C6B7F",
      "target-arrow-color": "#5C6B7F",
      "target-arrow-shape": "triangle",
      "curve-style": "bezier",
      "arrow-scale": 0.8,
    },
  },
  {
    selector: "edge[?isStale]",
    style: {
      "line-color": "#A05040",
      "target-arrow-color": "#A05040",
      "line-style": "dashed",
      "line-dash-pattern": [6, 3],
    },
  },
];

export { STATUS_COLORS };
