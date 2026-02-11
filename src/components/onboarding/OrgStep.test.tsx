import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { OrgStep } from "./OrgStep";
import type { OrgInfo } from "@/lib/types";

const mockOrgs: OrgInfo[] = [
  { name: "acme-corp", avatar_url: "https://example.com/acme.png" },
  { name: "widgets-inc", avatar_url: "https://example.com/widgets.png" },
];

describe("OrgStep", () => {
  it("should render heading", () => {
    render(
      <OrgStep orgs={[]} isLoading={false} selectedOrg={null} onSelect={() => {}} />,
    );
    expect(screen.getByText("Choose your organization")).toBeInTheDocument();
  });

  it("should show loading state", () => {
    render(
      <OrgStep orgs={[]} isLoading={true} selectedOrg={null} onSelect={() => {}} />,
    );
    expect(screen.getByTestId("org-loading")).toBeInTheDocument();
  });

  it("should render org list", () => {
    render(
      <OrgStep orgs={mockOrgs} isLoading={false} selectedOrg={null} onSelect={() => {}} />,
    );
    expect(screen.getByText("acme-corp")).toBeInTheDocument();
    expect(screen.getByText("widgets-inc")).toBeInTheDocument();
  });

  it("should call onSelect when org is clicked", async () => {
    const onSelect = vi.fn();
    const user = userEvent.setup();

    render(
      <OrgStep orgs={mockOrgs} isLoading={false} selectedOrg={null} onSelect={onSelect} />,
    );

    await user.click(screen.getByTestId("org-item-acme-corp"));
    expect(onSelect).toHaveBeenCalledWith("acme-corp");
  });

  it("should highlight selected org", () => {
    render(
      <OrgStep orgs={mockOrgs} isLoading={false} selectedOrg="acme-corp" onSelect={() => {}} />,
    );
    const selected = screen.getByTestId("org-item-acme-corp");
    expect(selected).toHaveClass("border-goldenrod");
  });

  it("should show empty state when no orgs", () => {
    render(
      <OrgStep orgs={[]} isLoading={false} selectedOrg={null} onSelect={() => {}} />,
    );
    expect(screen.getByText(/no organizations found/i)).toBeInTheDocument();
  });
});
