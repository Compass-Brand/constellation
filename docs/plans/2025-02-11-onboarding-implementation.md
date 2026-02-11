# Onboarding Flow Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use compass-brand:orchestrating-teams to implement this plan with agent teams.

**Goal:** Add a 5-step onboarding wizard that creates a `constellation.toml` config when no workspace exists.

**Architecture:** Lead coordinates two agents — `rust-backend` (new IPC commands, DB changes, dialog plugin) and `react-frontend` (wizard UI, hooks, App.tsx integration). Contract-first: backend publishes IPC signatures before frontend builds.

**Tech Stack:** Rust/Tauri IPC, React/TypeScript, TanStack Query, Cytoscape.js, tauri-plugin-dialog

---

## IPC Contract (BOTH AGENTS MUST CONFORM)

These are the exact command signatures. Backend implements them, frontend calls them.

### New Commands

```
list_user_orgs() -> Result<Vec<OrgInfo>, String>
  Response: [{ "name": "Compass-Brand", "avatar_url": "https://..." }]

list_org_repos_standalone(org_name: String) -> Result<Vec<RepoNode>, String>
  Request:  { "org_name": "Compass-Brand" }
  Response: [{ "name": "repo-a", "full_name": "Compass-Brand/repo-a", "status": "up_to_date", "default_branch": "main", "tags": [], "local_path": null }]

scan_local_directory(path: String) -> Result<LocalScanResult, String>
  Request:  { "path": "C:/Users/me/workspace" }
  Response: { "repos": ["repo-a", "repo-b"], "dependencies": { "repo-b": ["repo-a"] } }

save_workspace_path(path: String) -> Result<(), String>
  Request:  { "path": "C:/Users/me/workspace" }

get_workspace_path() -> Result<Option<String>, String>
  Response: "C:/Users/me/workspace" or null
```

### New Types

```rust
// Rust
#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct OrgInfo {
    pub name: String,
    pub avatar_url: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct LocalScanResult {
    pub repos: Vec<String>,
    pub dependencies: std::collections::HashMap<String, Vec<String>>,
}
```

```typescript
// TypeScript
export interface OrgInfo {
  name: string;
  avatar_url: string;
}

export interface LocalScanResult {
  repos: string[];
  dependencies: Record<string, string[]>;
}
```

### Existing Commands Used by Onboarding

```
save_config(workspace_path: String, config: ConstellationConfig) -> Result<(), String>
discover_repos(workspace_path: String) -> Result<Graph, String>
```

---

## Agent Team Structure

### Lead Agent
- Orchestrates phases, verifies contracts, runs integration tests
- Does NOT write implementation code

### rust-backend Agent
- **Owns:** `src-tauri/src/` (all Rust files), `src-tauri/Cargo.toml`
- **Does NOT touch:** `src/` (frontend), `package.json`
- **Tasks:** 1.1–1.7

### react-frontend Agent
- **Owns:** `src/` (all TypeScript/React files), `package.json`
- **Does NOT touch:** `src-tauri/` (Rust backend)
- **Tasks:** 2.1–2.10

---

## Phase 0: Setup (Lead)

### Task 0.1: Install dialog plugin dependency

**Files:**
- Modify: `src-tauri/Cargo.toml`
- Modify: `package.json`
- Modify: `src-tauri/src/lib.rs`
- Modify: `src-tauri/capabilities/default.json`

**Step 1: Add Rust dependency**

In `src-tauri/Cargo.toml` under `[dependencies]`:
```toml
tauri-plugin-dialog = "2"
```

**Step 2: Add frontend dependency**

```bash
cd .worktrees/feat-mvp && pnpm add @tauri-apps/plugin-dialog
```

**Step 3: Register plugin in lib.rs**

In `src-tauri/src/lib.rs`, add to builder chain before `.invoke_handler()`:
```rust
let mut builder = tauri::Builder::default()
    .manage(AppState::new())
    .plugin(tauri_plugin_dialog::init());
```

**Step 4: Add dialog capability**

In `src-tauri/capabilities/default.json`, add `"dialog:default"` to permissions array. If `default.json` doesn't exist, create it:
```json
{
  "identifier": "default",
  "description": "default app capabilities",
  "windows": ["main"],
  "permissions": [
    "core:default",
    "dialog:default"
  ]
}
```

**Step 5: Commit**

```
chore: add tauri-plugin-dialog for file picker
```

---

## Phase 1: Backend (rust-backend agent)

### Task 1.1: Add new types to types.rs

**Files:**
- Modify: `src-tauri/src/types.rs`
- Test: inline `#[cfg(test)]` module

**Step 1: Write failing test**

In `src-tauri/src/types.rs`, add to the `tests` module:
```rust
#[test]
fn should_serialize_org_info() {
    let org = OrgInfo {
        name: "test-org".to_string(),
        avatar_url: "https://example.com/avatar.png".to_string(),
    };
    let json = serde_json::to_value(&org).unwrap();
    assert_eq!(json["name"], "test-org");
    assert_eq!(json["avatar_url"], "https://example.com/avatar.png");
}

#[test]
fn should_serialize_local_scan_result() {
    let mut deps = std::collections::HashMap::new();
    deps.insert("repo-b".to_string(), vec!["repo-a".to_string()]);
    let result = LocalScanResult {
        repos: vec!["repo-a".to_string(), "repo-b".to_string()],
        dependencies: deps,
    };
    let json = serde_json::to_value(&result).unwrap();
    assert_eq!(json["repos"].as_array().unwrap().len(), 2);
    assert_eq!(json["dependencies"]["repo-b"][0], "repo-a");
}
```

**Step 2: Run test, verify FAIL** — `cargo test --lib -p constellation should_serialize_org_info`

**Step 3: Add types**

In `src-tauri/src/types.rs`, add after the `Config` section:
```rust
// === Onboarding ===

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct OrgInfo {
    pub name: String,
    pub avatar_url: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct LocalScanResult {
    pub repos: Vec<String>,
    pub dependencies: std::collections::HashMap<String, Vec<String>>,
}
```

**Step 4: Run test, verify PASS**

**Step 5: Commit** — `feat(ui): add OrgInfo and LocalScanResult types for onboarding`

---

### Task 1.2: Add workspace path storage to DB

**Files:**
- Modify: `src-tauri/src/db/schema.rs`
- Modify: `src-tauri/src/db/queries.rs`
- Test: inline `#[cfg(test)]`

**Step 1: Write failing tests**

In `src-tauri/src/db/queries.rs` test module:
```rust
#[test]
fn should_save_and_get_workspace_path() {
    let db = Database::open_in_memory().unwrap();
    assert_eq!(db.get_workspace_path().unwrap(), None);

    db.save_workspace_path("/some/path").unwrap();
    assert_eq!(db.get_workspace_path().unwrap(), Some("/some/path".to_string()));

    // Overwrite
    db.save_workspace_path("/new/path").unwrap();
    assert_eq!(db.get_workspace_path().unwrap(), Some("/new/path".to_string()));
}
```

**Step 2: Run test, verify FAIL**

**Step 3: Add schema**

In `src-tauri/src/db/schema.rs`, add to the `create_tables` function:
```rust
conn.execute(
    "CREATE TABLE IF NOT EXISTS app_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
    )",
    [],
)?;
```

**Step 4: Add queries**

In `src-tauri/src/db/queries.rs`:
```rust
impl Database {
    pub fn save_workspace_path(&self, path: &str) -> Result<()> {
        self.conn.execute(
            "INSERT OR REPLACE INTO app_settings (key, value) VALUES ('workspace_path', ?1)",
            [path],
        )?;
        Ok(())
    }

    pub fn get_workspace_path(&self) -> Result<Option<String>> {
        let mut stmt = self.conn.prepare(
            "SELECT value FROM app_settings WHERE key = 'workspace_path'"
        )?;
        let result = stmt.query_row([], |row| row.get(0)).optional()?;
        Ok(result)
    }
}
```

**Step 5: Run test, verify PASS**

**Step 6: Commit** — `feat(db): add workspace path storage in app_settings table`

---

### Task 1.3: Add list_user_orgs command

**Files:**
- Modify: `src-tauri/src/github/client.rs`
- Create: `src-tauri/src/commands/onboarding.rs`
- Modify: `src-tauri/src/commands/mod.rs`
- Modify: `src-tauri/src/lib.rs`

**Step 1: Write failing test for GitHubClient method**

In `src-tauri/src/github/client.rs` test module:
```rust
#[tokio::test]
async fn should_list_user_orgs() {
    let server = MockServer::start().await;

    Mock::given(method("GET"))
        .and(path("/user/orgs"))
        .respond_with(ResponseTemplate::new(200).set_body_json(serde_json::json!([
            {
                "login": "test-org",
                "id": 1,
                "node_id": "O_1",
                "avatar_url": "https://avatars.githubusercontent.com/u/1",
                "url": "https://api.github.com/orgs/test-org"
            }
        ])))
        .mount(&server)
        .await;

    let client = build_client_with_mock(&server).await;
    let orgs = client.list_user_orgs().await.unwrap();
    assert_eq!(orgs.len(), 1);
    assert_eq!(orgs[0].name, "test-org");
    assert!(!orgs[0].avatar_url.is_empty());
}
```

**Step 2: Run test, verify FAIL**

**Step 3: Implement `list_user_orgs` on GitHubClient**

In `src-tauri/src/github/client.rs`:
```rust
use crate::types::OrgInfo;

impl GitHubClient {
    pub async fn list_user_orgs(&self) -> Result<Vec<OrgInfo>> {
        let client = self.client()?;
        let orgs = client
            .current()
            .list_orgs_for_authenticated_user()
            .per_page(100)
            .send()
            .await
            .map_err(|e| GitHubError::Api(e.to_string()))?;

        Ok(orgs
            .items
            .into_iter()
            .map(|o| OrgInfo {
                name: o.login,
                avatar_url: o.avatar_url.map(|u| u.to_string()).unwrap_or_default(),
            })
            .collect())
    }
}
```

Note: Check the actual Octocrab API for `list_orgs_for_authenticated_user`. If it doesn't exist, use `client.get::<Vec<_>, _, _>("/user/orgs", None::<&()>).await` as a raw request.

**Step 4: Run test, verify PASS**

**Step 5: Create onboarding commands module**

Create `src-tauri/src/commands/onboarding.rs`:
```rust
use tauri::State;
use crate::types::OrgInfo;
use super::AppState;

#[tauri::command]
pub async fn list_user_orgs(state: State<'_, AppState>) -> Result<Vec<OrgInfo>, String> {
    let client = state.github.read().await;
    client.list_user_orgs().await.map_err(|e| e.to_string())
}
```

**Step 6: Register in mod.rs and lib.rs**

In `commands/mod.rs`, add: `pub mod onboarding;`

In `lib.rs`, add to `generate_handler![]`:
```rust
commands::onboarding::list_user_orgs,
```

**Step 7: Commit** — `feat(github): add list_user_orgs command for onboarding`

---

### Task 1.4: Add standalone list_org_repos command

**Files:**
- Modify: `src-tauri/src/commands/onboarding.rs`
- Modify: `src-tauri/src/lib.rs`

**Step 1: Add command**

In `src-tauri/src/commands/onboarding.rs`:
```rust
use crate::types::RepoNode;

#[tauri::command]
pub async fn list_org_repos_standalone(
    org_name: String,
    state: State<'_, AppState>,
) -> Result<Vec<RepoNode>, String> {
    let mut client = state.github.write().await;
    client.set_org(&org_name);
    client.list_org_repos().await.map_err(|e| e.to_string())
}
```

**Step 2: Register in lib.rs** — add `commands::onboarding::list_org_repos_standalone` to handler

**Step 3: Commit** — `feat(github): add standalone org repos listing for onboarding`

---

### Task 1.5: Add scan_local_directory command

**Files:**
- Modify: `src-tauri/src/commands/onboarding.rs`
- Modify: `src-tauri/src/lib.rs`

**Step 1: Write test for scan result conversion**

In `src-tauri/src/commands/onboarding.rs`:
```rust
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn should_convert_discovered_deps_to_local_scan_result() {
        use crate::discovery::gitmodules::DiscoveredDep;
        use crate::types::DepType;

        let deps = vec![
            DiscoveredDep {
                parent_repo: "repo-b".to_string(),
                child_repo: "repo-a".to_string(),
                dep_type: DepType::Submodule,
            },
        ];

        let result = deps_to_scan_result(deps);
        assert!(result.repos.contains(&"repo-a".to_string()));
        assert!(result.repos.contains(&"repo-b".to_string()));
        assert_eq!(result.dependencies["repo-b"], vec!["repo-a"]);
    }
}
```

**Step 2: Run test, verify FAIL**

**Step 3: Implement**

```rust
use std::path::Path;
use std::collections::HashMap;
use crate::discovery::gitmodules::{scan_gitmodules, DiscoveredDep};
use crate::types::LocalScanResult;

fn deps_to_scan_result(deps: Vec<DiscoveredDep>) -> LocalScanResult {
    let mut repos = std::collections::HashSet::new();
    let mut dependencies: HashMap<String, Vec<String>> = HashMap::new();

    for dep in deps {
        repos.insert(dep.parent_repo.clone());
        repos.insert(dep.child_repo.clone());
        dependencies
            .entry(dep.parent_repo)
            .or_default()
            .push(dep.child_repo);
    }

    LocalScanResult {
        repos: repos.into_iter().collect(),
        dependencies,
    }
}

#[tauri::command]
pub async fn scan_local_directory(path: String) -> Result<LocalScanResult, String> {
    let dir = Path::new(&path);
    if !dir.exists() {
        return Err(format!("directory not found: {path}"));
    }
    let deps = scan_gitmodules(dir).map_err(|e| e.to_string())?;
    Ok(deps_to_scan_result(deps))
}
```

**Step 4: Run test, verify PASS**

**Step 5: Register in lib.rs**

**Step 6: Commit** — `feat(discovery): add scan_local_directory command for onboarding`

---

### Task 1.6: Add workspace path commands

**Files:**
- Modify: `src-tauri/src/commands/onboarding.rs`
- Modify: `src-tauri/src/lib.rs`

**Step 1: Add commands**

```rust
#[tauri::command]
pub async fn save_workspace_path(
    path: String,
    state: State<'_, AppState>,
) -> Result<(), String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    db.save_workspace_path(&path).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_workspace_path(
    state: State<'_, AppState>,
) -> Result<Option<String>, String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    db.get_workspace_path().map_err(|e| e.to_string())
}
```

**Step 2: Register both in lib.rs**

**Step 3: Commit** — `feat(db): add workspace path save/get commands for onboarding`

---

### Task 1.7: Send contract to lead

Send the lead a message confirming all commands are implemented with their exact signatures, matching the IPC Contract section above.

---

## Phase 2: Frontend (react-frontend agent)

> **Prerequisite:** Agent receives the verified IPC contract from the lead before starting.

### Task 2.1: Add TypeScript types

**Files:**
- Modify: `src/lib/types.ts`

**Step 1: Add types matching contract**

```typescript
// === Onboarding ===

export interface OrgInfo {
  name: string;
  avatar_url: string;
}

export interface LocalScanResult {
  repos: string[];
  dependencies: Record<string, string[]>;
}
```

**Step 2: Commit** — `feat(ui): add onboarding TypeScript types`

---

### Task 2.2: Create onboarding hooks

**Files:**
- Create: `src/hooks/useOrgList.ts`
- Create: `src/hooks/useLocalScan.ts`
- Create: `src/hooks/useWorkspaceStatus.ts`
- Test: co-located `.test.ts` files

**Step 1: Write useOrgList**

```typescript
import { invoke } from "@tauri-apps/api/core";
import { useQuery } from "@tanstack/react-query";
import type { OrgInfo } from "@/lib/types";

export function useOrgList() {
  return useQuery<OrgInfo[], Error>({
    queryKey: ["list_user_orgs"],
    queryFn: () => invoke<OrgInfo[]>("list_user_orgs"),
    enabled: true,
  });
}
```

**Step 2: Write useLocalScan**

```typescript
import { invoke } from "@tauri-apps/api/core";
import { useMutation } from "@tanstack/react-query";
import type { LocalScanResult } from "@/lib/types";

export function useLocalScan() {
  return useMutation<LocalScanResult, Error, string>({
    mutationFn: (path: string) =>
      invoke<LocalScanResult>("scan_local_directory", { path }),
  });
}
```

**Step 3: Write useWorkspaceStatus**

```typescript
import { invoke } from "@tauri-apps/api/core";
import { useQuery } from "@tanstack/react-query";

export function useWorkspaceStatus() {
  const query = useQuery<string | null, Error>({
    queryKey: ["get_workspace_path"],
    queryFn: () => invoke<string | null>("get_workspace_path"),
  });

  return {
    hasWorkspace: query.data !== null && query.data !== undefined,
    workspacePath: query.data ?? null,
    isLoading: query.isLoading,
    refetch: query.refetch,
  };
}
```

**Step 4: Write tests** — Mock `invoke` calls, verify return shapes

**Step 5: Commit** — `feat(ui): add onboarding hooks for org list, local scan, workspace status`

---

### Task 2.3: Create useOnboarding reducer hook

**Files:**
- Create: `src/hooks/useOnboarding.ts`
- Test: `src/hooks/useOnboarding.test.ts`

**Step 1: Write test**

```typescript
import { renderHook, act } from "@testing-library/react";

describe("useOnboarding", () => {
  it("should start at step 1", () => {
    const { result } = renderHook(() => useOnboarding());
    expect(result.current.step).toBe(1);
  });

  it("should advance to next step", () => {
    const { result } = renderHook(() => useOnboarding());
    act(() => result.current.nextStep());
    expect(result.current.step).toBe(2);
  });

  it("should go back to previous step", () => {
    const { result } = renderHook(() => useOnboarding());
    act(() => result.current.nextStep());
    act(() => result.current.prevStep());
    expect(result.current.step).toBe(1);
  });

  it("should not go below step 1", () => {
    const { result } = renderHook(() => useOnboarding());
    act(() => result.current.prevStep());
    expect(result.current.step).toBe(1);
  });

  it("should set org and repos", () => {
    const { result } = renderHook(() => useOnboarding());
    act(() => result.current.setOrg("test-org"));
    expect(result.current.state.org).toBe("test-org");
  });

  it("should toggle repo selection", () => {
    const { result } = renderHook(() => useOnboarding());
    act(() => result.current.toggleRepo("repo-a"));
    expect(result.current.state.selectedRepos).toContain("repo-a");
    act(() => result.current.toggleRepo("repo-a"));
    expect(result.current.state.selectedRepos).not.toContain("repo-a");
  });

  it("should detect cycles in dependencies", () => {
    const { result } = renderHook(() => useOnboarding());
    act(() => {
      result.current.toggleRepo("a");
      result.current.toggleRepo("b");
      result.current.toggleRepo("c");
    });
    act(() => result.current.addDependency("a", "b"));
    act(() => result.current.addDependency("b", "c"));
    act(() => result.current.addDependency("c", "a"));
    expect(result.current.hasCycles).toBe(true);
  });
});
```

**Step 2: Run test, verify FAIL**

**Step 3: Implement reducer**

```typescript
import { useReducer, useCallback, useMemo } from "react";

interface OnboardingState {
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

type Action =
  | { type: "NEXT_STEP" }
  | { type: "PREV_STEP" }
  | { type: "SET_ORG"; org: string }
  | { type: "SET_ORG_REPOS"; repos: RepoNode[] }
  | { type: "SET_LOCAL_PATH"; path: string }
  | { type: "SET_LOCAL_SCAN"; repos: string[]; deps: Record<string, string[]> }
  | { type: "TOGGLE_REPO"; name: string }
  | { type: "SELECT_ALL_REPOS" }
  | { type: "DESELECT_ALL_REPOS" }
  | { type: "ADD_DEPENDENCY"; repo: string; dependsOn: string }
  | { type: "REMOVE_DEPENDENCY"; repo: string; dependsOn: string }
  | { type: "SET_WORKSPACE_NAME"; name: string };
```

Include cycle detection using DFS in a `useMemo` that derives `hasCycles` from `state.dependencies`.

**Step 4: Run test, verify PASS**

**Step 5: Commit** — `feat(ui): add useOnboarding reducer with cycle detection`

---

### Task 2.4: Create StepIndicator component

**Files:**
- Create: `src/components/onboarding/StepIndicator.tsx`
- Test: `src/components/onboarding/StepIndicator.test.tsx`

**Step 1: Write test**

```typescript
it("should highlight the current step", () => {
  render(<StepIndicator currentStep={2} totalSteps={5} />);
  const steps = screen.getAllByTestId(/step-/);
  expect(steps[0]).toHaveClass("bg-goldenrod"); // completed
  expect(steps[1]).toHaveClass("bg-goldenrod"); // current
  expect(steps[2]).toHaveClass("bg-charcoal/20"); // upcoming
});
```

**Step 2: Implement** — horizontal bar with 5 circles connected by lines. Completed/current steps use goldenrod, upcoming use charcoal/20.

**Step 3: Commit** — `feat(ui): add StepIndicator component for onboarding wizard`

---

### Task 2.5: Create OrgStep component

**Files:**
- Create: `src/components/onboarding/OrgStep.tsx`
- Test: `src/components/onboarding/OrgStep.test.tsx`

**Step 1: Write test**

```typescript
it("should show org dropdown populated from useOrgList", () => {
  // Mock invoke to return org list
  render(<OrgStep orgs={mockOrgs} isLoading={false} onSelect={mockFn} />);
  expect(screen.getByText("Compass-Brand")).toBeInTheDocument();
});

it("should call onSelect when org is chosen", async () => {
  const onSelect = vi.fn();
  render(<OrgStep orgs={mockOrgs} isLoading={false} onSelect={onSelect} />);
  await userEvent.click(screen.getByText("Compass-Brand"));
  expect(onSelect).toHaveBeenCalledWith("Compass-Brand");
});
```

**Step 2: Implement** — Centered card (same style as AuthScreen). Heading "Choose your organization". Dropdown/list of orgs with avatars. Loading spinner while fetching.

**Step 3: Commit** — `feat(ui): add OrgStep component`

---

### Task 2.6: Create LocalDirectoryStep component

**Files:**
- Create: `src/components/onboarding/LocalDirectoryStep.tsx`
- Test: `src/components/onboarding/LocalDirectoryStep.test.tsx`

**Step 1: Write test**

```typescript
it("should show skip button", () => {
  render(<LocalDirectoryStep onSelect={vi.fn()} onSkip={vi.fn()} />);
  expect(screen.getByText("Skip")).toBeInTheDocument();
});

it("should call onSkip when skip clicked", async () => {
  const onSkip = vi.fn();
  render(<LocalDirectoryStep onSelect={vi.fn()} onSkip={onSkip} />);
  await userEvent.click(screen.getByText("Skip"));
  expect(onSkip).toHaveBeenCalled();
});
```

**Step 2: Implement** — Card with "Point to your local workspace (optional)" heading. "Browse" button that opens Tauri file dialog (`@tauri-apps/plugin-dialog`'s `open({ directory: true })`). Shows selected path if chosen. "Skip" and "Next" buttons.

**Step 3: Commit** — `feat(ui): add LocalDirectoryStep component`

---

### Task 2.7: Create RepoSelectionStep component

**Files:**
- Create: `src/components/onboarding/RepoSelectionStep.tsx`
- Test: `src/components/onboarding/RepoSelectionStep.test.tsx`

**Step 1: Write test**

```typescript
it("should render repo list with checkboxes", () => {
  render(
    <RepoSelectionStep
      orgRepos={mockOrgRepos}
      localRepos={["repo-a"]}
      selectedRepos={["repo-a"]}
      onToggle={vi.fn()}
      onSelectAll={vi.fn()}
      onDeselectAll={vi.fn()}
    />
  );
  expect(screen.getAllByRole("checkbox")).toHaveLength(mockOrgRepos.length);
});

it("should show source badges", () => {
  render(<RepoSelectionStep orgRepos={mockOrgRepos} localRepos={["repo-a"]} ... />);
  expect(screen.getByText("Both")).toBeInTheDocument(); // repo-a is in both
  expect(screen.getByText("GitHub")).toBeInTheDocument(); // other repos
});

it("should filter repos by search", async () => {
  render(<RepoSelectionStep orgRepos={mockOrgRepos} ... />);
  await userEvent.type(screen.getByPlaceholderText("Search repos..."), "core");
  // Only matching repos visible
});
```

**Step 2: Implement** — Full-width card. Search input. Select All / Deselect All buttons. Scrollable list of repo rows: checkbox, name, source badge, default branch. Exclude patterns input at bottom.

**Step 3: Commit** — `feat(ui): add RepoSelectionStep component`

---

### Task 2.8: Create DependencyEditorStep with MiniGraph

**Files:**
- Create: `src/components/onboarding/DependencyList.tsx`
- Create: `src/components/onboarding/MiniGraph.tsx`
- Create: `src/components/onboarding/DependencyEditorStep.tsx`
- Tests: co-located

This is the most complex component. Split layout.

**Step 1: Write DependencyList test**

```typescript
it("should show auto-detected deps with submodule badge", () => {
  render(
    <DependencyList
      repos={["repo-a", "repo-b"]}
      dependencies={{ "repo-b": ["repo-a"] }}
      autoDetected={{ "repo-b": ["repo-a"] }}
      onAdd={vi.fn()}
      onRemove={vi.fn()}
    />
  );
  expect(screen.getByText("submodule")).toBeInTheDocument();
});
```

**Step 2: Implement DependencyList** — Collapsible rows per repo, each with multi-select dropdown of other repos. Auto-detected deps tagged with "submodule" badge.

**Step 3: Write MiniGraph test**

```typescript
it("should render cytoscape container", () => {
  render(<MiniGraph repos={["a", "b"]} dependencies={{ "b": ["a"] }} />);
  expect(screen.getByTestId("mini-graph-container")).toBeInTheDocument();
});
```

**Step 4: Implement MiniGraph** — Reuse `graphStyles` and `layoutOptions` from `@/components/graph`. Read-only Cytoscape instance. Convert repos + dependencies into graph elements. Show hint text when no edges exist. Highlight cycles in red.

**Step 5: Write DependencyEditorStep test**

```typescript
it("should show split layout with list and graph", () => {
  render(<DependencyEditorStep ... />);
  expect(screen.getByTestId("dependency-list")).toBeInTheDocument();
  expect(screen.getByTestId("mini-graph-container")).toBeInTheDocument();
});

it("should show cycle error when cycles exist", () => {
  render(<DependencyEditorStep ... hasCycles={true} />);
  expect(screen.getByText(/circular dependency/i)).toBeInTheDocument();
});
```

**Step 6: Implement DependencyEditorStep** — Full-width split pane: DependencyList on left (60%), MiniGraph on right (40%). Cycle error banner at top if `hasCycles` is true. "Next" button disabled when cycles exist.

**Step 7: Commit** — `feat(ui): add dependency editor with live mini-graph preview`

---

### Task 2.9: Create ConfirmStep component

**Files:**
- Create: `src/components/onboarding/ConfirmStep.tsx`
- Test: `src/components/onboarding/ConfirmStep.test.tsx`

**Step 1: Write test**

```typescript
it("should show workspace summary", () => {
  render(
    <ConfirmStep
      workspaceName="Compass-Brand"
      org="Compass-Brand"
      repoCount={8}
      depCount={12}
      localPath="/some/path"
      defaultBranch="main"
      onNameChange={vi.fn()}
      onBranchChange={vi.fn()}
      onCreate={vi.fn()}
      isCreating={false}
    />
  );
  expect(screen.getByDisplayValue("Compass-Brand")).toBeInTheDocument();
  expect(screen.getByText("8 repos")).toBeInTheDocument();
  expect(screen.getByText("12 dependency edges")).toBeInTheDocument();
});

it("should call onCreate when button clicked", async () => {
  const onCreate = vi.fn();
  render(<ConfirmStep ... onCreate={onCreate} isCreating={false} />);
  await userEvent.click(screen.getByText("Create Workspace"));
  expect(onCreate).toHaveBeenCalled();
});
```

**Step 2: Implement** — Summary card with editable workspace name, read-only org, repo/dep counts, local path, editable default branch. Full-width graph preview below (reuse MiniGraph at larger size). "Create Workspace" button with loading state.

**Step 3: Commit** — `feat(ui): add ConfirmStep component`

---

### Task 2.10: Create OnboardingWizard and integrate into App.tsx

**Files:**
- Create: `src/components/onboarding/OnboardingWizard.tsx`
- Create: `src/components/onboarding/index.ts`
- Modify: `src/App.tsx`
- Test: `src/components/onboarding/OnboardingWizard.test.tsx`

**Step 1: Write OnboardingWizard test**

```typescript
it("should render step 1 initially", () => {
  render(<OnboardingWizard onComplete={vi.fn()} />);
  expect(screen.getByText("Choose your organization")).toBeInTheDocument();
});
```

**Step 2: Implement OnboardingWizard**

Main container that:
- Uses `useOnboarding` reducer for state
- Uses `useOrgList` to fetch orgs
- Uses `useLocalScan` mutation for directory scanning
- Renders `StepIndicator` at top
- Renders current step component based on `state.step`
- On final step, assembles `ConstellationConfig`, calls `save_config`, `save_workspace_path`, then `discover_repos`
- Calls `onComplete` callback when done

**Step 3: Create barrel export**

`src/components/onboarding/index.ts`:
```typescript
export { OnboardingWizard } from "./OnboardingWizard";
```

**Step 4: Integrate into App.tsx**

Modify `AppContent` to add the onboarding branch:
```typescript
function AppContent() {
  const { isAuthenticated, username, login, isLoggingIn, loginError, isLoading } = useAuth();
  const workspace = useWorkspaceStatus();

  if (isLoading || workspace.isLoading) {
    return <AppShell ...><Loading /></AppShell>;
  }

  if (!isAuthenticated) {
    return <AppShell ...><AuthScreen ... /></AppShell>;
  }

  if (!workspace.hasWorkspace) {
    return <OnboardingWizard onComplete={() => workspace.refetch()} />;
  }

  return <Dashboard username={username} />;
}
```

**Step 5: Commit** — `feat(ui): add OnboardingWizard and integrate into App.tsx`

---

## Phase 3: Integration (Lead)

### Task 3.1: Contract verification

Verify all frontend `invoke()` calls match backend command signatures exactly:
- `list_user_orgs` — no args
- `list_org_repos_standalone` — `{ org_name }`
- `scan_local_directory` — `{ path }`
- `save_workspace_path` — `{ path }`
- `get_workspace_path` — no args
- `save_config` — `{ workspace_path, config }`
- `discover_repos` — `{ workspace_path }`

### Task 3.2: End-to-end smoke test

1. Start app → auth screen
2. Enter PAT → should show onboarding (not empty dashboard)
3. Select org → repos load
4. Skip or pick local dir
5. Select repos
6. Add dependencies → verify mini-graph updates
7. Confirm → workspace created, dashboard shows graph

### Task 3.3: Commit all integration fixes

```
fix(ui): integration fixes for onboarding flow
```

---

## Agent Spawn Order

1. **Lead** runs Phase 0 (dialog plugin setup)
2. **Lead** spawns `rust-backend` with Phase 1 tasks + IPC contract
3. `rust-backend` completes → sends contract confirmation to Lead
4. **Lead** verifies contract → spawns `react-frontend` with Phase 2 tasks + verified contract
5. `react-frontend` completes → sends confirmation to Lead
6. **Lead** runs Phase 3 integration verification
