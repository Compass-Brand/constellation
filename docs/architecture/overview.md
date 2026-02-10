# Architecture Overview

**Last reviewed:** 2025-02-10

## System Context

Constellation is a desktop application that manages polyrepo workflows. It sits between the developer and their GitHub repositories, providing visibility and automation.

```
┌──────────┐     ┌───────────────┐     ┌──────────┐
│Developer │────>│ Constellation │────>│ GitHub   │
│          │<────│  (Tauri App)  │<────│ API      │
└──────────┘     └───────┬───────┘     └──────────┘
                         │
                   ┌─────▼─────┐
                   │ Local FS  │
                   │ (.git,    │
                   │  .toml)   │
                   └───────────┘
```

## Component Architecture

### Rust Backend (`src-tauri/`)

The backend is organized into domain modules:

| Module | Responsibility |
|--------|---------------|
| `github` | GitHub API client. Wraps Octocrab. Handles auth, rate limiting, pagination. |
| `graph` | Dependency graph engine. Builds and maintains the DAG from discovered repos. |
| `cascade` | PR cascade logic. Computes cascade paths, creates branches/PRs in order. |
| `config` | Parses `constellation.toml`. Merges auto-discovered state with user overrides. |
| `db` | SQLite cache. Stores repo state, PR history, event log for fast startup. |
| `commands` | Tauri IPC handlers. Thin layer that validates input and delegates to domain modules. |

### React Frontend (`src/`)

The frontend renders three main views:

| Component | Purpose |
|-----------|---------|
| `graph/` | Cytoscape.js dependency graph. Interactive DAG with status-colored nodes. |
| `feed/` | Activity feed. Chronological, filterable stream of cross-repo events. |
| `detail/` | Repo detail panel. Slide-out panel for inspecting a single repo. |

### Data Flow

1. **Startup:** Backend reads `constellation.toml`, scans `.gitmodules`, queries GitHub API
2. **Graph build:** Backend constructs DAG from discovered repos and dependencies
3. **Frontend render:** Frontend receives graph data via IPC and renders Cytoscape
4. **Polling:** Backend polls GitHub API for events, updates graph state, pushes to frontend
5. **User action:** User triggers cascade/promote in UI, frontend sends IPC command, backend executes

### State Management

- **Backend (source of truth):** Repo state, dependency graph, PR tracking stored in SQLite
- **Frontend (derived):** TanStack Query caches IPC responses. No persistent frontend state.
- **Config (declarative):** `constellation.toml` defines workspace preferences. Auto-discovery fills gaps.

## Key Design Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Backend-first architecture | All logic in Rust | Enables future CLI and web API without duplication |
| SQLite for local cache | `rusqlite` | Fast startup, offline graph rendering, no external deps |
| Polling over webhooks (MVP) | Timed GitHub API calls | Simpler for desktop app, webhooks added in Phase 2 |
| Cytoscape.js for graph | Interactive network graph lib | Purpose-built for DAGs, better than D3 for this use case |
| TOML for config | `constellation.toml` | Familiar to Rust ecosystem, readable, version-controllable |

## Security Considerations

- GitHub tokens stored in OS keychain via Tauri's secure storage API
- No tokens in config files or environment variables at rest
- All GitHub API calls over HTTPS
- SQLite database is local-only, not synced or shared
