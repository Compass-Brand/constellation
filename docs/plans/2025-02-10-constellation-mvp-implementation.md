# Constellation MVP Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use compass-brand:orchestrating-teams to execute this plan with agent teams, OR use compass-brand:subagent-driven-development for sequential execution with review.

**Goal:** Build a working Tauri v2 desktop app that visualizes a polyrepo as an interactive dependency graph, shows cross-repo activity, and enables PR cascade and batch promotion workflows via the GitHub API.

**Architecture:** Rust backend (Tauri) owns all logic — GitHub API, graph computation, cascade engine, SQLite cache. React frontend is purely presentational, communicating via Tauri IPC. The IPC contract (defined below) is the critical interface.

**Tech Stack:** Tauri v2, Rust, React, TypeScript, Cytoscape.js, Octocrab, SQLite, Tailwind CSS, Shadcn/ui

---

## Execution Model: Agent Teams

### Team Structure

| Agent | Role | Owns | Does NOT Touch |
|-------|------|------|----------------|
| **Lead** | Scaffolding, contracts, integration validation | Project setup, `tauri.conf.json`, integration tests | Domain implementation |
| **rust-backend** | All Rust backend modules | `src-tauri/src/**` | `src/**` (frontend) |
| **react-frontend** | All React frontend components | `src/**` | `src-tauri/**` (backend) |

### Contract Flow

```
Lead scaffolds project
    ↓
rust-backend publishes IPC command signatures
    ↓
Lead verifies contract
    ↓
Lead forwards verified contract to react-frontend
    ↓
rust-backend + react-frontend build in parallel
    ↓
Lead runs integration validation
```

### Alternative: Subagent-Driven Development

If running sequentially instead of as a team, execute tasks in order (Phase 0 → 1 → 2 → 3 → 4), dispatching one subagent per task with spec + quality review after each.

---

## IPC Contract (Authoritative)

**IMPORTANT:** This is the authoritative interface contract. Both backend and frontend MUST conform to these exact specifications. The lead agent verifies alignment before integration.

### Tauri Commands

| Command | Args | Returns | Purpose |
|---------|------|---------|---------|
| `github_auth` | `{ token: string }` | `AuthStatus` | Store GitHub PAT, verify scopes |
| `get_auth_status` | — | `AuthStatus` | Check current auth state |
| `discover_repos` | `{ workspace_path: string }` | `Graph` | Scan gitmodules + GitHub org, build graph |
| `get_graph` | — | `Graph` | Get cached graph state |
| `refresh_graph` | — | `Graph` | Re-poll GitHub, rebuild graph |
| `get_repo_detail` | `{ repo_name: string }` | `RepoDetail` | Full detail for one repo |
| `get_events` | `EventFilter` | `Event[]` | Filtered activity feed |
| `preview_cascade` | `{ repo_name: string }` | `CascadePreview` | Dry-run cascade from repo |
| `execute_cascade` | `{ cascade_id: string }` | `CascadeResult` | Execute confirmed cascade |
| `get_drift` | — | `DriftInfo[]` | All repos with stale dependencies |
| `preview_batch` | `{ repo_names: string[] }` | `BatchPreview` | Dry-run batch promotion |
| `execute_batch` | `{ batch_id: string }` | `BatchResult` | Execute confirmed batch |
| `get_config` | — | `ConstellationConfig` | Read current config |
| `save_config` | `ConstellationConfig` | `void` | Write config to disk |

### TypeScript Types

```typescript
// === Auth ===
interface AuthStatus {
  authenticated: boolean;
  username: string | null;
  scopes: string[];
}

// === Graph ===
interface RepoNode {
  name: string;
  full_name: string; // "Org/repo-name"
  status: "up_to_date" | "updates_available" | "ci_failing" | "prs_active";
  default_branch: string;
  tags: string[];
  local_path: string | null;
}

interface DependencyEdge {
  from_repo: string;
  to_repo: string;
  dep_type: "submodule" | "package" | "manual";
  current_commit: string;
  latest_commit: string;
  is_stale: boolean;
}

interface Graph {
  nodes: RepoNode[];
  edges: DependencyEdge[];
  last_updated: string; // ISO8601
}

// === Repo Detail ===
interface RepoDetail {
  node: RepoNode;
  open_prs: PullRequest[];
  recent_commits: Commit[];
  upstream_deps: DependencyEdge[];
  downstream_deps: DependencyEdge[];
}

interface PullRequest {
  number: number;
  title: string;
  state: "open" | "closed" | "merged";
  author: string;
  ci_status: "passing" | "failing" | "pending" | "none";
  url: string;
  labels: string[];
  created_at: string; // ISO8601
  updated_at: string; // ISO8601
}

interface Commit {
  sha: string;
  message: string;
  author: string;
  date: string; // ISO8601
  url: string;
}

// === Events ===
interface Event {
  id: string;
  event_type:
    | "push"
    | "pr_opened"
    | "pr_merged"
    | "pr_closed"
    | "ci_pass"
    | "ci_fail"
    | "drift_detected"
    | "cascade_started"
    | "cascade_completed";
  repo_name: string;
  description: string;
  url: string | null;
  timestamp: string; // ISO8601
}

interface EventFilter {
  repo_names?: string[];
  event_types?: string[];
  since?: string; // ISO8601
  limit?: number;
}

// === Cascade ===
interface CascadePath {
  from_repo: string;
  to_repo: string;
  branch_name: string;
  pr_title: string;
}

interface CascadePreview {
  cascade_id: string;
  trigger_repo: string;
  paths: CascadePath[];
  total_prs: number;
}

interface CascadeResult {
  cascade_id: string;
  created_prs: Array<{
    repo: string;
    pr_number: number;
    pr_url: string;
  }>;
  status: "success" | "partial" | "failed";
  error?: string;
}

// === Batch ===
interface DriftInfo {
  repo_name: string;
  dependency: string;
  commits_behind: number;
  time_behind_hours: number;
  upstream_ci_status: "passing" | "failing" | "pending";
}

interface BatchPreview {
  batch_id: string;
  promotions: CascadePath[];
  merge_order: string[];
  total_prs: number;
}

interface BatchResult {
  batch_id: string;
  created_prs: Array<{
    repo: string;
    pr_number: number;
    pr_url: string;
  }>;
  status: "success" | "partial" | "failed";
  error?: string;
}

// === Config ===
interface ConstellationConfig {
  workspace: {
    name: string;
    github_org: string;
    default_branch: string;
  };
  discovery: {
    scan_gitmodules: boolean;
    scan_org_repos: boolean;
    exclude: string[];
  };
  repos: Record<
    string,
    {
      path?: string;
      depends_on?: string[];
      default_branch?: string;
      tags?: string[];
    }
  >;
  cascade: {
    branch_prefix: string;
    pr_label: string;
    auto_delete_branch: boolean;
  };
  notifications: {
    on_drift: boolean;
    drift_threshold_hours: number;
  };
}
```

### Rust Types (must serialize to the TypeScript types above)

```rust
use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Clone)]
pub struct AuthStatus {
    pub authenticated: bool,
    pub username: Option<String>,
    pub scopes: Vec<String>,
}

#[derive(Serialize, Deserialize, Clone, PartialEq)]
#[serde(rename_all = "snake_case")]
pub enum RepoStatus {
    UpToDate,
    UpdatesAvailable,
    CiFailing,
    PrsActive,
}

#[derive(Serialize, Deserialize, Clone)]
pub struct RepoNode {
    pub name: String,
    pub full_name: String,
    pub status: RepoStatus,
    pub default_branch: String,
    pub tags: Vec<String>,
    pub local_path: Option<String>,
}

#[derive(Serialize, Deserialize, Clone, PartialEq)]
#[serde(rename_all = "snake_case")]
pub enum DepType {
    Submodule,
    Package,
    Manual,
}

#[derive(Serialize, Deserialize, Clone)]
pub struct DependencyEdge {
    pub from_repo: String,
    pub to_repo: String,
    pub dep_type: DepType,
    pub current_commit: String,
    pub latest_commit: String,
    pub is_stale: bool,
}

#[derive(Serialize, Deserialize, Clone)]
pub struct Graph {
    pub nodes: Vec<RepoNode>,
    pub edges: Vec<DependencyEdge>,
    pub last_updated: String,
}
// ... remaining types follow the same pattern
```

### Cross-Cutting Concerns

| Concern | Owner | Coordinates With | Detail |
|---------|-------|-----------------|--------|
| Serde rename strategy | rust-backend | react-frontend | All Rust enums use `#[serde(rename_all = "snake_case")]` to match TypeScript string literals |
| Error shape | rust-backend | react-frontend | All commands return `Result<T, String>`. Frontend receives `{ error: string }` on failure via Tauri's error handling |
| ISO8601 timestamps | rust-backend | react-frontend | All timestamps are `chrono::DateTime<Utc>` serialized as ISO8601 strings |
| Graph node IDs | rust-backend | react-frontend | Node `name` field is the unique identifier used in Cytoscape and throughout the UI |

---

## Phase 0: Project Scaffolding (Lead — Sequential, Blocking)

Everything depends on this phase completing first.

### Task 0.1: Initialize Tauri v2 Project

**Files:**
- Create: `src-tauri/Cargo.toml`
- Create: `src-tauri/src/main.rs`
- Create: `src-tauri/src/lib.rs`
- Create: `src-tauri/tauri.conf.json`
- Create: `src-tauri/capabilities/default.json`
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `index.html`

**Steps:**
1. Run `pnpm create tauri-app constellation --template react-ts` (or equivalent manual setup)
2. Verify `pnpm tauri dev` compiles and launches a window
3. Commit: `chore: scaffold Tauri v2 project with React + TypeScript`

### Task 0.2: Configure Frontend Tooling

**Files:**
- Create: `tailwind.config.js`
- Create: `postcss.config.js`
- Modify: `src/index.css`
- Create: `components.json` (shadcn config)

**Steps:**
1. Install Tailwind CSS: `pnpm add -D tailwindcss @tailwindcss/vite`
2. Initialize shadcn/ui: `pnpm dlx shadcn@latest init`
3. Install Cytoscape: `pnpm add cytoscape @types/cytoscape`
4. Install Lucide: `pnpm add lucide-react`
5. Install TanStack Query: `pnpm add @tanstack/react-query`
6. Configure Tailwind with Compass Brand colors from `docs/brand/brand-guidelines.md`
7. Verify `pnpm tauri dev` still compiles
8. Commit: `chore: configure Tailwind, shadcn/ui, Cytoscape, TanStack Query`

### Task 0.3: Configure Rust Dependencies

**Files:**
- Modify: `src-tauri/Cargo.toml`

**Steps:**
1. Add dependencies:
   ```toml
   [dependencies]
   tauri = { version = "2", features = ["tray-icon"] }
   serde = { version = "1", features = ["derive"] }
   serde_json = "1"
   tokio = { version = "1", features = ["full"] }
   octocrab = "0.41"
   rusqlite = { version = "0.32", features = ["bundled"] }
   toml = "0.8"
   chrono = { version = "0.4", features = ["serde"] }
   thiserror = "2"
   anyhow = "1"
   uuid = { version = "1", features = ["v4"] }
   glob = "0.3"
   ```
2. Verify `cargo build` compiles in `src-tauri/`
3. Commit: `chore: add Rust backend dependencies`

### Task 0.4: Create Shared Types Module

**Files:**
- Create: `src-tauri/src/types.rs`
- Create: `src/lib/types.ts`
- Modify: `src-tauri/src/lib.rs`

**Steps:**
1. Write all Rust types from the IPC Contract section into `src-tauri/src/types.rs`
2. Write all TypeScript types from the IPC Contract section into `src/lib/types.ts`
3. Add `pub mod types;` to `lib.rs`
4. Verify both compile
5. Commit: `feat: add shared IPC types for backend and frontend`

---

## Phase 1: Backend Core (rust-backend agent)

Tasks 1.1–1.6 are sequential within the backend (each builds on the previous). Tasks 1.7–1.9 depend on 1.5 (graph engine).

### Task 1.1: Config Parser

**Files:**
- Create: `src-tauri/src/config.rs`
- Create: `src-tauri/tests/config_test.rs`

**Dependencies:** Task 0.4 (shared types)

**What to build:**
- Parse `constellation.toml` into `ConstellationConfig` struct
- Support default values for all optional fields
- Support missing file (return defaults)
- Search for config in current dir, then git repo root
- Validate config (org name present if scan_org_repos is true)

**Tests:**
- Parse a complete config file
- Parse a minimal config (only `[workspace]`)
- Parse with missing file (returns defaults)
- Validate reject: `scan_org_repos = true` without `github_org`
- Glob pattern matching for `exclude` field

**Commit:** `feat(config): parse constellation.toml with defaults and validation`

### Task 1.2: GitHub API Client

**Files:**
- Create: `src-tauri/src/github/mod.rs`
- Create: `src-tauri/src/github/client.rs`
- Create: `src-tauri/src/github/repos.rs`
- Create: `src-tauri/src/github/pulls.rs`
- Create: `src-tauri/src/github/events.rs`
- Create: `src-tauri/tests/github_test.rs`

**Dependencies:** Task 0.3 (Rust deps)

**What to build:**
- Wrap Octocrab with a `GitHubClient` struct
- Auth: accept PAT, verify with API call, store token in Tauri secure storage
- Repos: list org repos, get repo details, get default branch, get CI status
- Pulls: list open PRs for repo, create PR, merge PR, get PR checks
- Events: poll org events, filter by repo, map to `Event` type
- Rate limit handling: check `X-RateLimit-Remaining`, backoff when low

**Tests (use wiremock for HTTP mocking):**
- Auth with valid/invalid token
- List org repos returns `RepoNode` list
- Get open PRs for a repo
- Create PR with correct parameters
- Poll events returns filtered `Event` list
- Rate limit backoff triggers at threshold

**Commit:** `feat(github): GitHub API client with auth, repos, PRs, and events`

### Task 1.3: SQLite Cache Layer

**Files:**
- Create: `src-tauri/src/db/mod.rs`
- Create: `src-tauri/src/db/schema.rs`
- Create: `src-tauri/src/db/queries.rs`
- Create: `src-tauri/tests/db_test.rs`

**Dependencies:** Task 0.3 (Rust deps)

**What to build:**
- Schema: `repos`, `edges`, `events`, `cascade_history` tables
- Initialize database on first launch (WAL mode)
- CRUD: upsert repos, upsert edges, insert events, query events with filters
- Cache graph state for fast startup
- Store cascade/batch history for the feed

**Schema:**
```sql
CREATE TABLE repos (
    name TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'up_to_date',
    default_branch TEXT NOT NULL DEFAULT 'main',
    tags TEXT DEFAULT '[]', -- JSON array
    local_path TEXT,
    last_updated TEXT NOT NULL
);

CREATE TABLE edges (
    from_repo TEXT NOT NULL,
    to_repo TEXT NOT NULL,
    dep_type TEXT NOT NULL DEFAULT 'submodule',
    current_commit TEXT NOT NULL,
    latest_commit TEXT NOT NULL,
    is_stale INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (from_repo, to_repo),
    FOREIGN KEY (from_repo) REFERENCES repos(name),
    FOREIGN KEY (to_repo) REFERENCES repos(name)
);

CREATE TABLE events (
    id TEXT PRIMARY KEY,
    event_type TEXT NOT NULL,
    repo_name TEXT NOT NULL,
    description TEXT NOT NULL,
    url TEXT,
    timestamp TEXT NOT NULL
);
CREATE INDEX idx_events_timestamp ON events(timestamp DESC);
CREATE INDEX idx_events_repo ON events(repo_name);

CREATE TABLE cascade_history (
    cascade_id TEXT PRIMARY KEY,
    trigger_repo TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    created_prs TEXT DEFAULT '[]', -- JSON array
    created_at TEXT NOT NULL,
    completed_at TEXT
);
```

**Tests:**
- Init creates tables
- Upsert repos (insert then update)
- Upsert edges with staleness
- Insert and query events with filters (by repo, type, since, limit)
- Store and retrieve cascade history

**Commit:** `feat(db): SQLite cache with repos, edges, events, and cascade history`

### Task 1.4: Gitmodules Scanner

**Files:**
- Create: `src-tauri/src/discovery/mod.rs`
- Create: `src-tauri/src/discovery/gitmodules.rs`
- Create: `src-tauri/src/discovery/org.rs`
- Create: `src-tauri/tests/discovery_test.rs`

**Dependencies:** Task 1.1 (config), Task 1.2 (GitHub client)

**What to build:**
- Parse `.gitmodules` files recursively from a workspace root
- Extract submodule name, path, and URL
- Build parent→child dependency relationships from the nesting
- Query GitHub org for all repos (filtered by config excludes)
- Merge gitmodules-discovered repos with org-discovered repos
- Apply config overrides (`[repos.*]` entries)

**Tests:**
- Parse single `.gitmodules` file with 3 submodules
- Recursive parse (nested submodules)
- Exclude patterns filter correctly
- Org repo list merges with gitmodule repos (no duplicates)
- Config overrides apply (custom tags, explicit depends_on)

**Commit:** `feat(discovery): scan .gitmodules recursively and merge with GitHub org repos`

### Task 1.5: Dependency Graph Engine

**Files:**
- Create: `src-tauri/src/graph/mod.rs`
- Create: `src-tauri/src/graph/builder.rs`
- Create: `src-tauri/src/graph/status.rs`
- Create: `src-tauri/src/graph/drift.rs`
- Create: `src-tauri/tests/graph_test.rs`

**Dependencies:** Task 1.2 (GitHub client), Task 1.3 (SQLite), Task 1.4 (discovery)

**What to build:**
- `GraphBuilder`: takes discovered repos + GitHub data, builds `Graph` struct
- Compute `RepoStatus` for each node: check CI status, open PRs, dependency staleness
- Compute `is_stale` for each edge: compare submodule pointer commit vs latest upstream commit
- `DriftDetector`: identify all stale edges, compute `DriftInfo` (commits behind, time behind)
- Topological sort: compute correct dependency order for cascade/batch operations
- Cache graph in SQLite; support incremental updates (refresh single repo without rebuilding all)

**Tests:**
- Build graph from 3 repos with 2 edges
- Status computation: up_to_date, updates_available, ci_failing, prs_active
- Drift detection: identify stale edge with commit count
- Topological sort: correct ordering for `A → B → C` chain
- Topological sort: handles diamond dependencies (`A → B, A → C, B → D, C → D`)
- Incremental update: refresh one repo, others unchanged

**Commit:** `feat(graph): dependency graph engine with status computation and drift detection`

### Task 1.6: Tauri IPC Commands

**Files:**
- Create: `src-tauri/src/commands/mod.rs`
- Create: `src-tauri/src/commands/auth.rs`
- Create: `src-tauri/src/commands/graph.rs`
- Create: `src-tauri/src/commands/detail.rs`
- Create: `src-tauri/src/commands/events.rs`
- Create: `src-tauri/src/commands/cascade.rs`
- Create: `src-tauri/src/commands/config.rs`
- Modify: `src-tauri/src/lib.rs`

**Dependencies:** Tasks 1.1–1.5

**What to build:**
- Thin wrappers: each `#[tauri::command]` validates input, delegates to domain module, returns typed result
- Register all commands with Tauri's `invoke_handler`
- Manage shared state via `tauri::State<AppState>` (holds GitHub client, DB connection, graph cache)
- Background poller: spawn a Tokio task that polls GitHub events every 60 seconds, emits Tauri events to frontend

**Tests:**
- Each command handler validates input and returns correct error on bad input
- State management: commands share GitHub client and DB

**Commit:** `feat(commands): Tauri IPC command handlers for all MVP operations`

### Task 1.7: PR Cascade Engine

**Files:**
- Create: `src-tauri/src/cascade/mod.rs`
- Create: `src-tauri/src/cascade/preview.rs`
- Create: `src-tauri/src/cascade/executor.rs`
- Create: `src-tauri/tests/cascade_test.rs`

**Dependencies:** Task 1.5 (graph engine), Task 1.2 (GitHub client)

**What to build:**
- `CascadePreview`: given a trigger repo, walk the graph upward, compute the full cascade path with branch names and PR titles
- `CascadeExecutor`: for each hop in the path:
  1. Create branch from target repo's default branch (named `constellation/bump-{dep}-{short-sha}`)
  2. Update submodule pointer to latest commit
  3. Create PR with title `constellation: bump {dep}` and body linking to cascade context
  4. Apply configured label
- Track cascade state in SQLite
- Handle partial failures: if one PR creation fails, report what succeeded

**Tests:**
- Preview: linear chain `A → B → C` produces 2 cascade paths
- Preview: diamond `A → B, A → C, B → D, C → D` produces correct paths (no duplicates)
- Executor: creates branch, updates submodule, creates PR (mocked GitHub)
- Executor: partial failure reports created PRs and error

**Commit:** `feat(cascade): PR cascade engine with preview and execution`

### Task 1.8: Batch Promotion Engine

**Files:**
- Create: `src-tauri/src/cascade/batch.rs`
- Create: `src-tauri/tests/batch_test.rs`

**Dependencies:** Task 1.5 (graph engine), Task 1.7 (cascade engine)

**What to build:**
- `BatchPreview`: given a list of repo names, compute the promotion order using topological sort, generate all cascade paths
- `BatchExecutor`: execute all promotions in dependency order, reusing cascade executor logic
- Merge order: ensure downstream repos are promoted before upstream consumers

**Tests:**
- Batch with 3 drifted repos produces correct merge order
- Batch respects dependency order (leaf repos first)
- Batch reuses cascade executor correctly

**Commit:** `feat(cascade): batch promotion with dependency-ordered execution`

### Task 1.9: GitHub Event Poller

**Files:**
- Create: `src-tauri/src/poller.rs`
- Create: `src-tauri/tests/poller_test.rs`

**Dependencies:** Task 1.2 (GitHub client), Task 1.3 (SQLite), Task 1.5 (graph engine)

**What to build:**
- Background task: poll GitHub org events every 60 seconds
- Map GitHub events to `Event` type (push, PR open/merge/close, CI status change)
- Store new events in SQLite
- After polling, recompute drift for changed repos
- Emit Tauri events (`constellation://events-updated`, `constellation://graph-updated`) so frontend can refresh

**Tests:**
- Maps GitHub push event to internal Event
- Maps GitHub PR event to internal Event
- Deduplicates events already in DB
- Emits graph update event when drift changes

**Commit:** `feat(poller): background GitHub event polling with drift detection`

---

## Phase 2: Frontend Core (react-frontend agent)

Can run in parallel with Phase 1 after Phase 0 completes and the IPC contract is verified.

Frontend tasks use mock data initially (since backend may not be ready), then switch to real IPC calls.

### Task 2.1: App Shell and Layout

**Files:**
- Create: `src/components/layout/AppShell.tsx`
- Create: `src/components/layout/Sidebar.tsx`
- Create: `src/components/layout/MainArea.tsx`
- Modify: `src/App.tsx`
- Create: `src/hooks/useTauriCommand.ts`

**Dependencies:** Task 0.2 (frontend tooling), Task 0.4 (shared types)

**What to build:**
- App shell: dark sidebar (260px) + main content area
- Sidebar: collapsible, contains activity feed
- Main area: full-width graph rendering area with repo detail slide-out
- `useTauriCommand` hook: wraps `@tauri-apps/api/core invoke()` with loading/error states
- Use Compass Brand colors: charcoal sidebar (`#1A1A1A`), cream main area (`#F7F5F0`)
- Header bar with app title, auth status indicator, and refresh button

**Tests:**
- Shell renders sidebar and main area
- Sidebar collapses/expands
- useTauriCommand returns loading/data/error states

**Commit:** `feat(ui): app shell with sidebar, main area, and IPC hook`

### Task 2.2: GitHub Auth Screen

**Files:**
- Create: `src/components/auth/AuthScreen.tsx`
- Create: `src/components/auth/TokenInput.tsx`
- Create: `src/hooks/useAuth.ts`

**Dependencies:** Task 2.1

**What to build:**
- Auth screen: shown when not authenticated
- Token input: paste GitHub PAT, submit, show loading, show success/error
- Persist auth state: check `get_auth_status` on app launch, show auth screen if not authenticated
- After successful auth, transition to main dashboard

**Tests:**
- Shows auth screen when unauthenticated
- Submits token via IPC command
- Transitions to dashboard on success
- Shows error on invalid token

**Commit:** `feat(ui): GitHub authentication screen with token input`

### Task 2.3: Dependency Graph Component

**Files:**
- Create: `src/components/graph/DependencyGraph.tsx`
- Create: `src/components/graph/useGraphData.ts`
- Create: `src/components/graph/graphStyles.ts`
- Create: `src/components/graph/graphLayouts.ts`

**Dependencies:** Task 2.1, IPC contract types

**What to build:**
- Cytoscape.js graph rendering in a React component
- Map `Graph` data (nodes + edges) to Cytoscape elements
- Node styling by status:
  - `up_to_date` → green (`#4A5D4E` Sage Wisdom)
  - `updates_available` → yellow (`#D4A84B` Amber Caution)
  - `ci_failing` → red (`#A05040` Burnt Clay)
  - `prs_active` → blue pulse (animated border with `#5C6B7F` Slate Horizon)
- Edge styling: solid for current, dashed for stale
- Layout modes: hierarchical (dagre) and force-directed (cose)
- Toggle between layouts
- Zoom, pan, fit-to-screen controls
- Click node → emit event for detail panel
- Click edge → emit event showing dependency detail

**Tests:**
- Renders graph with mock data (3 nodes, 2 edges)
- Applies correct style per status
- Layout toggle switches between hierarchical and force-directed
- Click events fire correctly

**Commit:** `feat(graph): interactive Cytoscape dependency graph with status coloring`

### Task 2.4: Activity Feed Component

**Files:**
- Create: `src/components/feed/ActivityFeed.tsx`
- Create: `src/components/feed/EventItem.tsx`
- Create: `src/components/feed/EventFilter.tsx`
- Create: `src/hooks/useEvents.ts`

**Dependencies:** Task 2.1

**What to build:**
- Chronological event list in the sidebar
- Each event shows: icon (by type), repo name, description, relative timestamp
- Event type icons: push (arrow-up), PR (git-pull-request), CI (check-circle/x-circle), drift (alert-triangle)
- Filter bar: filter by repo (multi-select), event type (checkboxes)
- Click event → highlight corresponding node in graph
- Virtualized list for performance (react-window or similar)
- Listen for `constellation://events-updated` Tauri event to auto-refresh

**Tests:**
- Renders list of events
- Filters by repo name
- Filters by event type
- Click event emits graph highlight event

**Commit:** `feat(feed): activity feed with filtering and graph integration`

### Task 2.5: Repo Detail Panel

**Files:**
- Create: `src/components/detail/RepoDetailPanel.tsx`
- Create: `src/components/detail/StatusBar.tsx`
- Create: `src/components/detail/DependencyList.tsx`
- Create: `src/components/detail/PullRequestList.tsx`
- Create: `src/components/detail/CommitList.tsx`
- Create: `src/components/detail/ActionButtons.tsx`
- Create: `src/hooks/useRepoDetail.ts`

**Dependencies:** Task 2.1

**What to build:**
- Slide-out panel (right side, 400px) triggered by graph node click
- Sections:
  - **Status bar**: repo name, branch, last commit time, CI badge, open PR count
  - **Dependencies**: upstream (what this depends on) and downstream (what depends on this), with drift indicators
  - **Open PRs**: list with title, author, CI status, link to GitHub
  - **Recent commits**: last 10 commits with message, author, date
  - **Actions**: "Start Cascade", "Include in Batch", "Open in VS Code" (`vscode://file/{path}`), "Open on GitHub"
- Close button and click-outside-to-close
- Loading skeleton while fetching

**Tests:**
- Panel opens on node click, closes on close button
- Renders all sections with mock data
- Action buttons call correct IPC commands
- Shows loading skeleton while fetching

**Commit:** `feat(detail): repo detail slide-out panel with status, PRs, commits, and actions`

### Task 2.6: Cascade Workflow UI

**Files:**
- Create: `src/components/cascade/CascadePreviewDialog.tsx`
- Create: `src/components/cascade/CascadePathView.tsx`
- Create: `src/components/cascade/CascadeProgress.tsx`
- Create: `src/hooks/useCascade.ts`

**Dependencies:** Task 2.3 (graph), Task 2.5 (detail panel)

**What to build:**
- Preview dialog: triggered from "Start Cascade" button in repo detail
  - Shows the full cascade path as a mini-graph or ordered list
  - Each hop shows: source repo → target repo, branch name, PR title
  - "Execute" and "Cancel" buttons
- Progress view: after execution
  - Shows each PR being created with status (pending/created/failed)
  - Links to created PRs on GitHub
  - Final summary: X PRs created successfully
- Handle partial failures: show which PRs were created, which failed

**Tests:**
- Preview dialog shows correct cascade path
- Execute button calls IPC command
- Progress view updates as PRs are created
- Handles partial failure gracefully

**Commit:** `feat(cascade): cascade preview dialog and execution progress UI`

### Task 2.7: Batch Promotion UI

**Files:**
- Create: `src/components/batch/DriftOverview.tsx`
- Create: `src/components/batch/BatchPreviewDialog.tsx`
- Create: `src/components/batch/BatchProgress.tsx`
- Create: `src/hooks/useBatch.ts`

**Dependencies:** Task 2.3 (graph), Task 2.6 (cascade UI — shares patterns)

**What to build:**
- Drift overview: accessible from a toolbar button or keyboard shortcut
  - Table of all drifted repos: repo name, dependency, commits behind, time behind, upstream CI status
  - Checkboxes to select repos for batch promotion
  - "Promote Selected" button
- Batch preview dialog: shows ordered list of PRs to create with merge order
- Batch progress: same pattern as cascade progress
- "Select All" / "Deselect All" convenience buttons

**Tests:**
- Drift overview renders table with mock drift data
- Checkboxes select/deselect repos
- Preview dialog shows correct merge order
- Execute triggers IPC command with selected repos

**Commit:** `feat(batch): drift overview and batch promotion UI`

---

## Phase 3: Integration (Lead — Sequential)

### Task 3.1: Contract Verification

**Dependencies:** Phase 1 + Phase 2 complete

**Steps:**
1. List all `invoke()` calls in frontend code with their command names and argument shapes
2. List all `#[tauri::command]` functions in backend with their parameter and return types
3. Diff the two lists — every frontend call must have a matching backend command with compatible types
4. Fix any mismatches

### Task 3.2: End-to-End Validation

**Steps:**
1. Run `pnpm tauri dev`
2. Auth screen appears → enter PAT → transitions to dashboard
3. Graph loads with real repos from Compass-Brand org
4. Nodes show correct status colors
5. Click a node → detail panel opens with real data
6. Activity feed shows recent events
7. Trigger cascade preview from a repo → shows correct path
8. Trigger batch promotion → drift table shows correct data
9. Execute a cascade (on a test branch) → PRs created on GitHub
10. Verify created PRs have correct labels, descriptions, and submodule bumps

---

## Task Dependency Graph

```
Phase 0 (Lead - Sequential)
  0.1 → 0.2 → 0.3 → 0.4
                         ↓
         ┌───────────────┴────────────────┐
         ↓                                ↓
Phase 1 (rust-backend)          Phase 2 (react-frontend)
  1.1 → 1.2 → 1.4                 2.1 → 2.2
         ↓                         ↓
  1.3 ───┤                   2.3   2.4   2.5
         ↓                    ↓         ↓
  1.5 → 1.6                  2.6  ←── 2.5
   ↓                          ↓
  1.7 → 1.8                  2.7
   ↓
  1.9
         ↓                                ↓
         └───────────────┬────────────────┘
                         ↓
Phase 3 (Lead - Sequential)
  3.1 → 3.2
```

**Parallelism:** Phase 1 and Phase 2 run fully in parallel after Phase 0.
Within Phase 1, tasks 1.1 and 1.3 can start in parallel. Tasks 1.7, 1.8, 1.9 can run after 1.5.
Within Phase 2, tasks 2.3, 2.4, 2.5 can run in parallel after 2.1.

---

## Acceptance Criteria

1. **Graph renders** — Launches and shows Compass Brand repos as an interactive DAG
2. **Status colors** — Nodes reflect actual CI and drift status from GitHub
3. **Activity feed** — Shows real cross-repo events, filterable by repo and type
4. **Repo detail** — Click a node, see status, PRs, commits, dependencies
5. **PR cascade** — Preview and execute a cascade, PRs created on GitHub with correct labels
6. **Batch promotion** — View drift, select repos, promote in correct dependency order
7. **Dry-run confirmation** — Both cascade and batch show preview before any write operations
8. **Auth** — GitHub PAT authentication with secure storage
9. **Config** — Reads `constellation.toml`, merges with auto-discovered state
10. **Offline start** — App launches fast using SQLite cache even without network

---

## Validation Checklists

### rust-backend Validation

```bash
# All tests pass
cargo test

# Clippy clean
cargo clippy -- -D warnings

# Format check
cargo fmt --check
```

### react-frontend Validation

```bash
# TypeScript compiles
pnpm exec tsc --noEmit

# Tests pass
pnpm test

# Lint clean
pnpm lint

# Build succeeds
pnpm build
```

### Lead Integration Validation

```bash
# Full app launches
pnpm tauri dev

# Manual E2E walkthrough (see Task 3.2)
```
