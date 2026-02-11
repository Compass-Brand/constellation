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
      "text-valign": "bottom",
      "text-halign": "center",
      "text-margin-y": 8,
      "background-color": "#5C6B7F",
      color: "#1A1A1A",
      "font-size": "12px",
      "font-family": "Inter, sans-serif",
      "font-weight": 500,
      width: 36,
      height: 36,
      "text-wrap": "wrap",
      "text-max-width": "120px",
      "border-width": 2,
      "border-color": "#FFFFFF",
      "overlay-opacity": 0,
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
      "border-width": 3,
      "border-color": "#A05040",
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
      width: 1.5,
      "line-color": "#C2A676",
      "target-arrow-color": "#C2A676",
      "target-arrow-shape": "triangle",
      "curve-style": "bezier",
      "arrow-scale": 0.7,
      opacity: 0.6,
    },
  },
  {
    selector: "edge[?isStale]",
    style: {
      "line-color": "#A05040",
      "target-arrow-color": "#A05040",
      "line-style": "dashed",
      "line-dash-pattern": [6, 3],
      opacity: 0.8,
    },
  },
];

export { STATUS_COLORS };
