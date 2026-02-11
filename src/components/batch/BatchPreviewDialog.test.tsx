import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { BatchPreview, BatchResult } from "@/lib/types";
import { BatchPreviewDialog } from "./BatchPreviewDialog";

const mockPreview: BatchPreview = {
  batch_id: "batch-001",
  promotions: [
    {
      from_repo: "core",
      to_repo: "api",
      branch_name: "batch/promote",
      pr_title: "Promote core to api",
    },
    {
      from_repo: "core",
      to_repo: "web",
      branch_name: "batch/promote",
      pr_title: "Promote core to web",
    },
  ],
  merge_order: ["api", "web"],
  total_prs: 2,
};

const mockSuccessResult: BatchResult = {
  batch_id: "batch-001",
  created_prs: [
    { repo: "api", pr_number: 10, pr_url: "https://github.com/org/api/pull/10" },
    { repo: "web", pr_number: 20, pr_url: "https://github.com/org/web/pull/20" },
  ],
  status: "success",
};

describe("BatchPreviewDialog", () => {
  const defaultProps = {
    onExecute: vi.fn(),
    onClose: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render nothing when preview is null", () => {
    const { container } = render(
      <BatchPreviewDialog
        preview={null}
        result={null}
        isExecuting={false}
        {...defaultProps}
      />,
    );
    expect(container.innerHTML).toBe("");
  });

  it("should show merge order in preview mode", () => {
    render(
      <BatchPreviewDialog
        preview={mockPreview}
        result={null}
        isExecuting={false}
        {...defaultProps}
      />,
    );

    expect(screen.getByTestId("batch-dialog")).toBeInTheDocument();
    expect(screen.getByTestId("batch-merge-order")).toBeInTheDocument();
    expect(screen.getByText("api")).toBeInTheDocument();
    expect(screen.getByText("web")).toBeInTheDocument();
  });

  it("should call onExecute when execute button is clicked", async () => {
    const onExecute = vi.fn();
    const user = userEvent.setup();

    render(
      <BatchPreviewDialog
        preview={mockPreview}
        result={null}
        isExecuting={false}
        {...defaultProps}
        onExecute={onExecute}
      />,
    );

    await user.click(screen.getByTestId("execute-batch"));
    expect(onExecute).toHaveBeenCalledWith("batch-001");
  });

  it("should show progress view when executing", () => {
    render(
      <BatchPreviewDialog
        preview={mockPreview}
        result={null}
        isExecuting={true}
        {...defaultProps}
      />,
    );

    expect(screen.getByTestId("batch-progress")).toBeInTheDocument();
    expect(screen.queryByTestId("execute-batch")).not.toBeInTheDocument();
  });

  it("should show success summary after completion", () => {
    render(
      <BatchPreviewDialog
        preview={mockPreview}
        result={mockSuccessResult}
        isExecuting={false}
        {...defaultProps}
      />,
    );

    expect(screen.getByTestId("batch-summary")).toHaveTextContent(
      "All 2 PRs created successfully",
    );
  });

  it("should call onClose when close button is clicked", async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();

    render(
      <BatchPreviewDialog
        preview={mockPreview}
        result={null}
        isExecuting={false}
        {...defaultProps}
        onClose={onClose}
      />,
    );

    await user.click(screen.getByTestId("close-batch"));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
