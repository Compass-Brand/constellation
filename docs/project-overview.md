# Constellation — Project Overview

**Generated:** 2026-02-12
**Scan Level:** Exhaustive
**Repository Type:** Monolith

---

## Executive Summary

Constellation is a polyrepo management desktop application that gives developers monorepo-level coordination while preserving polyrepo independence. It provides live dependency graphs, PR cascade automation, and batch promotion across multi-repository workspaces.

The application uses a two-language architecture: a Rust backend handling all business logic (GitHub API, graph computation, PR orchestration, SQLite caching) and a React/TypeScript frontend providing the interactive dashboard. Communication between the two layers happens through Tauri v2's IPC bridge.

---

## Tech Stack Summary

| Layer | Technology | Version |
|-------|-----------|---------|
| Desktop shell | Tauri v2 | 2.x |
| Frontend framework | React | 19.x |
| Frontend language | TypeScript | 5.7.3 |
| Graph rendering | Cytoscape.js | 3.33.x |
| Backend language | Rust | stable |
| GitHub API client | Octocrab | latest |
| Configuration | TOML (`toml` crate) | — |
| Local storage | SQLite (`rusqlite`) | — |
| Styling | Tailwind CSS | v4 |
| UI components | Shadcn/ui + Radix UI | — |
| Icons | Lucide React | — |
| State management | TanStack React Query | v5 |
| Build tool | Vite | 6.x |
| Test framework (frontend) | Vitest + React Testing Library | 3.x |
| Test framework (backend) | cargo test + wiremock | — |
| Package manager | pnpm | — |

---

## Architecture Classification

| Property | Value |
|----------|-------|
| Architecture pattern | Layered with domain separation |
| Repository type | Monolith (single codebase) |
| Project type | Desktop application |
| Backend pattern | Domain modules with thin IPC command wrappers |
| Frontend pattern | Component-based with hooks for IPC abstraction |
| Data flow | Unidirectional: GitHub API → Rust backend → React frontend |
| State ownership | Backend is source of truth (SQLite); frontend derives via TanStack Query |

---

## Repository Structure

```
constellation/
├── src-tauri/           # Rust backend (Tauri v2)
│   ├── src/
│   │   ├── commands/    # 8 files — Tauri IPC handlers (19 commands)
│   │   ├── github/      # 5 files — GitHub API client (Octocrab wrapper)
│   │   ├── graph/       # 4 files — Dependency graph engine (DAG, toposort)
│   │   ├── cascade/     # 4 files — PR cascade + batch promotion
│   │   ├── db/          # 3 files — SQLite cache (5 tables, WAL mode)
│   │   ├── discovery/   # 3 files — Workspace discovery (.gitmodules, org)
│   │   ├── config.rs    # constellation.toml parsing
│   │   ├── poller.rs    # Background event polling
│   │   ├── types.rs     # Shared domain types
│   │   ├── lib.rs       # App setup + state management
│   │   └── main.rs      # Entry point
│   └── Cargo.toml
├── src/                 # React frontend
│   ├── components/      # 8 directories, 34 components
│   ├── hooks/           # 12 custom hooks
│   ├── lib/             # Shared types + utilities
│   ├── test/            # Test setup (Tauri mock)
│   ├── App.tsx          # Root component
│   ├── main.tsx         # React DOM entry
│   └── index.css        # Tailwind v4 theme
└── Configuration files  # package.json, tsconfig, vite, vitest, etc.
```

---

## Codebase Metrics

| Metric | Value |
|--------|-------|
| Rust source files | 32 |
| TypeScript source files | 75 |
| Estimated Rust LOC | ~4,400 |
| Estimated TypeScript LOC | ~3,600 |
| Tauri IPC commands | 19 |
| React components | 34 |
| Custom hooks | 12 |
| Rust domain modules | 7 |
| SQLite tables | 5 |
| Tauri event channels | 2 |
| Rust tests | 76 |
| Frontend tests | ~144 |
| Total tests | ~220 |

---

## Key Features (Implemented)

1. **GitHub Authentication** — PAT-based auth with rate limit monitoring
2. **Workspace Discovery** — Merges .gitmodules, org repos, and config overrides
3. **Live Dependency Graph** — Cytoscape.js DAG with status-colored nodes and multiple layout modes
4. **Activity Feed** — Filterable event stream from GitHub (pushes, PRs, reviews, CI)
5. **Repo Detail Panel** — Slide-out panel with status, dependencies, PRs, commits
6. **PR Cascade Preview & Execute** — BFS cascade path computation, automated PR creation
7. **Batch Promotion** — Topological sort-ordered batch merge across drifted repos
8. **Drift Detection** — Identifies repos behind upstream with severity scoring
9. **Onboarding Wizard** — 5-step workspace setup with live mini-graph preview
10. **Background Polling** — Tokio interval-based GitHub event polling with push notifications

---

## Links to Detailed Documentation

- [Architecture](./architecture.md) — System architecture, module design, data flow
- [Source Tree Analysis](./source-tree-analysis.md) — Annotated directory tree
- [Component Inventory](./component-inventory.md) — UI component catalog
- [Development Guide](./development-guide.md) — Setup, build, test, workflow
- [Configuration Reference](./reference/configuration.md) — `constellation.toml` schema
- [ADR-0001: Tech Stack](./architecture/decisions/0001-tech-stack.md) — Technology decision record
- [Architecture Overview](./architecture/overview.md) — High-level system context
