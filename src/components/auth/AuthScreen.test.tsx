import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { AuthScreen } from "./AuthScreen";

function Wrapper({ children }: { readonly children: ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

describe("AuthScreen", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render the auth screen with title and token input", () => {
    render(
      <Wrapper>
        <AuthScreen onSubmit={() => {}} isLoading={false} error={null} />
      </Wrapper>,
    );

    expect(screen.getByText("Welcome to Constellation")).toBeInTheDocument();
    expect(screen.getByTestId("token-input")).toBeInTheDocument();
    expect(screen.getByTestId("submit-token")).toBeInTheDocument();
  });

  it("should submit token via onSubmit callback", async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();

    render(
      <Wrapper>
        <AuthScreen onSubmit={onSubmit} isLoading={false} error={null} />
      </Wrapper>,
    );

    await user.type(screen.getByTestId("token-input"), "ghp_test123");
    await user.click(screen.getByTestId("submit-token"));

    expect(onSubmit).toHaveBeenCalledWith("ghp_test123");
  });

  it("should show error message when error is provided", () => {
    render(
      <Wrapper>
        <AuthScreen
          onSubmit={() => {}}
          isLoading={false}
          error={new Error("Invalid token")}
        />
      </Wrapper>,
    );

    expect(screen.getByTestId("auth-error")).toHaveTextContent("Invalid token");
  });

  it("should disable input and button when loading", () => {
    render(
      <Wrapper>
        <AuthScreen onSubmit={() => {}} isLoading={true} error={null} />
      </Wrapper>,
    );

    expect(screen.getByTestId("token-input")).toBeDisabled();
    expect(screen.getByText("Authenticating...")).toBeInTheDocument();
  });

  it("should disable submit button when token is empty", () => {
    render(
      <Wrapper>
        <AuthScreen onSubmit={() => {}} isLoading={false} error={null} />
      </Wrapper>,
    );

    expect(screen.getByTestId("submit-token")).toBeDisabled();
  });
});
