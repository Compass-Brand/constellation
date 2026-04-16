import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { AmbientBackground } from "./AmbientBackground";

describe("AmbientBackground", () => {
  const originalRaf = window.requestAnimationFrame;
  const originalCaf = window.cancelAnimationFrame;
  const originalGetContext =
    HTMLCanvasElement.prototype.getContext;
  const rafMock = vi.fn(() => 1);
  const cafMock = vi.fn();

  beforeEach(() => {
    window.requestAnimationFrame = rafMock;
    window.cancelAnimationFrame = cafMock;
    HTMLCanvasElement.prototype.getContext = vi.fn(() => ({
      clearRect: vi.fn(),
      beginPath: vi.fn(),
      arc: vi.fn(),
      fill: vi.fn(),
      fillStyle: "",
    })) as unknown as typeof HTMLCanvasElement.prototype.getContext;
  });

  afterEach(() => {
    window.requestAnimationFrame = originalRaf;
    window.cancelAnimationFrame = originalCaf;
    HTMLCanvasElement.prototype.getContext = originalGetContext;
    rafMock.mockClear();
    cafMock.mockClear();
  });

  it("should render a canvas element with data-testid", () => {
    render(<AmbientBackground />);
    const canvas = screen.getByTestId("ambient-background");
    expect(canvas).toBeInTheDocument();
    expect(canvas.tagName.toLowerCase()).toBe("canvas");
  });

  it("should call requestAnimationFrame on mount", () => {
    render(<AmbientBackground />);
    expect(rafMock).toHaveBeenCalled();
  });

  it("should call cancelAnimationFrame on unmount", () => {
    const { unmount } = render(<AmbientBackground />);
    unmount();
    expect(cafMock).toHaveBeenCalled();
  });
});
