import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { invoke } from "@tauri-apps/api/core";
import { OnboardingWizard } from "./OnboardingWizard";

vi.mock("@tauri-apps/plugin-dialog", () => ({
  open: vi.fn(),
}));

vi.mock("cytoscape", () => {
  const mockCy = {
    mount: vi.fn(),
    unmount: vi.fn(),
    destroy: vi.fn(),
    json: vi.fn(),
    layout: vi.fn(() => ({ run: vi.fn() })),
    on: vi.fn(),
    resize: vi.fn(),
  };
  return { default: vi.fn(() => mockCy) };
});

function Wrapper({ children }: { readonly children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

describe("OnboardingWizard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(invoke).mockResolvedValue([]);
  });

  it("should render step indicator starting at step 1", async () => {
    vi.mocked(invoke).mockResolvedValue([
      { name: "acme-corp", avatar_url: "https://example.com/acme.png" },
    ]);

    render(
      <Wrapper>
        <OnboardingWizard onComplete={() => {}} />
      </Wrapper>,
    );

    expect(screen.getByTestId("step-indicator")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText("Choose your organization")).toBeInTheDocument();
    });
  });

  it("should show org step first with fetched orgs", async () => {
    vi.mocked(invoke).mockResolvedValue([
      { name: "acme-corp", avatar_url: "https://example.com/acme.png" },
    ]);

    render(
      <Wrapper>
        <OnboardingWizard onComplete={() => {}} />
      </Wrapper>,
    );

    await waitFor(() => {
      expect(screen.getByText("acme-corp")).toBeInTheDocument();
    });
  });

  it("should advance to directory step after selecting org", async () => {
    const user = userEvent.setup();
    vi.mocked(invoke)
      .mockResolvedValueOnce([
        { name: "acme-corp", avatar_url: "https://example.com/acme.png" },
      ])
      .mockResolvedValue([]);

    render(
      <Wrapper>
        <OnboardingWizard onComplete={() => {}} />
      </Wrapper>,
    );

    await waitFor(() => {
      expect(screen.getByText("acme-corp")).toBeInTheDocument();
    });

    await user.click(screen.getByTestId("org-item-acme-corp"));

    await waitFor(() => {
      expect(screen.getByTestId("wizard-next-button")).toBeInTheDocument();
    });

    await user.click(screen.getByTestId("wizard-next-button"));

    await waitFor(() => {
      expect(screen.getByText(/point to your local workspace/i)).toBeInTheDocument();
    });
  });

  it("should show back button on step 2+", async () => {
    const user = userEvent.setup();
    vi.mocked(invoke)
      .mockResolvedValueOnce([
        { name: "acme-corp", avatar_url: "https://example.com/acme.png" },
      ])
      .mockResolvedValue([]);

    render(
      <Wrapper>
        <OnboardingWizard onComplete={() => {}} />
      </Wrapper>,
    );

    await waitFor(() => {
      expect(screen.getByText("acme-corp")).toBeInTheDocument();
    });

    await user.click(screen.getByTestId("org-item-acme-corp"));
    await user.click(screen.getByTestId("wizard-next-button"));

    await waitFor(() => {
      expect(screen.getByTestId("wizard-back-button")).toBeInTheDocument();
    });
  });
});
