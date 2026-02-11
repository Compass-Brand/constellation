# Onboarding Flow Design

**Date:** 2025-02-11
**Status:** Approved

## Problem

After authenticating, users see an empty dashboard with no way to configure which repos to track. The app requires a `constellation.toml` config file, but there's no UI to create one.

## Approach: Hybrid (Org + Local Directory)

A 5-step wizard that combines GitHub org scanning with optional local directory scanning. Appears after auth when no workspace config exists.

## Entry Condition

User is authenticated AND no saved workspace path exists in SQLite.

## Flow

```
[1. Organization] → [2. Local Directory] → [3. Select Repos] → [4. Dependencies] → [5. Confirm]
                     (optional, skip)
```

Each step can navigate back. State managed by a single `useReducer`.

## Wizard State

```typescript
{
  org: string | null
  orgRepos: RepoNode[]
  localPath: string | null
  localRepos: string[]
  selectedRepos: string[]
  dependencies: Map<string, string[]>  // repo → depends_on[]
  workspaceName: string
}
```

## Step 1: Organization

- Dropdown populated by `list_user_orgs` IPC command (fetches authenticated user's GitHub orgs)
- User selects their org
- On submit, fetches org repos via `list_org_repos` (standalone, takes org name as parameter)
- Loading spinner while fetching

## Step 2: Local Directory (Optional)

- Tauri native file picker dialog
- If provided, calls `scan_local_directory` IPC command
- Parses `.gitmodules` recursively, returns repo names and submodule dependencies
- "Skip" button to proceed without local scanning

## Step 3: Select Repos

- Searchable, scrollable checklist of merged repos (GitHub + local)
- Each row: checkbox, repo name, source badge ("GitHub" / "Local" / "Both"), default branch
- Pre-selection: locally found repos are pre-checked, GitHub-only repos unchecked
- "Select All" / "Deselect All" buttons
- Exclude patterns input (glob syntax, maps to `discovery.exclude`)
- Validation: minimum 2 repos selected

## Step 4: Dependencies

Split layout — editor left, live graph right.

### Left Panel: Dependency List Editor

- Each selected repo as a collapsible row
- Expanded: multi-select dropdown of other repos under "depends on"
- Auto-detected deps (from `.gitmodules`) pre-filled with "submodule" badge
- Add deps via dropdown, remove via X button
- Repos with no deps show "No dependencies — standalone repo"

### Right Panel: Live Mini-Graph

- Read-only Cytoscape instance reusing existing `graphStyles` and `layoutOptions`
- Hierarchical layout, updates in real-time as edges change
- Empty state hint: "Add dependencies to see the graph take shape"
- Cycle detection: inline error on offending edge, graph highlights cycle in red, blocks advancing

## Step 5: Confirm & Save

Summary card:
- Workspace name (editable, pre-filled with org name)
- Organization (read-only)
- Repos tracked (count)
- Dependencies (count)
- Local path (or "None")
- Default branch (editable)

Full-width graph preview below the summary.

**"Create Workspace" button:**
1. Calls `save_config` with assembled `ConstellationConfig`
2. Calls `discover_repos` to build full graph
3. Transitions to dashboard

**Config save location:**
- If local directory provided: saves `constellation.toml` there
- If no local directory: saves to Tauri `app_data_dir`
- Path persisted in SQLite via `save_workspace_path`

## Backend Changes

### New IPC Commands

| Command | Input | Output | Purpose |
|---------|-------|--------|---------|
| `list_user_orgs` | none | `Vec<{name, avatar_url}>` | Step 1 org dropdown |
| `scan_local_directory` | `path: String` | `{repos, dependencies}` | Step 2 local scanning |
| `save_workspace_path` | `path: String` | `()` | Persist config location |

### Modified Commands

- `list_org_repos`: standalone version taking `org_name: String` parameter directly (not reading from config)

### Startup Flow Change

1. Auth check
2. Check SQLite for stored workspace path
3. If path exists and config loads → dashboard
4. If no path or config missing → onboarding wizard

## Frontend Components

```
src/components/onboarding/
├── OnboardingWizard.tsx
├── OrgStep.tsx
├── LocalDirectoryStep.tsx
├── RepoSelectionStep.tsx
├── DependencyEditorStep.tsx
├── ConfirmStep.tsx
├── DependencyList.tsx
├── MiniGraph.tsx
├── StepIndicator.tsx
└── index.ts
```

### New Hooks

- `useOnboarding` — wizard state reducer + IPC calls
- `useOrgList` — fetches user orgs
- `useLocalScan` — calls local directory scanner

### App.tsx Integration

```
if loading → loading screen
if !authenticated → auth screen
if authenticated && !hasWorkspace → OnboardingWizard
if authenticated && hasWorkspace → Dashboard
```

`hasWorkspace` from `useWorkspaceStatus` hook.

### Styling

- Cream background, charcoal text, goldenrod accents
- Step indicator with goldenrod active state
- Steps 1-3, 5: centered card (like auth screen)
- Step 4: full-width split pane
