# Source Tree Analysis

**Generated:** 2026-02-12
**Scan Level:** Exhaustive

---

## Complete Directory Tree

```
constellation/.worktrees/feat-mvp/
│
├── src-tauri/                          # Rust backend (Tauri v2 shell)
│   ├── Cargo.toml                      # Rust dependencies and project config
│   ├── build.rs                        # Tauri build script
│   ├── tauri.conf.json                 # Tauri app configuration
│   └── src/
│       ├── main.rs                     # ⚡ ENTRY POINT — launches Tauri runtime
│       ├── lib.rs                      # App setup: registers all IPC commands, manages state
│       ├── types.rs                    # 📦 Shared domain types (AuthStatus, RepoNode, Graph, etc.)
│       ├── config.rs                   # TOML config parser (constellation.toml)
│       ├── poller.rs                   # Background event poller (Tokio interval)
│       │
│       ├── commands/                   # Tauri IPC command handlers (thin delegation layer)
│       │   ├── mod.rs                  # AppState definition (GitHubClient, Database, Graph)
│       │   ├── auth.rs                 # github_auth, get_auth_status
│       │   ├── graph.rs                # discover_repos, get_graph, refresh_graph
│       │   ├── detail.rs              # get_repo_detail
│       │   ├── events.rs              # get_events
│       │   ├── cascade.rs             # preview_cascade, execute_cascade, get_drift, preview_batch, execute_batch
│       │   ├── config.rs              # get_config, save_config
│       │   └── onboarding.rs          # list_user_orgs, list_org_repos, scan_local_directory, workspace path mgmt
│       │
│       ├── github/                     # GitHub API client (Octocrab wrapper)
│       │   ├── mod.rs                  # Re-exports
│       │   ├── client.rs              # 🔑 GitHubClient struct, auth, rate limit checking
│       │   ├── events.rs              # Event polling and mapping
│       │   ├── pulls.rs               # PR listing and creation
│       │   └── repos.rs               # Repo listing, CI status checks
│       │
│       ├── graph/                      # Dependency graph engine
│       │   ├── mod.rs                  # Re-exports
│       │   ├── builder.rs             # 🏗️ DAG construction, Kahn's topological sort, DB caching
│       │   ├── drift.rs               # Drift detection between dependency versions
│       │   └── status.rs              # Repo status computation (up-to-date, drifted, failing)
│       │
│       ├── cascade/                    # PR cascade and batch promotion engine
│       │   ├── mod.rs                  # Re-exports + PrCreator trait definition
│       │   ├── preview.rs             # BFS cascade path preview (reverse adjacency)
│       │   ├── executor.rs            # Cascade PR creation via PrCreator trait
│       │   └── batch.rs               # Batch promotion with topological sort ordering
│       │
│       ├── db/                         # SQLite persistence layer
│       │   ├── mod.rs                  # Re-exports
│       │   ├── schema.rs              # DDL: 5 tables (repos, edges, events, cascade_history, app_settings), WAL mode
│       │   └── queries.rs             # CRUD operations with deduplication
│       │
│       └── discovery/                  # Workspace discovery
│           ├── mod.rs                  # Re-exports
│           ├── gitmodules.rs          # .gitmodules recursive parser
│           └── org.rs                 # Merge strategy: gitmodules + org repos + config overrides
│
├── src/                                # React/TypeScript frontend
│   ├── main.tsx                        # ⚡ ENTRY POINT — React DOM render
│   ├── App.tsx                         # Root component: auth flow → onboarding → dashboard
│   ├── index.css                       # 🎨 Tailwind v4 theme (Compass Brand design system)
│   │
│   ├── lib/
│   │   ├── types.ts                   # 📦 TypeScript mirrors of Rust types
│   │   └── utils.ts                   # cn() utility (clsx + tailwind-merge)
│   │
│   ├── test/
│   │   └── setup.ts                   # Vitest setup: mocks @tauri-apps/api/core and event
│   │
│   ├── hooks/                          # Custom hooks for Tauri IPC abstraction
│   │   ├── useAuth.ts                 # Auth state + mutation (3 tests)
│   │   ├── useTauriCommand.ts         # Generic query/mutation wrappers (4 tests)
│   │   ├── useEvents.ts              # Event feed with live listener
│   │   ├── useRepoDetail.ts          # Single repo detail query
│   │   ├── useCascade.ts             # Cascade preview + execute mutations
│   │   ├── useBatch.ts               # Drift query + batch preview/execute
│   │   ├── useWorkspaceStatus.ts     # Workspace path status check
│   │   ├── useOnboarding.ts          # 🎯 Complex reducer (12 actions, DFS cycle detection, 13 tests)
│   │   ├── useOrgList.ts             # GitHub org listing
│   │   └── useLocalScan.ts           # Local directory scanning
│   │
│   └── components/
│       ├── auth/                       # Authentication UI
│       │   ├── index.ts               # Barrel export
│       │   ├── AuthScreen.tsx         # Login screen (5 tests)
│       │   └── TokenInput.tsx         # PAT input with show/hide toggle
│       │
│       ├── layout/                     # App shell
│       │   ├── index.ts
│       │   ├── AppShell.tsx           # Main layout container (5 tests)
│       │   ├── Sidebar.tsx            # Navigation sidebar (5 tests)
│       │   └── MainArea.tsx           # Content area wrapper
│       │
│       ├── graph/                      # Dependency graph visualization
│       │   ├── index.ts
│       │   ├── DependencyGraph.tsx    # 🎯 Cytoscape.js graph component (6 tests)
│       │   ├── graphStyles.ts         # Node/edge styling + STATUS_COLORS
│       │   ├── graphLayouts.ts        # Layout configs (dagre hierarchical, etc.)
│       │   └── useGraphData.ts        # Graph query with live event listener
│       │
│       ├── feed/                       # Activity feed
│       │   ├── index.ts
│       │   ├── ActivityFeed.tsx       # Event list with filtering (5 tests)
│       │   ├── EventItem.tsx          # Single event display
│       │   └── EventFilter.tsx        # Type/repo filter bar
│       │
│       ├── detail/                     # Repo detail panel
│       │   ├── index.ts
│       │   ├── RepoDetailPanel.tsx    # Slide-out panel (7 tests)
│       │   ├── StatusBar.tsx          # Repo health status
│       │   ├── DependencyList.tsx     # Dependency relationships
│       │   ├── PullRequestList.tsx    # Open PRs
│       │   ├── CommitList.tsx         # Recent commits
│       │   └── ActionButtons.tsx      # Cascade/promote triggers
│       │
│       ├── cascade/                    # Cascade PR dialog
│       │   ├── index.ts
│       │   ├── CascadePreviewDialog.tsx  # Preview + confirm dialog (6 tests)
│       │   ├── CascadePathView.tsx    # Visual cascade path
│       │   └── CascadeProgress.tsx    # Execution progress tracker
│       │
│       ├── batch/                      # Batch promotion UI
│       │   ├── index.ts
│       │   ├── DriftOverview.tsx      # Workspace drift summary (6 tests)
│       │   ├── BatchPreviewDialog.tsx # Batch preview + confirm (5 tests)
│       │   └── BatchProgress.tsx      # Batch execution progress
│       │
│       └── onboarding/                 # Workspace setup wizard
│           ├── index.ts
│           ├── OnboardingWizard.tsx   # 5-step wizard controller (4 tests)
│           ├── OrgStep.tsx            # Step 1: Select GitHub org (6 tests)
│           ├── RepoSelectionStep.tsx  # Step 3: Choose repos (10 tests)
│           ├── LocalDirectoryStep.tsx # Step 2: Local directory (7 tests)
│           ├── DependencyEditorStep.tsx # Step 4: Edit dependencies (9 tests)
│           ├── ConfirmStep.tsx        # Step 5: Review + create (12 tests)
│           ├── StepIndicator.tsx      # Progress dots (4 tests)
│           ├── AmbientBackground.tsx  # Animated particle background (3 tests)
│           ├── MiniGraph.tsx          # Live Cytoscape preview
│           └── DependencyList.tsx     # Dependency editor list
│
├── package.json                        # Frontend dependencies and scripts
├── tsconfig.json                       # TypeScript strict config
├── vite.config.ts                      # Vite dev server (port 5183, Tailwind v4)
├── vitest.config.ts                    # Vitest with jsdom
├── components.json                     # Shadcn/ui configuration
├── index.html                          # SPA entry point
├── CLAUDE.md                           # Project instructions for Claude Code
├── README.md                           # Project README
├── CHANGELOG.md                        # Release changelog
├── CONTRIBUTING.md                     # Contribution guidelines
└── LICENSE                             # License file
```

---

## Critical Folders

| Folder | Purpose | Key Files |
|--------|---------|-----------|
| `src-tauri/src/commands/` | IPC boundary — all frontend-backend communication | `mod.rs` (AppState), all command handlers |
| `src-tauri/src/github/` | External API integration — all GitHub communication | `client.rs` (auth, rate limits) |
| `src-tauri/src/graph/` | Core algorithm — dependency DAG and topological sort | `builder.rs` (graph construction) |
| `src-tauri/src/cascade/` | Core algorithm — PR cascade and batch promotion | `preview.rs` (BFS), `executor.rs` (PR creation) |
| `src-tauri/src/db/` | Persistence — SQLite cache for offline/fast startup | `schema.rs` (DDL), `queries.rs` (CRUD) |
| `src/components/graph/` | Primary visualization — interactive dependency graph | `DependencyGraph.tsx` (Cytoscape integration) |
| `src/components/onboarding/` | First-run experience — 10 components, 55 tests | `OnboardingWizard.tsx` (step controller) |
| `src/hooks/` | IPC abstraction — all frontend-to-backend calls | `useTauriCommand.ts` (generic wrapper) |

---

## Entry Points

| Entry Point | File | Purpose |
|-------------|------|---------|
| Rust main | `src-tauri/src/main.rs` | Launches Tauri runtime |
| Rust lib | `src-tauri/src/lib.rs` | Registers IPC commands, initializes state |
| React main | `src/main.tsx` | Renders React app into DOM |
| React root | `src/App.tsx` | Auth → Onboarding → Dashboard routing |
| HTML | `index.html` | SPA shell loading React bundle |
