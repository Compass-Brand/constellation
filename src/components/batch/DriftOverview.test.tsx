import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { DriftInfo } from "@/lib/types";
import { DriftOverview } from "./DriftOverview";

const mockDrift: DriftInfo[] = [
  {
    repo_name: "api",
    dependency: "core",
    commits_behind: 5,
    time_behind_hours: 48,
    upstream_ci_status: "passing",
  },
  {
    repo_name: "web",
    dependency: "core",
    commits_behind: 3,
    time_behind_hours: 12,
    upstream_ci_status: "failing",
  },
  {
    repo_name: "mobile",
    dependency: "core",
    commits_behind: 1,
    time_behind_hours: 2,
    upstream_ci_status: "pending",
  },
];

describe("DriftOverview", () => {
  const onPromoteSelected = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render drift table with all items", () => {
    render(
      <DriftOverview driftItems={mockDrift} onPromoteSelected={onPromoteSelected} />,
    );

    expect(screen.getByTestId("drift-overview")).toBeInTheDocument();
    expect(screen.getByText("api")).toBeInTheDocument();
    expect(screen.getByText("web")).toBeInTheDocument();
    expect(screen.getByText("mobile")).toBeInTheDocument();
  });

  it("should select and deselect individual repos via checkboxes", async () => {
    const user = userEvent.setup();
    render(
      <DriftOverview driftItems={mockDrift} onPromoteSelected={onPromoteSelected} />,
    );

    const apiCheck = screen.getByTestId("drift-check-api") as HTMLInputElement;
    expect(apiCheck.checked).toBe(false);

    await user.click(apiCheck);
    expect(apiCheck.checked).toBe(true);

    await user.click(apiCheck);
    expect(apiCheck.checked).toBe(false);
  });

  it("should select all repos when Select All is clicked", async () => {
    const user = userEvent.setup();
    render(
      <DriftOverview driftItems={mockDrift} onPromoteSelected={onPromoteSelected} />,
    );

    await user.click(screen.getByTestId("select-all"));

    expect((screen.getByTestId("drift-check-api") as HTMLInputElement).checked).toBe(true);
    expect((screen.getByTestId("drift-check-web") as HTMLInputElement).checked).toBe(true);
    expect((screen.getByTestId("drift-check-mobile") as HTMLInputElement).checked).toBe(true);
  });

  it("should deselect all repos when Deselect All is clicked", async () => {
    const user = userEvent.setup();
    render(
      <DriftOverview driftItems={mockDrift} onPromoteSelected={onPromoteSelected} />,
    );

    await user.click(screen.getByTestId("select-all"));
    await user.click(screen.getByTestId("deselect-all"));

    expect((screen.getByTestId("drift-check-api") as HTMLInputElement).checked).toBe(false);
    expect((screen.getByTestId("drift-check-web") as HTMLInputElement).checked).toBe(false);
    expect((screen.getByTestId("drift-check-mobile") as HTMLInputElement).checked).toBe(false);
  });

  it("should call onPromoteSelected with selected repo names", async () => {
    const user = userEvent.setup();
    render(
      <DriftOverview driftItems={mockDrift} onPromoteSelected={onPromoteSelected} />,
    );

    await user.click(screen.getByTestId("drift-check-api"));
    await user.click(screen.getByTestId("drift-check-web"));
    await user.click(screen.getByTestId("promote-selected"));

    expect(onPromoteSelected).toHaveBeenCalledWith(
      expect.arrayContaining(["api", "web"]),
    );
  });

  it("should disable promote button when nothing is selected", () => {
    render(
      <DriftOverview driftItems={mockDrift} onPromoteSelected={onPromoteSelected} />,
    );

    expect(screen.getByTestId("promote-selected")).toBeDisabled();
  });

  it("should show empty message when there are no drift items", () => {
    render(
      <DriftOverview driftItems={[]} onPromoteSelected={onPromoteSelected} />,
    );

    expect(screen.getByText("No drifted repositories")).toBeInTheDocument();
  });
});
