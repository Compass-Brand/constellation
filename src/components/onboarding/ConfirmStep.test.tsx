import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { ConfirmStep } from "./ConfirmStep";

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

describe("ConfirmStep", () => {
  const defaultProps = {
    workspaceName: "my-workspace",
    org: "acme-corp",
    repoCount: 5,
    depCount: 3,
    localPath: "/home/user/repos",
    defaultBranch: "main",
    repos: ["repo-a", "repo-b"],
    dependencies: { "repo-a": ["repo-b"] },
    onNameChange: vi.fn(),
    onBranchChange: vi.fn(),
    onCreate: vi.fn(),
    isCreating: false,
  };

  it("should render heading", () => {
    render(<ConfirmStep {...defaultProps} />);
    expect(screen.getByText(/confirm workspace/i)).toBeInTheDocument();
  });

  it("should display workspace name input with current value", () => {
    render(<ConfirmStep {...defaultProps} />);
    const input = screen.getByTestId("workspace-name-input");
    expect(input).toHaveValue("my-workspace");
  });

  it("should call onNameChange when workspace name is edited", async () => {
    const onNameChange = vi.fn();
    const user = userEvent.setup();

    render(<ConfirmStep {...defaultProps} onNameChange={onNameChange} />);
    const input = screen.getByTestId("workspace-name-input");
    await user.clear(input);
    await user.type(input, "new-name");
    expect(onNameChange).toHaveBeenCalled();
  });

  it("should display org name", () => {
    render(<ConfirmStep {...defaultProps} />);
    expect(screen.getByText("acme-corp")).toBeInTheDocument();
  });

  it("should display repo count", () => {
    render(<ConfirmStep {...defaultProps} />);
    expect(screen.getByText("5")).toBeInTheDocument();
  });

  it("should display dependency count", () => {
    render(<ConfirmStep {...defaultProps} />);
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("should display local path", () => {
    render(<ConfirmStep {...defaultProps} />);
    expect(screen.getByText("/home/user/repos")).toBeInTheDocument();
  });

  it("should display default branch input", () => {
    render(<ConfirmStep {...defaultProps} />);
    const input = screen.getByTestId("default-branch-input");
    expect(input).toHaveValue("main");
  });

  it("should call onCreate when create button is clicked", async () => {
    const onCreate = vi.fn();
    const user = userEvent.setup();

    render(<ConfirmStep {...defaultProps} onCreate={onCreate} />);
    await user.click(screen.getByTestId("create-workspace-button"));
    expect(onCreate).toHaveBeenCalled();
  });

  it("should show loading state when creating", () => {
    render(<ConfirmStep {...defaultProps} isCreating={true} />);
    expect(screen.getByTestId("create-workspace-button")).toBeDisabled();
    expect(screen.getByText(/creating/i)).toBeInTheDocument();
  });

  it("should render mini-graph preview", () => {
    render(<ConfirmStep {...defaultProps} />);
    expect(screen.getByTestId("mini-graph")).toBeInTheDocument();
  });

  it("should hide local path when null", () => {
    render(<ConfirmStep {...defaultProps} localPath={null} />);
    expect(screen.queryByText("/home/user/repos")).not.toBeInTheDocument();
  });
});
