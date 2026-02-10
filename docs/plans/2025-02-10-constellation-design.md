# Constellation — Polyrepo Management Tool

> "Turborepo for polyrepos."

**Date:** 2025-02-10
**Status:** Design Validated

---

## Product Identity

Constellation is a polyrepo management tool that gives developers the coordination power of monorepo tooling while preserving the independence and flexibility of separate repositories. It provides a live dependency graph, cross-repo visibility, and automated PR workflows for propagating changes through dependency chains.

**Target audience:** Solo developers and small teams first, scaling to full organizations.

**Platforms:** Tauri desktop app (MVP), web app (Phase 2).

---

## Architecture

```
+-------------------------------------+
|         Tauri Shell (Desktop)        |
|  +-------------------------------+   |
|  |     Web Frontend (React)      |   |
|  |  - Dependency Graph (Cytoscape)   |
|  |  - Activity Feed              |   |
|  |  - Repo Detail Panels         |   |
|  |  - PR Workflow Controls       |   |
|  +--------------+----------------+   |
|                 | IPC                 |
|  +--------------v----------------+   |
|  |     Rust Backend Core         |   |
|  |  - GitHub API Client          |   |
|  |  - Dependency Graph Engine    |   |
|  |  - Repo Watcher / Poller     |   |
|  |  - Config Manager             |   |
|  |  - PR Cascade / Batch Engine  |   |
|  +-------------------------------+   |
+--------------------------------------+
```

The **Rust backend** owns all logic: GitHub API communication, dependency graph computation, PR creation/merging, and file system operations. The **React frontend** is purely presentational and communicates via Tauri's IPC bridge.

This split means the same Rust core can later power a web API (for the future web app) or a CLI — same engine, multiple interfaces.

### Tech Stack

| Layer           | Choice                                    |
| --------------- | ----------------------------------------- |
| Desktop shell   | Tauri v2                                  |
| Frontend        | React + TypeScript                        |
| Graph rendering | Cytoscape.js                              |
| Backend         | Rust                                      |
| GitHub API      | Octocrab (Rust GitHub client)             |
| Config          | TOML via `toml` crate                     |
| Local storage   | SQLite (via `rusqlite`) for caching state |

---

## Dashboard: Home Screen

Two main areas when you open Constellation:

### Primary: Interactive Dependency Graph

The graph renders your polyrepo as a directed acyclic graph (DAG). Each node is a repo, each edge is a dependency relationship (submodule pointer, package dependency, or manually declared).

**Node visual states:**

- **Green** — Up to date, CI passing, no pending changes
- **Yellow** — Upstream updates available but not yet promoted
- **Red** — CI failing or merge conflicts detected
- **Blue pulse** — Active PRs in flight

Clicking a node opens a detail panel. Clicking an edge shows the dependency detail — which commit the downstream repo points to vs. what's available upstream.

The graph supports zoom, pan, and layout modes:

- **Hierarchical top-down** for deep dependency chains
- **Force-directed** for flatter structures

### Secondary: Activity Feed (Collapsible Sidebar)

A chronological, filterable stream of events across all repos:

- Pushes to main/develop
- PRs opened, reviewed, merged, or closed
- CI pass/fail transitions
- Dependency drift detected (upstream moved, downstream stale)
- Cascade/batch operations initiated or completed

Each feed item links directly to the relevant node in the graph and to GitHub. Filters let you scope by repo, event type, or time range.

---

## Repo Detail Panel

Slide-out panel when clicking a repo node:

- **Status bar** — Branch, last commit, CI health, open PR count
- **Dependencies** — What this repo depends on (with version/commit drift indicators) and what depends on it
- **Open PRs** — List with status, reviewers, CI checks. One-click to open in GitHub or trigger a merge from within Constellation
- **Recent commits** — Filterable log for main/develop branches
- **Actions** — "Start Cascade from here," "Include in next batch," "Open in VS Code," "Open on GitHub"

The panel is contextual — if you arrived by clicking a dependency edge, it highlights the relevant dependency relationship and shows the diff between the current pointer and the latest available.

---

## PR Cascade & Batch Promotion

### Mode 1: Cascade (Immediate)

Triggered from any repo node. Constellation:

1. Detects which downstream repos depend on the updated repo
2. Shows a preview of the full cascade path (e.g., `compass-engine` -> `compass-forge` -> `compass-brand`)
3. For each hop, creates a branch, bumps the submodule pointer (or version reference), and opens a PR
4. Each PR is labeled and linked — the PR description shows the full cascade context
5. You review and merge each PR in order. Constellation tracks the chain and surfaces the next PR once the previous completes

If CI fails at any point, the cascade pauses and highlights the failure in the graph.

### Mode 2: Batch Promotion

Constellation tracks "drift" — repos where upstream dependencies have moved ahead. The drift view shows:

- Which repos have pending upstream updates
- How far behind each one is (commit count, time since divergence)
- Whether the pending changes are compatible (CI status of upstream)

Select some or all drifted repos and hit "Promote." Constellation resolves the correct merge order based on the dependency graph, then creates and sequences all PRs in one coordinated batch.

### Confirmation Step (Both Modes)

A dry-run preview before any GitHub write operation. You see exactly which branches, PRs, and commits will be created. Nothing executes until you confirm.

---

## Repo Discovery & Configuration

### Hybrid Discovery

1. **Auto-discover** from `.gitmodules` (recursive) and GitHub org repos via API
2. **Config overlay** via `constellation.toml` for overrides, exclusions, and manual dependency declarations

Auto-discovered repos work with zero config. The config file only needs entries for overrides.

### Configuration: `constellation.toml`

```toml
[workspace]
name = "compass-brand"
github_org = "Compass-Brand"
default_branch = "main"

[discovery]
scan_gitmodules = true
scan_org_repos = true
exclude = ["archived-*", "*.github.io"]

[repos.compass-engine]
path = "compass-forge/compass-engine"
tags = ["core", "platform"]

[repos.compass-forge]
depends_on = ["compass-engine", "forge-rag", "forge-providers"]
tags = ["platform"]

[cascade]
branch_prefix = "constellation/"
pr_label = "constellation-cascade"
auto_delete_branch = true

[notifications]
on_drift = true
drift_threshold_hours = 24
```

---

## MVP Scope (Phase 1)

1. Dependency graph visualization — Interactive DAG with status-colored nodes, zoom/pan, hierarchical layout
2. Auto-discovery — Scan `.gitmodules` recursively and GitHub org repos via API
3. Configuration overlay — `constellation.toml` for overrides, exclusions, and manual dependency declarations
4. Activity feed — Real-time polling of GitHub events across all repos, filterable
5. Repo detail panel — Status, dependencies, open PRs, recent commits, quick actions
6. PR cascade — Single-repo trigger, preview, branch creation, submodule bump, PR creation with linked chain
7. Batch promotion — Drift detection, multi-repo selection, ordered PR creation
8. Dry-run confirmation — Preview all write operations before execution
9. GitHub OAuth — Authenticate via GitHub App or personal access token

---

## Phase 2: Automation & Reach

| Feature                  | Description                                                                                                                                                                              |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Automation rules**     | Define triggers: "when CI passes on all cascade PRs, auto-merge the chain." Configurable per-repo or workspace-wide in `constellation.toml`                                             |
| **Webhook listener**     | Replace polling with real-time GitHub webhooks for instant event detection. Requires a lightweight local server or Tauri background process                                              |
| **CLI companion**        | `constellation status`, `constellation cascade <repo>`, `constellation promote --all`. Same Rust core, terminal interface. Useful for CI/CD integration and scripting                    |
| **Web app frontend**     | Expose the Rust backend as an HTTP API. Build a Next.js frontend consuming the same endpoints. Self-hostable for teams                                                                  |
| **Desktop notifications** | Native OS notifications for drift detection, CI failures, cascade completion. Slack/Discord webhook integration for team channels                                                       |

---

## Phase 3: Platform & Ecosystem

| Feature                          | Description                                                                                                                                                     |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Multi-provider support**       | GitLab, Bitbucket, Azure DevOps. Abstract the GitHub client behind a provider trait so the graph engine stays provider-agnostic                                 |
| **Team features**                | Role-based access, review assignment rules, team-scoped dashboards, audit logs for who promoted what and when                                                   |
| **Non-submodule dependencies**   | Track package registry versions (npm, PyPI, crates.io), Docker image tags, and API contract versions as edges in the dependency graph                           |
| **Marketplace integrations**     | Plugins for CI providers (GitHub Actions, GitLab CI, CircleCI) to trigger and monitor pipelines directly from Constellation                                     |
| **Hosted SaaS option**           | Cloud-hosted version for teams that don't want to self-host. GitHub App integration for zero-config org onboarding                                              |

---

## Key Design Decisions

| Decision                    | Choice                          | Rationale                                                                 |
| --------------------------- | ------------------------------- | ------------------------------------------------------------------------- |
| Desktop-first               | Tauri v2                        | Lightweight, native performance, Rust backend reusable for web/CLI later  |
| Graph library               | Cytoscape.js                    | Purpose-built for interactive network graphs, better DAG support than D3  |
| Discovery model             | Hybrid (auto + config)          | Zero-config start, full control when needed                               |
| PR workflow                 | Cascade + Batch (user chooses)  | Real workflows need both immediate and batched promotion                  |
| GitHub integration level    | Full read-write with confirm    | Dashboard-only is insufficient; automation rules deferred to build trust  |
| Local storage               | SQLite                          | Cache repo state for fast startup, offline graph rendering                |
