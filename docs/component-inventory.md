# Component Inventory

**Generated:** 2026-02-12
**Scan Level:** Exhaustive

---

## Component Summary

| Category | Components | Test Coverage |
|----------|-----------|---------------|
| Authentication | 2 | 5 tests |
| Layout | 3 | 10 tests |
| Graph | 4 (+ 1 hook) | 6 tests |
| Feed | 3 | 5 tests |
| Detail | 6 | 7 tests |
| Cascade | 3 | 6 tests |
| Batch | 3 | 11 tests |
| Onboarding | 10 | 55 tests |
| **Total** | **34** | **105 tests** |

---

## Authentication Components

### AuthScreen
- **File:** `src/components/auth/AuthScreen.tsx`
- **Tests:** 5 (`AuthScreen.test.tsx`)
- **Purpose:** Login screen shown when user is not authenticated
- **Props:** Uses `useAuth` hook internally
- **Behavior:** Renders `TokenInput`, handles auth mutation, shows loading/error states

### TokenInput
- **File:** `src/components/auth/TokenInput.tsx`
- **Tests:** None (tested through AuthScreen)
- **Purpose:** GitHub PAT input field with show/hide toggle
- **Props:** `value`, `onChange`, `onSubmit`, `isLoading`
- **Pattern:** Controlled input with password visibility toggle

---

## Layout Components

### AppShell
- **File:** `src/components/layout/AppShell.tsx`
- **Tests:** 5 (`AppShell.test.tsx`)
- **Purpose:** Main application layout container
- **Children:** Sidebar + MainArea
- **Pattern:** Flexbox layout with fixed sidebar and scrollable content area

### Sidebar
- **File:** `src/components/layout/Sidebar.tsx`
- **Tests:** 5 (`Sidebar.test.tsx`)
- **Purpose:** Navigation sidebar with repo list and view switching
- **Features:** Repo list, view mode tabs, selected repo highlighting

### MainArea
- **File:** `src/components/layout/MainArea.tsx`
- **Tests:** None (layout wrapper)
- **Purpose:** Content area wrapper for the active view

---

## Graph Components

### DependencyGraph
- **File:** `src/components/graph/DependencyGraph.tsx`
- **Tests:** 6 (`DependencyGraph.test.tsx`)
- **Purpose:** Interactive Cytoscape.js dependency DAG visualization
- **Key Features:** Status-colored nodes, zoom/pan, node click for detail panel, layout switching
- **Dependencies:** Cytoscape.js, graphStyles, graphLayouts, useGraphData
- **Note:** Cytoscape is globally mocked in tests

### graphStyles
- **File:** `src/components/graph/graphStyles.ts`
- **Exports:** `graphStyles` (Cytoscape stylesheet), `STATUS_COLORS` (node color map)
- **Purpose:** Visual styling for graph nodes and edges based on repo status

### graphLayouts
- **File:** `src/components/graph/graphLayouts.ts`
- **Exports:** `layoutOptions`, `LayoutMode` type
- **Purpose:** Layout algorithm configurations (dagre hierarchical, etc.)

### useGraphData
- **File:** `src/components/graph/useGraphData.ts`
- **Exports:** `useGraphData()` hook
- **Purpose:** Fetches graph data via `get_graph` IPC, listens for `constellation://graph-updated` events
- **Pattern:** TanStack Query + Tauri event listener with cache invalidation

---

## Feed Components

### ActivityFeed
- **File:** `src/components/feed/ActivityFeed.tsx`
- **Tests:** 5 (`ActivityFeed.test.tsx`)
- **Purpose:** Chronological, filterable stream of cross-repo GitHub events
- **Children:** EventFilterBar + EventItem list

### EventItem
- **File:** `src/components/feed/EventItem.tsx`
- **Purpose:** Single event display with type icon, repo name, actor, timestamp, details
- **Pattern:** Presentational component receiving `Event` prop

### EventFilterBar
- **File:** `src/components/feed/EventFilter.tsx`
- **Exports:** `EventFilterBar`
- **Purpose:** Filter events by type and/or repository
- **Pattern:** Controlled filter with callback to parent

---

## Detail Components

### RepoDetailPanel
- **File:** `src/components/detail/RepoDetailPanel.tsx`
- **Tests:** 7 (`RepoDetailPanel.test.tsx`)
- **Purpose:** Slide-out panel for detailed repo inspection
- **Children:** StatusBar, DependencyList, PullRequestList, CommitList, ActionButtons
- **Props:** `repoName`, `onClose`

### StatusBar
- **File:** `src/components/detail/StatusBar.tsx`
- **Purpose:** Repo health status display (up-to-date, drifted, CI failing)

### DependencyList
- **File:** `src/components/detail/DependencyList.tsx`
- **Purpose:** Lists upstream dependencies and downstream dependents

### PullRequestList
- **File:** `src/components/detail/PullRequestList.tsx`
- **Purpose:** Lists open pull requests for the repo

### CommitList
- **File:** `src/components/detail/CommitList.tsx`
- **Purpose:** Shows recent commits on the default branch

### ActionButtons
- **File:** `src/components/detail/ActionButtons.tsx`
- **Purpose:** Trigger buttons for cascade preview and batch promotion

---

## Cascade Components

### CascadePreviewDialog
- **File:** `src/components/cascade/CascadePreviewDialog.tsx`
- **Tests:** 6 (`CascadePreviewDialog.test.tsx`)
- **Purpose:** Modal dialog showing cascade path preview with confirm/cancel
- **Children:** CascadePathView
- **Hooks:** `useCascade`

### CascadePathView
- **File:** `src/components/cascade/CascadePathView.tsx`
- **Purpose:** Visual representation of the cascade path (steps with repos at each level)

### CascadeProgress
- **File:** `src/components/cascade/CascadeProgress.tsx`
- **Purpose:** Real-time progress tracker during cascade execution

---

## Batch Components

### DriftOverview
- **File:** `src/components/batch/DriftOverview.tsx`
- **Tests:** 6 (`DriftOverview.test.tsx`)
- **Purpose:** Workspace-wide drift summary showing all drifted repos with severity
- **Hooks:** `useBatch` (drift query)

### BatchPreviewDialog
- **File:** `src/components/batch/BatchPreviewDialog.tsx`
- **Tests:** 5 (`BatchPreviewDialog.test.tsx`)
- **Purpose:** Modal dialog showing batch promotion plan with merge order
- **Hooks:** `useBatch` (preview + execute mutations)

### BatchProgress
- **File:** `src/components/batch/BatchProgress.tsx`
- **Purpose:** Real-time progress tracker during batch execution

---

## Onboarding Components

### OnboardingWizard
- **File:** `src/components/onboarding/OnboardingWizard.tsx`
- **Tests:** 4 (`OnboardingWizard.test.tsx`)
- **Purpose:** 5-step workspace setup wizard controller
- **Hooks:** `useOnboarding` (reducer with 12 action types)
- **Children:** StepIndicator, AmbientBackground, all step components

### OrgStep
- **File:** `src/components/onboarding/OrgStep.tsx`
- **Tests:** 6 (`OrgStep.test.tsx`)
- **Purpose:** Step 1 — Select GitHub organization
- **Hooks:** `useOrgList`
- **Validation:** Cannot advance without org selected

### LocalDirectoryStep
- **File:** `src/components/onboarding/LocalDirectoryStep.tsx`
- **Tests:** 7 (`LocalDirectoryStep.test.tsx`)
- **Purpose:** Step 2 — Scan local directory for repos (optional)
- **Hooks:** `useLocalScan`

### RepoSelectionStep
- **File:** `src/components/onboarding/RepoSelectionStep.tsx`
- **Tests:** 10 (`RepoSelectionStep.test.tsx`)
- **Exports:** `RepoSelectionStep`, `SourceBadge`
- **Purpose:** Step 3 — Choose repos from org + local scan results
- **Features:** Select all/deselect all, source badges (org/local), search/filter
- **Validation:** Minimum 1 repo required

### DependencyEditorStep
- **File:** `src/components/onboarding/DependencyEditorStep.tsx`
- **Tests:** 9 (`DependencyEditorStep.test.tsx`)
- **Purpose:** Step 4 — Define dependency relationships between selected repos
- **Children:** MiniGraph (live Cytoscape preview), DependencyList
- **Validation:** DFS cycle detection prevents advancing with cycles

### ConfirmStep
- **File:** `src/components/onboarding/ConfirmStep.tsx`
- **Tests:** 12 (`ConfirmStep.test.tsx`)
- **Purpose:** Step 5 — Review configuration, create workspace
- **Behavior:** Constructs `ConstellationConfig`, calls `save_config` + `save_workspace_path` + `discover_repos`

### StepIndicator
- **File:** `src/components/onboarding/StepIndicator.tsx`
- **Tests:** 4 (`StepIndicator.test.tsx`)
- **Purpose:** Numbered progress dots showing current step

### AmbientBackground
- **File:** `src/components/onboarding/AmbientBackground.tsx`
- **Tests:** 3 (`AmbientBackground.test.tsx`)
- **Purpose:** Animated goldenrod particle canvas background (60 particles)

### MiniGraph
- **File:** `src/components/onboarding/MiniGraph.tsx`
- **Purpose:** Live Cytoscape.js preview of the dependency graph being constructed during editing

### DependencyList (onboarding)
- **File:** `src/components/onboarding/DependencyList.tsx`
- **Exports:** `DependencyList`, `AddDependencyDropdown`
- **Purpose:** Editable dependency list with add/remove for the dependency editor step

---

## Barrel Exports

Each component directory has an `index.ts` barrel export:

| Directory | Exports |
|-----------|---------|
| `components/auth/` | `AuthScreen`, `TokenInput` |
| `components/layout/` | `AppShell`, `Sidebar`, `MainArea` |
| `components/graph/` | `DependencyGraph` |
| `components/feed/` | `ActivityFeed` |
| `components/detail/` | `RepoDetailPanel` |
| `components/cascade/` | `CascadePreviewDialog` |
| `components/batch/` | `DriftOverview`, `BatchPreviewDialog` |
| `components/onboarding/` | `OnboardingWizard` |
