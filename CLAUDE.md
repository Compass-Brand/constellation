# CLAUDE.md

This file provides guidance to Claude Code when working in this repository.

## Project: Constellation

**Description:** Polyrepo management tool — live dependency graphs, PR cascade, and batch promotion across multi-repository workspaces.

**Project Type:** Desktop application (Tauri v2)

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Desktop shell | Tauri v2 |
| Frontend | React + TypeScript |
| Graph rendering | Cytoscape.js |
| Backend | Rust |
| GitHub API | Octocrab (Rust) |
| Config parsing | `toml` crate |
| Local storage | SQLite via `rusqlite` |
| Styling | Tailwind CSS |
| Components | Shadcn/ui, Radix UI |
| Icons | Lucide React |

---

## Architecture

```
constellation/
├── src-tauri/           # Rust backend
│   ├── src/
│   │   ├── commands/    # Tauri IPC handlers
│   │   ├── github/      # GitHub API client
│   │   ├── graph/       # Dependency graph engine
│   │   ├── cascade/     # PR cascade + batch promotion
│   │   ├── config/      # constellation.toml parsing
│   │   └── db/          # SQLite cache
│   └── Cargo.toml
├── src/                 # React frontend
│   ├── components/
│   │   ├── graph/       # Cytoscape dependency graph
│   │   ├── feed/        # Activity feed
│   │   ├── detail/      # Repo detail panel
│   │   └── ui/          # Shared primitives
│   ├── hooks/           # Tauri IPC hooks
│   └── App.tsx
└── constellation.toml   # Workspace config
```

### Key Boundaries

- **Rust backend owns all logic.** GitHub API calls, graph computation, PR creation, file system operations — all happen in Rust.
- **React frontend is presentational.** It calls Tauri IPC commands and renders the results. No business logic in the frontend.
- **Same core, multiple interfaces.** The Rust backend will later power a CLI and web API. Keep it interface-agnostic.

---

## Standards & Guidelines

This project follows Compass Brand standards:

- **Rules:** See `.claude/rules/` for coding style, security, testing, git workflow, and performance rules
- **Brand Guidelines:** See `docs/brand/brand-guidelines.md` for visual design reference
- **Design Document:** See `docs/plans/2025-02-10-constellation-design.md` for full architecture and roadmap

---

## Development Methodology: TDD

All functional code MUST follow Test-Driven Development.

```
RED -> GREEN -> REFACTOR
```

### Rust Tests

```bash
cargo test                    # Run all backend tests
cargo test --lib              # Unit tests only
cargo test --test integration # Integration tests
```

### Frontend Tests

```bash
pnpm test                    # Run all frontend tests
pnpm test:watch              # Watch mode
```

---

## Git Discipline (MANDATORY)

**Commit early, commit often.**

- Commit after completing any file creation or modification
- Maximum 15-20 minutes between commits
- Use conventional commit format: `type(scope): description`

Types: `feat`, `fix`, `refactor`, `docs`, `chore`, `test`

Scopes: `graph`, `cascade`, `github`, `config`, `ui`, `feed`, `detail`, `db`

---

## Rust-Specific Guidelines

- Use `thiserror` for error types, `anyhow` for application errors
- Prefer strong typing over stringly-typed APIs
- Use `serde` for all serialization/deserialization
- Async runtime: Tokio (bundled with Tauri)
- Keep Tauri commands thin — delegate to domain modules
- Write integration tests for GitHub API interactions using mocked responses

## Frontend-Specific Guidelines

- Use TypeScript strict mode
- Prefer function components with hooks
- Co-locate component tests with components
- Use TanStack Query for async state management
- Follow Compass Brand design system (see `docs/brand/brand-guidelines.md`)
