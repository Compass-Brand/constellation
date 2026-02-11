import { useReducer, useMemo } from "react";
import type { RepoNode } from "@/lib/types";

export interface OnboardingState {
  step: number;
  org: string | null;
  orgRepos: RepoNode[];
  localPath: string | null;
  localRepos: string[];
  localDeps: Record<string, string[]>;
  selectedRepos: string[];
  dependencies: Record<string, string[]>;
  workspaceName: string;
}

type OnboardingAction =
  | { type: "NEXT_STEP" }
  | { type: "PREV_STEP" }
  | { type: "SET_ORG"; payload: string }
  | { type: "SET_ORG_REPOS"; payload: RepoNode[] }
  | { type: "SET_LOCAL_PATH"; payload: string }
  | { type: "SET_LOCAL_SCAN"; payload: { repos: string[]; dependencies: Record<string, string[]> } }
  | { type: "TOGGLE_REPO"; payload: string }
  | { type: "SELECT_ALL_REPOS" }
  | { type: "DESELECT_ALL_REPOS" }
  | { type: "ADD_DEPENDENCY"; payload: { repo: string; dependsOn: string } }
  | { type: "REMOVE_DEPENDENCY"; payload: { repo: string; dependsOn: string } }
  | { type: "SET_WORKSPACE_NAME"; payload: string };

const initialState: OnboardingState = {
  step: 1,
  org: null,
  orgRepos: [],
  localPath: null,
  localRepos: [],
  localDeps: {},
  selectedRepos: [],
  dependencies: {},
  workspaceName: "",
};

function getAllRepoNames(state: OnboardingState): string[] {
  const orgNames = state.orgRepos.map((r) => r.name);
  const combined = new Set([...orgNames, ...state.localRepos]);
  return [...combined];
}

function reducer(state: OnboardingState, action: OnboardingAction): OnboardingState {
  switch (action.type) {
    case "NEXT_STEP":
      return { ...state, step: Math.min(state.step + 1, 5) };
    case "PREV_STEP":
      return { ...state, step: Math.max(state.step - 1, 1) };
    case "SET_ORG":
      return { ...state, org: action.payload };
    case "SET_ORG_REPOS":
      return { ...state, orgRepos: action.payload };
    case "SET_LOCAL_PATH":
      return { ...state, localPath: action.payload };
    case "SET_LOCAL_SCAN":
      return {
        ...state,
        localRepos: action.payload.repos,
        localDeps: action.payload.dependencies,
      };
    case "TOGGLE_REPO": {
      const exists = state.selectedRepos.includes(action.payload);
      return {
        ...state,
        selectedRepos: exists
          ? state.selectedRepos.filter((r) => r !== action.payload)
          : [...state.selectedRepos, action.payload],
      };
    }
    case "SELECT_ALL_REPOS":
      return { ...state, selectedRepos: getAllRepoNames(state) };
    case "DESELECT_ALL_REPOS":
      return { ...state, selectedRepos: [] };
    case "ADD_DEPENDENCY": {
      const current = state.dependencies[action.payload.repo] ?? [];
      if (current.includes(action.payload.dependsOn)) return state;
      return {
        ...state,
        dependencies: {
          ...state.dependencies,
          [action.payload.repo]: [...current, action.payload.dependsOn],
        },
      };
    }
    case "REMOVE_DEPENDENCY": {
      const current = state.dependencies[action.payload.repo] ?? [];
      return {
        ...state,
        dependencies: {
          ...state.dependencies,
          [action.payload.repo]: current.filter((d) => d !== action.payload.dependsOn),
        },
      };
    }
    case "SET_WORKSPACE_NAME":
      return { ...state, workspaceName: action.payload };
  }
}

function detectCycles(deps: Record<string, string[]>): boolean {
  const visited = new Set<string>();
  const inStack = new Set<string>();

  function dfs(node: string): boolean {
    if (inStack.has(node)) return true;
    if (visited.has(node)) return false;

    visited.add(node);
    inStack.add(node);

    const neighbors = deps[node] ?? [];
    for (const neighbor of neighbors) {
      if (dfs(neighbor)) return true;
    }

    inStack.delete(node);
    return false;
  }

  for (const node of Object.keys(deps)) {
    if (dfs(node)) return true;
  }

  return false;
}

export function useOnboarding() {
  const [state, dispatch] = useReducer(reducer, initialState);

  const hasCycles = useMemo(() => detectCycles(state.dependencies), [state.dependencies]);

  return { state, dispatch, hasCycles };
}
