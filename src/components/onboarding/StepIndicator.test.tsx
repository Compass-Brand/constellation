import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { StepIndicator } from "./StepIndicator";

describe("StepIndicator", () => {
  it("should render all step labels", () => {
    render(<StepIndicator currentStep={1} totalSteps={5} />);
    expect(screen.getByText("Organization")).toBeInTheDocument();
    expect(screen.getByText("Directory")).toBeInTheDocument();
    expect(screen.getByText("Repositories")).toBeInTheDocument();
    expect(screen.getByText("Dependencies")).toBeInTheDocument();
    expect(screen.getByText("Confirm")).toBeInTheDocument();
  });

  it("should mark current step as active", () => {
    render(<StepIndicator currentStep={3} totalSteps={5} />);
    const step3 = screen.getByTestId("step-circle-3");
    expect(step3).toHaveClass("bg-goldenrod");
  });

  it("should mark completed steps", () => {
    render(<StepIndicator currentStep={3} totalSteps={5} />);
    const step1 = screen.getByTestId("step-circle-1");
    const step2 = screen.getByTestId("step-circle-2");
    expect(step1).toHaveClass("bg-goldenrod");
    expect(step2).toHaveClass("bg-goldenrod");
  });

  it("should mark upcoming steps as inactive", () => {
    render(<StepIndicator currentStep={2} totalSteps={5} />);
    const step4 = screen.getByTestId("step-circle-4");
    expect(step4).not.toHaveClass("bg-goldenrod");
  });
});
