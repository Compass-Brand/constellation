import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { CascadePreview, CascadeResult } from "@/lib/types";
import { CascadePreviewDialog } from "./CascadePreviewDialog";

const mockPreview: CascadePreview = {
  cascade_id: "cascade-001",
  trigger_repo: "core",
  paths: [
    {
      from_repo: "core",
      to_repo: "api",
      branch_name: "cascade/core-update",
      pr_title: "Update core dependency",
    },
    {
      from_repo: "core",
      to_repo: "web",
      branch_name: "cascade/core-update",
      pr_title: "Update core dependency in web",
    },
  ],
  total_prs: 2,
};

const mockSuccessResult: CascadeResult = {
  cascade_id: "cascade-001",
  created_prs: [
    { repo: "api", pr_number: 10, pr_url: "https://github.com/org/api/pull/10" },
    { repo: "web", pr_number: 20, pr_url: "https://github.com/org/web/pull/20" },
  ],
  status: "success",
};

const mockPartialResult: CascadeResult = {
  cascade_id: "cascade-001",
  created_prs: [
    { repo: "api", pr_number: 10, pr_url: "https://github.com/org/api/pull/10" },
  ],
  status: "partial",
  error: "Failed to create PR for web",
};

describe("CascadePreviewDialog", () => {
  const defaultProps = {
    onExecute: vi.fn(),
    onClose: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render nothing when preview is null", () => {
    const { container } = render(
      <CascadePreviewDialog
        preview={null}
        result={null}
        isExecuting={false}
        {...defaultProps}
      />,
    );
    expect(container.innerHTML).toBe("");
  });

  it("should show cascade path in preview mode", () => {
    render(
      <CascadePreviewDialog
        preview={mockPreview}
        result={null}
        isExecuting={false}
        {...defaultProps}
      />,
    );

    expect(screen.getByTestId("cascade-dialog")).toBeInTheDocument();
    expect(screen.getByTestId("cascade-path")).toBeInTheDocument();
    expect(screen.getByText("Update core dependency")).toBeInTheDocument();
    expect(screen.getByText(/2 PR.*will be created/)).toBeInTheDocument();
  });

  it("should call onExecute when execute button is clicked", async () => {
    const onExecute = vi.fn();
    const user = userEvent.setup();

    render(
      <CascadePreviewDialog
        preview={mockPreview}
        result={null}
        isExecuting={false}
        {...defaultProps}
        onExecute={onExecute}
      />,
    );

    await user.click(screen.getByTestId("execute-cascade"));
    expect(onExecute).toHaveBeenCalledWith("cascade-001");
  });

  it("should show progress view when executing", () => {
    render(
      <CascadePreviewDialog
        preview={mockPreview}
        result={null}
        isExecuting={true}
        {...defaultProps}
      />,
    );

    expect(screen.getByTestId("cascade-progress")).toBeInTheDocument();
    expect(screen.queryByTestId("execute-cascade")).not.toBeInTheDocument();
  });

  it("should show success summary after completion", () => {
    render(
      <CascadePreviewDialog
        preview={mockPreview}
        result={mockSuccessResult}
        isExecuting={false}
        {...defaultProps}
      />,
    );

    expect(screen.getByTestId("cascade-summary")).toHaveTextContent(
      "All 2 PRs created successfully",
    );
  });

  it("should handle partial failure result", () => {
    render(
      <CascadePreviewDialog
        preview={mockPreview}
        result={mockPartialResult}
        isExecuting={false}
        {...defaultProps}
      />,
    );

    expect(screen.getByTestId("cascade-summary")).toHaveTextContent(
      "1 of 2 PRs created",
    );
  });

  it("should call onClose when close button is clicked", async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();

    render(
      <CascadePreviewDialog
        preview={mockPreview}
        result={null}
        isExecuting={false}
        {...defaultProps}
        onClose={onClose}
      />,
    );

    await user.click(screen.getByTestId("close-cascade"));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
