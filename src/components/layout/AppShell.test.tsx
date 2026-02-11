import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { AppShell } from "./AppShell";

describe("AppShell", () => {
  it("should render header with app title", () => {
    render(
      <AppShell authenticated={false} username={null} onRefresh={() => {}} />,
    );
    expect(screen.getByText("Constellation")).toBeInTheDocument();
  });

  it("should render sidebar and main area when authenticated", () => {
    render(
      <AppShell authenticated={true} username="testuser" onRefresh={() => {}} />,
    );
    expect(screen.getByTestId("sidebar")).toBeInTheDocument();
    expect(screen.getByTestId("main-area")).toBeInTheDocument();
  });

  it("should hide sidebar when not authenticated", () => {
    render(
      <AppShell authenticated={false} username={null} onRefresh={() => {}} />,
    );
    expect(screen.queryByTestId("sidebar")).not.toBeInTheDocument();
    expect(screen.getByTestId("main-area")).toBeInTheDocument();
  });

  it("should show auth indicator with username when authenticated", () => {
    render(
      <AppShell authenticated={true} username="octocat" onRefresh={() => {}} />,
    );
    expect(screen.getByTestId("auth-indicator")).toBeInTheDocument();
    expect(screen.getByText("octocat")).toBeInTheDocument();
  });

  it("should call onRefresh when refresh button is clicked", async () => {
    const onRefresh = vi.fn();
    render(
      <AppShell authenticated={true} username="testuser" onRefresh={onRefresh} />,
    );

    const { userEvent } = await import("@testing-library/user-event");
    const user = userEvent.setup();
    await user.click(screen.getByTestId("refresh-button"));

    expect(onRefresh).toHaveBeenCalledOnce();
  });
});
