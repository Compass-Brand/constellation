import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Sidebar } from "./Sidebar";

describe("Sidebar", () => {
  it("should render in expanded state by default", () => {
    render(<Sidebar />);
    const sidebar = screen.getByTestId("sidebar");
    expect(sidebar).toHaveClass("w-[260px]");
  });

  it("should collapse when toggle button is clicked", async () => {
    render(<Sidebar />);
    const { userEvent } = await import("@testing-library/user-event");
    const user = userEvent.setup();

    await user.click(screen.getByTestId("sidebar-toggle"));
    const sidebar = screen.getByTestId("sidebar");
    expect(sidebar).toHaveClass("w-12");
  });

  it("should expand when toggle button is clicked twice", async () => {
    render(<Sidebar />);
    const { userEvent } = await import("@testing-library/user-event");
    const user = userEvent.setup();

    await user.click(screen.getByTestId("sidebar-toggle"));
    await user.click(screen.getByTestId("sidebar-toggle"));
    const sidebar = screen.getByTestId("sidebar");
    expect(sidebar).toHaveClass("w-[260px]");
  });

  it("should render children when expanded", () => {
    render(
      <Sidebar>
        <div data-testid="sidebar-child">Feed content</div>
      </Sidebar>,
    );
    expect(screen.getByTestId("sidebar-child")).toBeInTheDocument();
  });

  it("should hide children when collapsed", async () => {
    render(
      <Sidebar>
        <div data-testid="sidebar-child">Feed content</div>
      </Sidebar>,
    );
    const { userEvent } = await import("@testing-library/user-event");
    const user = userEvent.setup();

    await user.click(screen.getByTestId("sidebar-toggle"));
    expect(screen.queryByTestId("sidebar-child")).not.toBeInTheDocument();
  });
});
