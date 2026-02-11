import { renderHook, act } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { useOnboarding } from "./useOnboarding";

describe("useOnboarding", () => {
  it("should start at step 1", () => {
    const { result } = renderHook(() => useOnboarding());
    expect(result.current.state.step).toBe(1);
  });

  it("should advance to next step", () => {
    const { result } = renderHook(() => useOnboarding());
    act(() => result.current.dispatch({ type: "NEXT_STEP" }));
    expect(result.current.state.step).toBe(2);
  });

  it("should go back to previous step", () => {
    const { result } = renderHook(() => useOnboarding());
    act(() => result.current.dispatch({ type: "NEXT_STEP" }));
    act(() => result.current.dispatch({ type: "NEXT_STEP" }));
    act(() => result.current.dispatch({ type: "PREV_STEP" }));
    expect(result.current.state.step).toBe(2);
  });

  it("should not go below step 1", () => {
    const { result } = renderHook(() => useOnboarding());
    act(() => result.current.dispatch({ type: "PREV_STEP" }));
    expect(result.current.state.step).toBe(1);
  });

  it("should not go above step 5", () => {
    const { result } = renderHook(() => useOnboarding());
    for (let i = 0; i < 6; i++) {
      act(() => result.current.dispatch({ type: "NEXT_STEP" }));
    }
    expect(result.current.state.step).toBe(5);
  });

  it("should set org", () => {
    const { result } = renderHook(() => useOnboarding());
    act(() => result.current.dispatch({ type: "SET_ORG", payload: "my-org" }));
    expect(result.current.state.org).toBe("my-org");
  });

  it("should set org repos", () => {
    const { result } = renderHook(() => useOnboarding());
    const repos = [{ name: "repo-a", full_name: "org/repo-a", status: "up_to_date" as const, default_branch: "main", tags: [], local_path: null }];
    act(() => result.current.dispatch({ type: "SET_ORG_REPOS", payload: repos }));
    expect(result.current.state.orgRepos).toEqual(repos);
  });

  it("should toggle repo selection", () => {
    const { result } = renderHook(() => useOnboarding());
    act(() => result.current.dispatch({ type: "TOGGLE_REPO", payload: "repo-a" }));
    expect(result.current.state.selectedRepos).toContain("repo-a");

    act(() => result.current.dispatch({ type: "TOGGLE_REPO", payload: "repo-a" }));
    expect(result.current.state.selectedRepos).not.toContain("repo-a");
  });

  it("should select all repos", () => {
    const { result } = renderHook(() => useOnboarding());
    const repos = [
      { name: "repo-a", full_name: "org/repo-a", status: "up_to_date" as const, default_branch: "main", tags: [], local_path: null },
      { name: "repo-b", full_name: "org/repo-b", status: "up_to_date" as const, default_branch: "main", tags: [], local_path: null },
    ];
    act(() => result.current.dispatch({ type: "SET_ORG_REPOS", payload: repos }));
    act(() => result.current.dispatch({ type: "SELECT_ALL_REPOS" }));
    expect(result.current.state.selectedRepos).toEqual(["repo-a", "repo-b"]);
  });

  it("should deselect all repos", () => {
    const { result } = renderHook(() => useOnboarding());
    act(() => result.current.dispatch({ type: "TOGGLE_REPO", payload: "repo-a" }));
    act(() => result.current.dispatch({ type: "DESELECT_ALL_REPOS" }));
    expect(result.current.state.selectedRepos).toEqual([]);
  });

  it("should add and remove dependencies", () => {
    const { result } = renderHook(() => useOnboarding());
    act(() => result.current.dispatch({ type: "ADD_DEPENDENCY", payload: { repo: "repo-a", dependsOn: "repo-b" } }));
    expect(result.current.state.dependencies["repo-a"]).toContain("repo-b");

    act(() => result.current.dispatch({ type: "REMOVE_DEPENDENCY", payload: { repo: "repo-a", dependsOn: "repo-b" } }));
    expect(result.current.state.dependencies["repo-a"]).toEqual([]);
  });

  it("should set workspace name", () => {
    const { result } = renderHook(() => useOnboarding());
    act(() => result.current.dispatch({ type: "SET_WORKSPACE_NAME", payload: "my-workspace" }));
    expect(result.current.state.workspaceName).toBe("my-workspace");
  });

  it("should set local path and scan results", () => {
    const { result } = renderHook(() => useOnboarding());
    act(() => result.current.dispatch({ type: "SET_LOCAL_PATH", payload: "/home/user/repos" }));
    expect(result.current.state.localPath).toBe("/home/user/repos");

    act(() => result.current.dispatch({
      type: "SET_LOCAL_SCAN",
      payload: { repos: ["local-repo"], dependencies: { "local-repo": ["dep-a"] } },
    }));
    expect(result.current.state.localRepos).toEqual(["local-repo"]);
    expect(result.current.state.localDeps).toEqual({ "local-repo": ["dep-a"] });
  });

  it("should detect cycles in dependencies", () => {
    const { result } = renderHook(() => useOnboarding());
    act(() => result.current.dispatch({ type: "ADD_DEPENDENCY", payload: { repo: "a", dependsOn: "b" } }));
    act(() => result.current.dispatch({ type: "ADD_DEPENDENCY", payload: { repo: "b", dependsOn: "a" } }));
    expect(result.current.hasCycles).toBe(true);
  });

  it("should not report cycles when there are none", () => {
    const { result } = renderHook(() => useOnboarding());
    act(() => result.current.dispatch({ type: "ADD_DEPENDENCY", payload: { repo: "a", dependsOn: "b" } }));
    act(() => result.current.dispatch({ type: "ADD_DEPENDENCY", payload: { repo: "b", dependsOn: "c" } }));
    expect(result.current.hasCycles).toBe(false);
  });

  it("should detect transitive cycles", () => {
    const { result } = renderHook(() => useOnboarding());
    act(() => result.current.dispatch({ type: "ADD_DEPENDENCY", payload: { repo: "a", dependsOn: "b" } }));
    act(() => result.current.dispatch({ type: "ADD_DEPENDENCY", payload: { repo: "b", dependsOn: "c" } }));
    act(() => result.current.dispatch({ type: "ADD_DEPENDENCY", payload: { repo: "c", dependsOn: "a" } }));
    expect(result.current.hasCycles).toBe(true);
  });
});
