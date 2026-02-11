import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { RepoDetail } from "@/lib/types";
import { RepoDetailPanel } from "./RepoDetailPanel";

const mockDetail: RepoDetail = {
  node: {
    name: "core",
    full_name: "org/core",
    status: "up_to_date",
    default_branch: "main",
    tags: ["library"],
    local_path: null,
  },
  open_prs: [
    {
      number: 42,
      title: "Add new feature",
      state: "open",
      author: "octocat",
      ci_status: "passing",
      url: "https://github.com/org/core/pull/42",
      labels: [],
      created_at: "2025-02-10T10:00:00Z",
      updated_at: "2025-02-10T12:00:00Z",
    },
  ],
  recent_commits: [
    {
      sha: "abc123def456",
      message: "Fix serialization bug",
      author: "octocat",
      date: "2025-02-10T11:00:00Z",
      url: "https://github.com/org/core/commit/abc123def456",
    },
  ],
  upstream_deps: [
    {
      from_repo: "core",
      to_repo: "utils",
      dep_type: "submodule",
      current_commit: "aaa111",
      latest_commit: "bbb222",
      is_stale: true,
    },
  ],
  downstream_deps: [
    {
      from_repo: "api",
      to_repo: "core",
      dep_type: "package",
      current_commit: "ccc333",
      latest_commit: "ccc333",
      is_stale: false,
    },
  ],
};

describe("RepoDetailPanel", () => {
  const defaultProps = {
    onClose: vi.fn(),
    onStartCascade: vi.fn(),
    onIncludeInBatch: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render panel with all sections when detail is provided", () => {
    render(
      <RepoDetailPanel detail={mockDetail} isLoading={false} {...defaultProps} />,
    );

    expect(screen.getByTestId("detail-panel")).toBeInTheDocument();
    expect(screen.getByTestId("status-bar")).toBeInTheDocument();
    expect(screen.getByTestId("dependency-list")).toBeInTheDocument();
    expect(screen.getByTestId("pr-list")).toBeInTheDocument();
    expect(screen.getByTestId("commit-list")).toBeInTheDocument();
    expect(screen.getByTestId("action-buttons")).toBeInTheDocument();
  });

  it("should show loading skeleton when loading", () => {
    render(
      <RepoDetailPanel detail={null} isLoading={true} {...defaultProps} />,
    );

    expect(screen.getByTestId("detail-loading")).toBeInTheDocument();
  });

  it("should call onClose when close button is clicked", async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();

    render(
      <RepoDetailPanel
        detail={mockDetail}
        isLoading={false}
        {...defaultProps}
        onClose={onClose}
      />,
    );

    await user.click(screen.getByTestId("close-detail"));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("should render repo name and status badge", () => {
    render(
      <RepoDetailPanel detail={mockDetail} isLoading={false} {...defaultProps} />,
    );

    expect(screen.getByText("core")).toBeInTheDocument();
    expect(screen.getByTestId("status-badge")).toHaveTextContent("Up to date");
  });

  it("should render PR list with correct data", () => {
    render(
      <RepoDetailPanel detail={mockDetail} isLoading={false} {...defaultProps} />,
    );

    expect(screen.getByText(/#42 Add new feature/)).toBeInTheDocument();
    expect(screen.getByText("by octocat")).toBeInTheDocument();
  });

  it("should render commit list with truncated sha", () => {
    render(
      <RepoDetailPanel detail={mockDetail} isLoading={false} {...defaultProps} />,
    );

    expect(screen.getByText("Fix serialization bug")).toBeInTheDocument();
    expect(screen.getByText(/abc123d/)).toBeInTheDocument();
  });

  it("should render action buttons", async () => {
    const user = userEvent.setup();

    render(
      <RepoDetailPanel detail={mockDetail} isLoading={false} {...defaultProps} />,
    );

    expect(screen.getByTestId("cascade-button")).toBeInTheDocument();
    expect(screen.getByTestId("batch-button")).toBeInTheDocument();

    await user.click(screen.getByTestId("cascade-button"));
    expect(defaultProps.onStartCascade).toHaveBeenCalledWith("core");

    await user.click(screen.getByTestId("batch-button"));
    expect(defaultProps.onIncludeInBatch).toHaveBeenCalledWith("core");
  });

  it("should apply translate-x-full class when closed", () => {
    render(
      <RepoDetailPanel detail={null} isLoading={false} {...defaultProps} />,
    );

    expect(screen.getByTestId("detail-panel")).toHaveClass("translate-x-full");
  });
});
