import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Event } from "@/lib/types";
import { ActivityFeed } from "./ActivityFeed";

const mockEvents: Event[] = [
  {
    id: "1",
    event_type: "push",
    repo_name: "core",
    description: "Pushed 3 commits to main",
    url: null,
    timestamp: new Date().toISOString(),
  },
  {
    id: "2",
    event_type: "pr_opened",
    repo_name: "api",
    description: "PR #42: Add new endpoint",
    url: "https://github.com/org/api/pull/42",
    timestamp: new Date(Date.now() - 3_600_000).toISOString(),
  },
  {
    id: "3",
    event_type: "ci_fail",
    repo_name: "core",
    description: "CI failed on main",
    url: null,
    timestamp: new Date(Date.now() - 7_200_000).toISOString(),
  },
];

describe("ActivityFeed", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render a list of events", () => {
    render(<ActivityFeed events={mockEvents} />);
    expect(screen.getByTestId("activity-feed")).toBeInTheDocument();
    expect(screen.getByTestId("event-item-1")).toBeInTheDocument();
    expect(screen.getByTestId("event-item-2")).toBeInTheDocument();
    expect(screen.getByTestId("event-item-3")).toBeInTheDocument();
  });

  it("should filter events by repo name", async () => {
    const user = userEvent.setup();
    render(<ActivityFeed events={mockEvents} />);

    // Click the "api" repo filter
    await user.click(screen.getByTestId("filter-repo-api"));

    // Only the API event should be visible
    expect(screen.getByTestId("event-item-2")).toBeInTheDocument();
    expect(screen.queryByTestId("event-item-1")).not.toBeInTheDocument();
    expect(screen.queryByTestId("event-item-3")).not.toBeInTheDocument();
  });

  it("should filter events by event type", async () => {
    const user = userEvent.setup();
    render(<ActivityFeed events={mockEvents} />);

    // Click the "ci_fail" type filter
    await user.click(screen.getByTestId("filter-type-ci_fail"));

    // Only the CI fail event should be visible
    expect(screen.getByTestId("event-item-3")).toBeInTheDocument();
    expect(screen.queryByTestId("event-item-1")).not.toBeInTheDocument();
    expect(screen.queryByTestId("event-item-2")).not.toBeInTheDocument();
  });

  it("should call onEventClick with repo name when an event is clicked", async () => {
    const onEventClick = vi.fn();
    const user = userEvent.setup();
    render(<ActivityFeed events={mockEvents} onEventClick={onEventClick} />);

    await user.click(screen.getByTestId("event-item-1"));
    expect(onEventClick).toHaveBeenCalledWith("core");
  });

  it("should show empty message when no events match filter", async () => {
    const user = userEvent.setup();
    render(<ActivityFeed events={mockEvents} />);

    // Filter to repo "api" and type "push" (no overlap)
    await user.click(screen.getByTestId("filter-repo-api"));
    await user.click(screen.getByTestId("filter-type-push"));

    expect(screen.getByText("No events to display")).toBeInTheDocument();
  });

  it("should show all events when no filters are selected", () => {
    render(<ActivityFeed events={mockEvents} />);
    expect(screen.getByTestId("event-item-1")).toBeInTheDocument();
    expect(screen.getByTestId("event-item-2")).toBeInTheDocument();
    expect(screen.getByTestId("event-item-3")).toBeInTheDocument();
  });
});
