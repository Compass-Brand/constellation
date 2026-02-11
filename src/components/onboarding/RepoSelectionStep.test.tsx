import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { RepoSelectionStep } from "./RepoSelectionStep";
import type { RepoNode } from "@/lib/types";

const mockOrgRepos: RepoNode[] = [
  { name: "repo-a", full_name: "org/repo-a", status: "up_to_date", default_branch: "main", tags: [], local_path: null },
  { name: "repo-b", full_name: "org/repo-b", status: "prs_active", default_branch: "develop", tags: [], local_path: null },
];

describe("RepoSelectionStep", () => {
  it("should render heading", () => {
    render(
      <RepoSelectionStep
        orgRepos={mockOrgRepos}
        localRepos={[]}
        selectedRepos={[]}
        onToggle={() => {}}
        onSelectAll={() => {}}
        onDeselectAll={() => {}}
      />,
    );
    expect(screen.getByText(/select repositories/i)).toBeInTheDocument();
  });

  it("should display org repos with GitHub badge", () => {
    render(
      <RepoSelectionStep
        orgRepos={mockOrgRepos}
        localRepos={[]}
        selectedRepos={[]}
        onToggle={() => {}}
        onSelectAll={() => {}}
        onDeselectAll={() => {}}
      />,
    );
    expect(screen.getByText("repo-a")).toBeInTheDocument();
    expect(screen.getByText("repo-b")).toBeInTheDocument();
    expect(screen.getAllByText("GitHub")).toHaveLength(2);
  });

  it("should display local repos with Local badge", () => {
    render(
      <RepoSelectionStep
        orgRepos={[]}
        localRepos={["local-repo"]}
        selectedRepos={[]}
        onToggle={() => {}}
        onSelectAll={() => {}}
        onDeselectAll={() => {}}
      />,
    );
    expect(screen.getByText("local-repo")).toBeInTheDocument();
    expect(screen.getByText("Local")).toBeInTheDocument();
  });

  it("should display Both badge for repos in both sources", () => {
    render(
      <RepoSelectionStep
        orgRepos={mockOrgRepos}
        localRepos={["repo-a"]}
        selectedRepos={[]}
        onToggle={() => {}}
        onSelectAll={() => {}}
        onDeselectAll={() => {}}
      />,
    );
    expect(screen.getByText("Both")).toBeInTheDocument();
  });

  it("should call onToggle when repo is clicked", async () => {
    const onToggle = vi.fn();
    const user = userEvent.setup();

    render(
      <RepoSelectionStep
        orgRepos={mockOrgRepos}
        localRepos={[]}
        selectedRepos={[]}
        onToggle={onToggle}
        onSelectAll={() => {}}
        onDeselectAll={() => {}}
      />,
    );

    await user.click(screen.getByTestId("repo-toggle-repo-a"));
    expect(onToggle).toHaveBeenCalledWith("repo-a");
  });

  it("should show checked state for selected repos", () => {
    render(
      <RepoSelectionStep
        orgRepos={mockOrgRepos}
        localRepos={[]}
        selectedRepos={["repo-a"]}
        onToggle={() => {}}
        onSelectAll={() => {}}
        onDeselectAll={() => {}}
      />,
    );
    const checkbox = screen.getByTestId("repo-checkbox-repo-a");
    expect(checkbox).toBeChecked();
  });

  it("should call onSelectAll when select all is clicked", async () => {
    const onSelectAll = vi.fn();
    const user = userEvent.setup();

    render(
      <RepoSelectionStep
        orgRepos={mockOrgRepos}
        localRepos={[]}
        selectedRepos={[]}
        onToggle={() => {}}
        onSelectAll={onSelectAll}
        onDeselectAll={() => {}}
      />,
    );

    await user.click(screen.getByTestId("select-all-button"));
    expect(onSelectAll).toHaveBeenCalled();
  });

  it("should call onDeselectAll when deselect all is clicked", async () => {
    const onDeselectAll = vi.fn();
    const user = userEvent.setup();

    render(
      <RepoSelectionStep
        orgRepos={mockOrgRepos}
        localRepos={[]}
        selectedRepos={["repo-a"]}
        onToggle={() => {}}
        onSelectAll={() => {}}
        onDeselectAll={onDeselectAll}
      />,
    );

    await user.click(screen.getByTestId("deselect-all-button"));
    expect(onDeselectAll).toHaveBeenCalled();
  });

  it("should filter repos by search input", async () => {
    const user = userEvent.setup();

    render(
      <RepoSelectionStep
        orgRepos={mockOrgRepos}
        localRepos={[]}
        selectedRepos={[]}
        onToggle={() => {}}
        onSelectAll={() => {}}
        onDeselectAll={() => {}}
      />,
    );

    await user.type(screen.getByTestId("repo-search"), "repo-a");
    expect(screen.getByText("repo-a")).toBeInTheDocument();
    expect(screen.queryByText("repo-b")).not.toBeInTheDocument();
  });

  it("should show default branch for repos", () => {
    render(
      <RepoSelectionStep
        orgRepos={mockOrgRepos}
        localRepos={[]}
        selectedRepos={[]}
        onToggle={() => {}}
        onSelectAll={() => {}}
        onDeselectAll={() => {}}
      />,
    );
    expect(screen.getByText("main")).toBeInTheDocument();
    expect(screen.getByText("develop")).toBeInTheDocument();
  });
});
