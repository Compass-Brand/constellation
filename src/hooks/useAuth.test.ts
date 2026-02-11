import { renderHook, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { invoke } from "@tauri-apps/api/core";
import { createElement, type ReactNode } from "react";
import { useAuth } from "./useAuth";
import type { AuthStatus } from "@/lib/types";

const mockedInvoke = vi.mocked(invoke);

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return function Wrapper({ children }: { readonly children: ReactNode }) {
    return createElement(QueryClientProvider, { client: queryClient }, children);
  };
}

describe("useAuth", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should report unauthenticated when get_auth_status returns false", async () => {
    const unauthStatus: AuthStatus = {
      authenticated: false,
      username: null,
      scopes: [],
    };
    mockedInvoke.mockResolvedValue(unauthStatus);

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.username).toBeNull();
  });

  it("should report authenticated after successful login", async () => {
    const unauthStatus: AuthStatus = {
      authenticated: false,
      username: null,
      scopes: [],
    };
    const authStatus: AuthStatus = {
      authenticated: true,
      username: "octocat",
      scopes: ["repo"],
    };

    mockedInvoke
      .mockResolvedValueOnce(unauthStatus) // get_auth_status
      .mockResolvedValueOnce(authStatus); // github_auth

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    result.current.login("ghp_test123");

    await waitFor(() => expect(result.current.isAuthenticated).toBe(true));
    expect(result.current.username).toBe("octocat");
    expect(mockedInvoke).toHaveBeenCalledWith("github_auth", { token: "ghp_test123" });
  });

  it("should expose login error on failed auth", async () => {
    const unauthStatus: AuthStatus = {
      authenticated: false,
      username: null,
      scopes: [],
    };

    mockedInvoke
      .mockResolvedValueOnce(unauthStatus) // get_auth_status
      .mockRejectedValueOnce(new Error("Bad credentials"));

    const { result } = renderHook(() => useAuth(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    result.current.login("bad_token");

    await waitFor(() => expect(result.current.loginError).toBeTruthy());
    expect(result.current.loginError?.message).toBe("Bad credentials");
  });
});
