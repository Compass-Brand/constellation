import { renderHook, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { invoke } from "@tauri-apps/api/core";
import { createElement, type ReactNode } from "react";
import { useTauriCommand } from "./useTauriCommand";

const mockedInvoke = vi.mocked(invoke);

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });
  return function Wrapper({ children }: { readonly children: ReactNode }) {
    return createElement(QueryClientProvider, { client: queryClient }, children);
  };
}

describe("useTauriCommand", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return loading state initially", () => {
    mockedInvoke.mockReturnValue(new Promise(() => {}));
    const { result } = renderHook(
      () => useTauriCommand("get_auth_status"),
      { wrapper: createWrapper() },
    );
    expect(result.current.isLoading).toBe(true);
    expect(result.current.data).toBeUndefined();
  });

  it("should return data on successful invoke", async () => {
    const mockData = { authenticated: true, username: "octocat", scopes: ["repo"] };
    mockedInvoke.mockResolvedValue(mockData);

    const { result } = renderHook(
      () => useTauriCommand("get_auth_status"),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(mockData);
    expect(mockedInvoke).toHaveBeenCalledWith("get_auth_status", undefined);
  });

  it("should return error state on failed invoke", async () => {
    mockedInvoke.mockRejectedValue(new Error("auth failed"));

    const { result } = renderHook(
      () => useTauriCommand("get_auth_status"),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error?.message).toBe("auth failed");
  });

  it("should pass args to invoke", async () => {
    mockedInvoke.mockResolvedValue({ authenticated: true, username: "test", scopes: [] });

    const { result } = renderHook(
      () => useTauriCommand("github_auth", { token: "ghp_123" }),
      { wrapper: createWrapper() },
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockedInvoke).toHaveBeenCalledWith("github_auth", { token: "ghp_123" });
  });
});
