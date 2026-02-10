# Constellation

Polyrepo management tool that brings monorepo coordination to multi-repository workflows. Visualize dependencies, cascade PRs, and batch-promote changes across your entire repo network from a single interface.

## The Problem

Polyrepos offer independence and flexibility, but coordinating across them is painful:

- **Dependency drift** — Upstream repos move ahead while downstream repos point at stale commits
- **PR chains** — A single change can require PRs across 3+ repos, created and merged in the correct order
- **No visibility** — No single view of branch states, CI health, and pending updates across all repos
- **Manual coordination** — Release order, compatibility checks, and version bumps are all manual

Monorepo tools like Turborepo solve these problems for monorepos. Constellation solves them for polyrepos.

## What It Does

- **Live dependency graph** — Interactive DAG of all repos and their relationships, color-coded by status
- **PR cascade** — Trigger a change in a leaf repo and automatically create PRs up the dependency chain
- **Batch promotion** — Collect pending updates across repos and promote them in one coordinated operation
- **Activity feed** — Cross-repo event stream showing pushes, PRs, CI results, and drift detection
- **Zero-config start** — Auto-discovers repos from `.gitmodules` and GitHub org membership
- **Full config control** — Override anything via `constellation.toml`

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Desktop shell | Tauri v2 |
| Frontend | React + TypeScript |
| Graph rendering | Cytoscape.js |
| Backend | Rust |
| GitHub API | Octocrab |
| Config | TOML |
| Local storage | SQLite |

## Status

**Phase 1 (MVP)** — In development.

See [Design Document](docs/plans/2025-02-10-constellation-design.md) for full architecture and phased roadmap.

## Development

### Prerequisites

- [Rust](https://rustup.rs/) (latest stable)
- [Node.js](https://nodejs.org/) (v20+)
- [pnpm](https://pnpm.io/) (v9+)
- Tauri v2 CLI: `cargo install tauri-cli --version "^2"`

### Setup

```bash
git clone https://github.com/Compass-Brand/constellation.git
cd constellation
pnpm install
cargo tauri dev
```

### Project Structure

```
constellation/
├── src-tauri/           # Rust backend (Tauri commands, GitHub API, graph engine)
│   ├── src/
│   │   ├── commands/    # Tauri IPC command handlers
│   │   ├── github/      # GitHub API client (Octocrab)
│   │   ├── graph/       # Dependency graph engine
│   │   ├── cascade/     # PR cascade and batch promotion logic
│   │   ├── config/      # constellation.toml parsing
│   │   └── db/          # SQLite state cache
│   └── Cargo.toml
├── src/                 # React frontend
│   ├── components/      # UI components
│   │   ├── graph/       # Cytoscape dependency graph
│   │   ├── feed/        # Activity feed
│   │   ├── detail/      # Repo detail panel
│   │   └── ui/          # Shared UI primitives
│   ├── hooks/           # React hooks for Tauri IPC
│   └── App.tsx
├── docs/
│   ├── plans/           # Design documents
│   ├── architecture/    # Architecture docs and ADRs
│   └── brand/           # Brand guidelines reference
└── constellation.toml   # Example workspace config
```

## Configuration

Constellation auto-discovers repos from `.gitmodules` and GitHub org membership. Override with `constellation.toml`:

```toml
[workspace]
name = "my-project"
github_org = "My-Org"
default_branch = "main"

[discovery]
scan_gitmodules = true
scan_org_repos = true
exclude = ["archived-*"]

[cascade]
branch_prefix = "constellation/"
pr_label = "constellation-cascade"
auto_delete_branch = true
```

See the [Design Document](docs/plans/2025-02-10-constellation-design.md) for full configuration reference.

## Roadmap

| Phase | Focus | Status |
|-------|-------|--------|
| **1 — MVP** | Graph visualization, PR cascade, batch promotion, GitHub read-write | In progress |
| **2 — Automation** | Automation rules, webhooks, CLI companion, web app, notifications | Planned |
| **3 — Platform** | Multi-provider (GitLab, Bitbucket), team features, SaaS option | Planned |

## License

Private — Compass Brand LLC

---

**Last reviewed:** 2025-02-10
