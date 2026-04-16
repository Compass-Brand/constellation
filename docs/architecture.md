# Constellation — Architecture Document

**Generated:** 2026-02-12
**Scan Level:** Exhaustive

---

## System Architecture

Constellation follows a **layered architecture with domain separation**, split across a Rust backend and React frontend connected by Tauri v2's IPC bridge.

```
┌─────────────────────────────────────────────────────┐
│                    React Frontend                     │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌─────────┐│
│  │  Graph   │ │  Feed    │ │  Detail  │ │Onboard- ││
│  │  View    │ │  View    │ │  Panel   │ │  ing    ││
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬────┘│
│       │             │            │             │      │
│  ┌────▼─────────────▼────────────▼─────────────▼────┐│
│  │              Custom Hooks Layer                   ││
│  │  useAuth, useGraphData, useEvents, useCascade,   ││
│  │  useBatch, useRepoDetail, useOnboarding, ...     ││
│  └────────────────────┬─────────────────────────────┘│
│                       │ invoke() / listen()           │
└───────────────────────┼──────────────────────────────┘
                        │ Tauri IPC Bridge
┌───────────────────────┼──────────────────────────────┐
│                    Rust Backend                        │
│  ┌────────────────────▼─────────────────────────────┐│
│  │             Commands Layer (thin)                 ││
│  │  auth, graph, detail, events, cascade, config,   ││
│  │  onboarding — delegates to domain modules         ││
│  └──┬────────┬────────┬────────┬────────┬───────────┘│
│     │        │        │        │        │             │
│  ┌──▼──┐ ┌──▼──┐ ┌──▼────┐ ┌▼─────┐ ┌▼─────────┐  │
│  │Graph│ │Casc-│ │GitHub │ │Config│ │Discovery │  │
│  │Eng- │ │ade  │ │Client │ │      │ │          │  │
│  │ine  │ │Eng- │ │(Octo- │ │(TOML)│ │(.gitmods │  │
│  │     │ │ine  │ │crab)  │ │      │ │ + org)   │  │
│  └──┬──┘ └──┬──┘ └──┬────┘ └──────┘ └──────────┘  │
│     │        │       │                               │
│  ┌──▼────────▼───────▼──────────────────────────────┐│
│  │              SQLite Database                      ││
│  │  repos | edges | events | cascade_history |       ││
│  │  app_settings — WAL mode, indexed queries         ││
│  └──────────────────────────────────────────────────┘│
└──────────────────────────────────────────────────────┘
         │
         │ HTTPS
         ▼
   ┌───────────┐
   │ GitHub API │
   │ REST +     │
   │ GraphQL    │
   └───────────┘
```

---

## Backend Architecture (Rust)

### AppState — Shared Application State

Defined in `commands/mod.rs`, the central state is managed by Tauri's `manage()` API:

```
AppState {
    github_client: Arc<RwLock<GitHubClient>>     // Thread-safe GitHub client
    db:            Arc<Mutex<Database>>            // SQLite connection
    graph:         Arc<RwLock<Option<Graph>>>      // Cached dependency graph
}
```

All IPC commands receive `AppState` via Tauri's dependency injection.

### Domain Modules

#### `github/` — GitHub API Client

| Component | Responsibility |
|-----------|---------------|
| `GitHubClient` | Octocrab wrapper. Starts unauthenticated, `authenticate()` creates new instance with PAT |
| `GitHubError` | `thiserror` enum: `NotAuthenticated`, `RateLimited`, `Api` variants |
| Rate limiting | Checks `X-RateLimit-Remaining`, threshold at 10 remaining calls |
| `poll_org_events()` | Fetches org events, maps GitHub event types to domain `Event` struct |
| `list_open_prs()` | Lists PRs for a repo with status/review info |
| `create_pr()` | Creates a PR with title, body, base/head branches |
| `list_org_repos()` | Lists all repos in an org |
| `get_ci_status()` | Gets combined CI check status for a repo |

#### `graph/` — Dependency Graph Engine

| Component | Responsibility |
|-----------|---------------|
| `GraphBuilder` | Constructs DAG from `RepoNode` + `DependencyEdge` arrays |
| `topological_sort()` | Kahn's algorithm — O(V+E), detects cycles |
| `cache_to_db()` / `load_from_db()` | SQLite graph persistence for fast startup |
| `incremental_update()` | Updates specific nodes without full rebuild |
| `DriftDetector` | Compares dependency pointers to upstream HEAD, scores severity |
| `compute_repo_status()` | Determines node color: up-to-date, drifted, CI-failing, PR-active |

#### `cascade/` — PR Cascade & Batch Promotion

| Component | Responsibility |
|-----------|---------------|
| `CascadePreviewBuilder` | BFS upward through reverse adjacency map from trigger repo |
| `CascadeExecutor` | Creates PRs in topological order via `PrCreator` trait |
| `PrCreator` trait | Abstraction for PR creation — enables testing with mocks |
| `BatchPromotion` | Identifies drifted repos, computes safe merge order via toposort |

#### `db/` — SQLite Persistence

5 tables with WAL mode and indexed queries:

| Table | Purpose |
|-------|---------|
| `repos` | Repository metadata (name, org, default_branch, status) |
| `edges` | Dependency edges (from_repo, to_repo, edge_type) |
| `events` | GitHub event log (type, repo, actor, timestamp, payload) |
| `cascade_history` | Cascade operation tracking |
| `app_settings` | Key-value application settings (workspace path, etc.) |

#### `discovery/` — Workspace Discovery

| Component | Responsibility |
|-----------|---------------|
| `parse_gitmodules()` | Parses `.gitmodules` files recursively |
| `scan_workspace_gitmodules()` | Discovers repos via git submodule structure |
| `discover_workspace()` | Merges three sources: gitmodules + org repos + config overrides, applies glob excludes |

#### `config/` — Configuration

| Component | Responsibility |
|-----------|---------------|
| `load_config()` | Parses `constellation.toml` with validation |
| `find_config_path()` | Walks up from workspace root to git root looking for config |

#### `poller/` — Background Event Polling

| Component | Responsibility |
|-----------|---------------|
| `start_event_poller()` | Tokio interval task that polls GitHub, updates DB, emits Tauri events |
| Event channels | `constellation://events-updated`, `constellation://graph-updated` |

---

## Frontend Architecture (React/TypeScript)

### Component Hierarchy

```
App
├── AuthScreen (when not authenticated)
│   └── TokenInput
├── OnboardingWizard (when no workspace configured)
│   ├── StepIndicator
│   ├── AmbientBackground (animated particles)
│   ├── OrgStep
│   ├── LocalDirectoryStep
│   ├── RepoSelectionStep
│   ├── DependencyEditorStep (with MiniGraph + DependencyList)
│   └── ConfirmStep
└── Dashboard (AppShell when authenticated + workspace exists)
    ├── Sidebar (navigation + repo list)
    └── MainArea
        ├── DependencyGraph (Cytoscape.js)
        ├── ActivityFeed
        │   ├── EventFilterBar
        │   └── EventItem (repeated)
        ├── RepoDetailPanel (slide-out)
        │   ├── StatusBar
        │   ├── DependencyList
        │   ├── PullRequestList
        │   ├── CommitList
        │   └── ActionButtons
        ├── CascadePreviewDialog
        │   ├── CascadePathView
        │   └── CascadeProgress
        ├── DriftOverview
        └── BatchPreviewDialog
            └── BatchProgress
```

### Hooks Layer — IPC Abstraction

All frontend-to-backend communication flows through custom hooks:

| Hook | Pattern | IPC Commands |
|------|---------|-------------|
| `useTauriCommand<T>` | `useQuery` wrapper | Generic — any read command |
| `useTauriMutation<T,A>` | `useMutation` wrapper | Generic — any write command |
| `useAuth` | Query + Mutation | `get_auth_status`, `github_auth` |
| `useGraphData` | Query + Event listener | `get_graph` + `constellation://graph-updated` |
| `useEvents` | Query + Event listener | `get_events` + `constellation://events-updated` |
| `useRepoDetail` | Conditional query | `get_repo_detail` |
| `useCascade` | Dual mutations | `preview_cascade`, `execute_cascade` |
| `useBatch` | Query + Dual mutations | `get_drift`, `preview_batch`, `execute_batch` |
| `useOnboarding` | `useReducer` (12 actions) | None — local state with DFS cycle detection |

### State Management

- **Server state:** TanStack React Query manages all IPC-fetched data with caching, background refetch, and stale-while-revalidate
- **Local state:** `useOnboarding` uses `useReducer` with 12 action types for complex wizard flow
- **No global state library** (no Redux, Zustand, etc.) — all state is either server-derived or component-local

### Event-Driven Updates

The backend pushes real-time updates via Tauri events:

1. Background poller detects GitHub changes
2. Backend emits `constellation://events-updated` or `constellation://graph-updated`
3. Frontend hooks (`useEvents`, `useGraphData`) listen via `@tauri-apps/api/event`
4. Listeners invalidate TanStack Query cache, triggering automatic refetch

---

## IPC Commands (19 total)

| Command | Handler | Input | Output |
|---------|---------|-------|--------|
| `github_auth` | `auth.rs` | `token: String` | `AuthStatus` |
| `get_auth_status` | `auth.rs` | — | `AuthStatus` |
| `discover_repos` | `graph.rs` | `workspace_path: String` | `Graph` |
| `get_graph` | `graph.rs` | — | `Option<Graph>` |
| `refresh_graph` | `graph.rs` | — | `Graph` |
| `get_repo_detail` | `detail.rs` | `repo_name: String` | `RepoDetail` |
| `get_events` | `events.rs` | `filter: EventFilter` | `Vec<Event>` |
| `preview_cascade` | `cascade.rs` | `trigger_repo: String` | `CascadePreview` |
| `execute_cascade` | `cascade.rs` | `preview: CascadePreview` | `CascadeResult` |
| `get_drift` | `cascade.rs` | — | `Vec<DriftInfo>` |
| `preview_batch` | `cascade.rs` | `repos: Vec<String>` | `BatchPreview` |
| `execute_batch` | `cascade.rs` | `preview: BatchPreview` | `BatchResult` |
| `get_config` | `config.rs` | `workspace_path: String` | `ConstellationConfig` |
| `save_config` | `config.rs` | `workspace_path, config` | `()` |
| `list_user_orgs` | `onboarding.rs` | — | `Vec<OrgInfo>` |
| `list_org_repos_standalone` | `onboarding.rs` | `org_name: String` | `Vec<RepoNode>` |
| `scan_local_directory` | `onboarding.rs` | `path: String` | `LocalScanResult` |
| `save_workspace_path` | `onboarding.rs` | `path: String` | `()` |
| `get_workspace_path` | `onboarding.rs` | — | `Option<String>` |

---

## Data Architecture

### Domain Types (shared between Rust and TypeScript)

Key types defined in `types.rs` / `types.ts`:

| Type | Purpose | Key Fields |
|------|---------|-----------|
| `AuthStatus` | Authentication state | `authenticated`, `username`, `rate_limit_remaining` |
| `RepoNode` | Single repository | `name`, `owner`, `default_branch`, `status`, `last_commit_sha` |
| `DependencyEdge` | Dependency relationship | `from_repo`, `to_repo`, `edge_type`, `current_version` |
| `Graph` | Complete dependency graph | `nodes: Vec<RepoNode>`, `edges: Vec<DependencyEdge>` |
| `RepoDetail` | Detailed repo information | `repo`, `dependencies`, `dependents`, `pull_requests`, `recent_commits` |
| `Event` | GitHub activity event | `event_type`, `repo_name`, `actor`, `timestamp`, `details` |
| `CascadePreview` | Cascade plan | `trigger_repo`, `steps: Vec<CascadePath>`, `total_prs` |
| `CascadeResult` | Cascade execution result | `created_prs`, `failed_prs`, `status` |
| `DriftInfo` | Dependency drift | `repo_name`, `behind_by`, `severity`, `last_synced` |
| `BatchPreview` | Batch promotion plan | `repos`, `merge_order`, `total_prs` |
| `ConstellationConfig` | Workspace configuration | `workspace`, `discovery`, `repos`, `cascade`, `notifications` |

---

## Design Patterns

### Error Handling

- **Rust domain errors:** `thiserror` enums with specific variants (`NotAuthenticated`, `RateLimited`, `Api`)
- **IPC boundary:** Commands return `Result<T, String>` — errors mapped via `.map_err(|e| e.to_string())`
- **Frontend:** TanStack Query `error` state propagated to components via `isError` checks

### Authentication Flow

1. App launches → checks `get_auth_status` → unauthenticated
2. `AuthScreen` renders → user enters PAT in `TokenInput`
3. `github_auth` IPC call → `GitHubClient.authenticate()` creates Octocrab instance
4. On success → TanStack Query cache updated → App re-renders → transitions to onboarding or dashboard

### Onboarding Flow

5-step wizard with validation gates:

1. **OrgStep** — Select GitHub organization (required)
2. **LocalDirectoryStep** — Scan local directory for repos (optional)
3. **RepoSelectionStep** — Choose repos from org + local sources (minimum 1 required)
4. **DependencyEditorStep** — Define dependency relationships with DFS cycle detection
5. **ConfirmStep** — Review config, save `constellation.toml`, trigger workspace discovery

### Graph Algorithms

| Algorithm | Location | Purpose |
|-----------|----------|---------|
| Kahn's topological sort | `graph/builder.rs` | Compute dependency order, detect cycles |
| BFS (reverse adjacency) | `cascade/preview.rs` | Compute cascade path from trigger repo upward |
| Topological sort | `cascade/batch.rs` | Determine safe merge order for batch promotion |
| DFS (cycle detection) | `hooks/useOnboarding.ts` | Validate dependency editor has no cycles |

### Design System (Compass Brand)

| Token | Value | Usage |
|-------|-------|-------|
| Charcoal | `#1A1A1A` | Primary background, text |
| Cream | `#F7F5F0` | Light backgrounds |
| Goldenrod | `#C2A676` | Primary accent, buttons, interactive elements |
| Sage | `#4A5D4E` | Success indicators |
| Slate | `#5C6B7F` | Secondary text |
| Burnt Clay | `#A05040` | Error states, destructive actions |
| Mist Grey | `#E5E5E5` | Borders, dividers |
| Amber Caution | `#D4A84B` | Warning states |

Typography: Playfair Display (headlines), Inter (body)

---

## Testing Strategy

### Rust Backend (76 tests)

- Unit tests in `#[cfg(test)]` modules within source files
- `wiremock` for HTTP mocking of GitHub API responses
- `tempfile` for filesystem tests
- Naming: `should_<behavior>_when_<condition>()`

### Frontend (144 tests)

- Component tests co-located as `*.test.tsx`
- Vitest + React Testing Library + userEvent
- Cytoscape globally mocked in graph tests
- Tauri `invoke` globally mocked in `test/setup.ts`
- Naming: `it('should <behavior> when <condition>')`

### Coverage by Module

| Module | Test Count | Critical Path |
|--------|-----------|---------------|
| `db/queries` | 9 | Yes |
| `types` | 7 | — |
| `config` | 6 | — |
| `github/events` | 6 | Yes |
| `github/client` | 5 | Yes |
| `graph/builder` | 5 | Yes |
| `poller` | 5 | Yes |
| `discovery/gitmodules` | 6 | — |
| `discovery/org` | 4 | — |
| `graph/status` | 4 | — |
| `graph/drift` | 3 | Yes |
| `cascade/preview` | 4 | Yes |
| `cascade/executor` | 3 | Yes |
| `cascade/batch` | 3 | Yes |
| `github/repos` | 4 | — |
| `github/pulls` | 2 | — |
| Onboarding (all components) | 55 | — |
| Graph/Feed/Detail/Cascade/Batch | 46 | — |
| Hooks | 20 | — |
| Layout/Auth | 23 | — |
