import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { LocalDirectoryStep } from "./LocalDirectoryStep";

vi.mock("@tauri-apps/plugin-dialog", () => ({
  open: vi.fn(),
}));

describe("LocalDirectoryStep", () => {
  it("should render heading", () => {
    render(
      <LocalDirectoryStep
        localPath={null}
        onSelect={() => {}}
        onSkip={() => {}}
        isScanning={false}
      />,
    );
    expect(screen.getByText(/point to your local workspace/i)).toBeInTheDocument();
  });

  it("should show browse button", () => {
    render(
      <LocalDirectoryStep
        localPath={null}
        onSelect={() => {}}
        onSkip={() => {}}
        isScanning={false}
      />,
    );
    expect(screen.getByTestId("browse-button")).toBeInTheDocument();
  });

  it("should call open dialog and onSelect when browse clicked", async () => {
    const { open } = await import("@tauri-apps/plugin-dialog");
    vi.mocked(open).mockResolvedValue("/home/user/repos");
    const onSelect = vi.fn();
    const user = userEvent.setup();

    render(
      <LocalDirectoryStep
        localPath={null}
        onSelect={onSelect}
        onSkip={() => {}}
        isScanning={false}
      />,
    );

    await user.click(screen.getByTestId("browse-button"));
    expect(open).toHaveBeenCalledWith({ directory: true });
    expect(onSelect).toHaveBeenCalledWith("/home/user/repos");
  });

  it("should not call onSelect when dialog is cancelled", async () => {
    const { open } = await import("@tauri-apps/plugin-dialog");
    vi.mocked(open).mockResolvedValue(null);
    const onSelect = vi.fn();
    const user = userEvent.setup();

    render(
      <LocalDirectoryStep
        localPath={null}
        onSelect={onSelect}
        onSkip={() => {}}
        isScanning={false}
      />,
    );

    await user.click(screen.getByTestId("browse-button"));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("should display selected path", () => {
    render(
      <LocalDirectoryStep
        localPath="/home/user/repos"
        onSelect={() => {}}
        onSkip={() => {}}
        isScanning={false}
      />,
    );
    expect(screen.getByText("/home/user/repos")).toBeInTheDocument();
  });

  it("should call onSkip when skip button is clicked", async () => {
    const onSkip = vi.fn();
    const user = userEvent.setup();

    render(
      <LocalDirectoryStep
        localPath={null}
        onSelect={() => {}}
        onSkip={onSkip}
        isScanning={false}
      />,
    );

    await user.click(screen.getByTestId("skip-button"));
    expect(onSkip).toHaveBeenCalled();
  });

  it("should show scanning indicator", () => {
    render(
      <LocalDirectoryStep
        localPath="/home/user/repos"
        onSelect={() => {}}
        onSkip={() => {}}
        isScanning={true}
      />,
    );
    expect(screen.getByTestId("scanning-indicator")).toBeInTheDocument();
  });
});
