import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { DependencyEditorStep } from "./DependencyEditorStep";

vi.mock("cytoscape", () => {
  const mockCy = {
    mount: vi.fn(),
    unmount: vi.fn(),
    destroy: vi.fn(),
    json: vi.fn(),
    layout: vi.fn(() => ({ run: vi.fn() })),
    on: vi.fn(),
    resize: vi.fn(),
  };
  return { default: vi.fn(() => mockCy) };
});

describe("DependencyEditorStep", () => {
  const defaultProps = {
    repos: ["repo-a", "repo-b", "repo-c"],
    dependencies: {} as Record<string, string[]>,
    autoDetected: {} as Record<string, string[]>,
    hasCycles: false,
    onAdd: vi.fn(),
    onRemove: vi.fn(),
  };

  it("should render heading", () => {
    render(<DependencyEditorStep {...defaultProps} />);
    expect(screen.getByText(/define dependencies/i)).toBeInTheDocument();
  });

  it("should render repo rows in dependency list", () => {
    render(<DependencyEditorStep {...defaultProps} />);
    expect(screen.getByTestId("dep-row-repo-a")).toBeInTheDocument();
    expect(screen.getByTestId("dep-row-repo-b")).toBeInTheDocument();
    expect(screen.getByTestId("dep-row-repo-c")).toBeInTheDocument();
  });

  it("should show cycle error banner when hasCycles is true", () => {
    render(<DependencyEditorStep {...defaultProps} hasCycles={true} />);
    expect(screen.getByTestId("cycle-error")).toBeInTheDocument();
  });

  it("should not show cycle error when hasCycles is false", () => {
    render(<DependencyEditorStep {...defaultProps} hasCycles={false} />);
    expect(screen.queryByTestId("cycle-error")).not.toBeInTheDocument();
  });

  it("should render mini-graph container", () => {
    render(<DependencyEditorStep {...defaultProps} />);
    expect(screen.getByTestId("mini-graph")).toBeInTheDocument();
  });

  it("should show existing dependencies when row is expanded", async () => {
    const user = userEvent.setup();
    render(
      <DependencyEditorStep
        {...defaultProps}
        dependencies={{ "repo-a": ["repo-b"] }}
      />,
    );
    await user.click(screen.getByText("repo-a"));
    expect(screen.getByTestId("dep-chip-repo-a-repo-b")).toBeInTheDocument();
  });

  it("should call onRemove when dependency chip remove is clicked", async () => {
    const onRemove = vi.fn();
    const user = userEvent.setup();

    render(
      <DependencyEditorStep
        {...defaultProps}
        dependencies={{ "repo-a": ["repo-b"] }}
        onRemove={onRemove}
      />,
    );

    await user.click(screen.getByText("repo-a"));
    await user.click(screen.getByTestId("remove-dep-repo-a-repo-b"));
    expect(onRemove).toHaveBeenCalledWith("repo-a", "repo-b");
  });

  it("should show submodule badge for auto-detected deps", async () => {
    const user = userEvent.setup();
    render(
      <DependencyEditorStep
        {...defaultProps}
        dependencies={{ "repo-a": ["repo-b"] }}
        autoDetected={{ "repo-a": ["repo-b"] }}
      />,
    );
    await user.click(screen.getByText("repo-a"));
    expect(screen.getByText("submodule")).toBeInTheDocument();
  });

  it("should show hint when no dependencies exist", () => {
    render(<DependencyEditorStep {...defaultProps} />);
    expect(screen.getByText(/add dependencies to see the graph/i)).toBeInTheDocument();
  });
});
