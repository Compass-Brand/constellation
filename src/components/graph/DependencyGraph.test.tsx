import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Graph } from "@/lib/types";

// Mock cytoscape since jsdom doesn't support canvas/WebGL
const mockLayout = { run: vi.fn() };
const mockCy = {
  on: vi.fn(),
  off: vi.fn(),
  destroy: vi.fn(),
  fit: vi.fn(),
  zoom: vi.fn(() => 1),
  elements: vi.fn(() => ({ remove: vi.fn() })),
  add: vi.fn(),
  layout: vi.fn(() => mockLayout),
};

vi.mock("cytoscape", () => ({
  default: vi.fn(() => mockCy),
}));

// Import after mock setup
import { DependencyGraph } from "./DependencyGraph";

const mockGraph: Graph = {
  nodes: [
    {
      name: "core",
      full_name: "org/core",
      status: "up_to_date",
      default_branch: "main",
      tags: [],
      local_path: null,
    },
    {
      name: "api",
      full_name: "org/api",
      status: "updates_available",
      default_branch: "main",
      tags: [],
      local_path: null,
    },
  ],
  edges: [
    {
      from_repo: "api",
      to_repo: "core",
      dep_type: "submodule",
      current_commit: "abc123",
      latest_commit: "def456",
      is_stale: true,
    },
  ],
  last_updated: "2025-02-10T12:00:00Z",
};

describe("DependencyGraph", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render graph container", () => {
    render(<DependencyGraph graph={mockGraph} />);
    expect(screen.getByTestId("graph-container")).toBeInTheDocument();
  });

  it("should render layout toggle button", () => {
    render(<DependencyGraph graph={mockGraph} />);
    expect(screen.getByTestId("layout-toggle")).toBeInTheDocument();
  });

  it("should toggle layout mode when layout button is clicked", async () => {
    const user = userEvent.setup();
    render(<DependencyGraph graph={mockGraph} />);

    const button = screen.getByTestId("layout-toggle");
    expect(button).toHaveAttribute(
      "aria-label",
      "Switch to force-directed layout",
    );

    await user.click(button);

    expect(button).toHaveAttribute(
      "aria-label",
      "Switch to hierarchical layout",
    );
  });

  it("should call onNodeClick callback when registered", () => {
    const onNodeClick = vi.fn();
    render(<DependencyGraph graph={mockGraph} onNodeClick={onNodeClick} />);

    // Verify cytoscape event listener was registered
    expect(mockCy.on).toHaveBeenCalledWith("tap", "node", expect.any(Function));
  });

  it("should call onEdgeClick callback when registered", () => {
    const onEdgeClick = vi.fn();
    render(<DependencyGraph graph={mockGraph} onEdgeClick={onEdgeClick} />);

    expect(mockCy.on).toHaveBeenCalledWith("tap", "edge", expect.any(Function));
  });

  it("should add graph elements when graph data is provided", () => {
    render(<DependencyGraph graph={mockGraph} />);

    expect(mockCy.add).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ data: expect.objectContaining({ id: "core" }) }),
        expect.objectContaining({ data: expect.objectContaining({ id: "api" }) }),
        expect.objectContaining({
          data: expect.objectContaining({ source: "api", target: "core" }),
        }),
      ]),
    );
  });
});
