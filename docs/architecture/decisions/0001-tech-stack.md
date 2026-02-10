# [ADR-0001] Tech Stack Selection

> Status: Accepted
> Date: 2025-02-10
> Deciders: Trevor Leigh

## Context

Constellation is a polyrepo management tool that needs:

- A desktop GUI for interactive dependency graph visualization
- A high-performance backend for GitHub API communication, graph computation, and PR orchestration
- A frontend capable of rendering interactive network graphs with real-time updates
- A local data layer for caching repo state across sessions
- An architecture that supports future CLI and web app interfaces without rewriting core logic

The tool will be used daily by developers managing polyrepo workflows. It must start fast, feel responsive during graph interactions, and handle concurrent API operations without blocking the UI.

## Decision

| Layer | Choice |
|-------|--------|
| Desktop shell | Tauri v2 |
| Backend language | Rust |
| Frontend framework | React + TypeScript |
| Graph rendering | Cytoscape.js |
| GitHub API client | Octocrab |
| Configuration | TOML (`toml` crate) |
| Local storage | SQLite (`rusqlite`) |
| Styling | Tailwind CSS |
| UI components | Shadcn/ui + Radix UI |
| Icons | Lucide React |

## Consequences

### Positive
- Tauri v2 produces small binaries (~10MB vs ~150MB for Electron) with native OS integration
- Rust backend provides memory safety, strong concurrency (Tokio), and high performance for graph computation
- Same Rust core can later serve a CLI and web API without duplication
- Cytoscape.js is purpose-built for interactive network graph visualization with built-in layout algorithms for DAGs
- SQLite provides fast local state with zero deployment complexity
- TOML config format is familiar in the Rust ecosystem and readable for developers

### Negative
- Rust has a steeper learning curve than Node.js, which may slow early contributors
- Tauri v2 ecosystem is younger than Electron with fewer community plugins
- Two-language architecture (Rust + TypeScript) requires context-switching during development
- Cytoscape.js has a smaller community than D3, meaning fewer examples and plugins available

### Neutral
- Tauri uses the OS webview (WebView2 on Windows, WebKit on macOS/Linux), which means slight rendering differences across platforms
- Octocrab is the most actively maintained Rust GitHub client but may not cover every API endpoint on day one

## Alternatives Considered

### Electron (Node.js + Web Frontend)
Battle-tested for desktop dev tools (VS Code, GitHub Desktop, GitKraken). Massive ecosystem and easy to find contributors. Rejected because: large bundle size (~150MB), higher memory usage, and a Node.js backend would need to be rewritten for future CLI/web API. Tauri's smaller footprint and Rust reusability outweigh Electron's ecosystem advantages.

### Web App Only (Next.js)
No install required, runs in the browser. Easier to iterate on UI. Rejected for MVP because: lacks native OS integration (file system access, system tray, notifications) that a daily-use dev tool benefits from. Web app planned for Phase 2 using the same Rust backend as an API server.

### VS Code Extension
Lives where developers already work. Rich API for git/terminal integration. Rejected because: VS Code's extension UI model is too constrained for a full dashboard experience with interactive graphs, side panels, and activity feeds.

### D3.js (instead of Cytoscape.js)
More popular, more flexible, lower-level. Rejected because: D3 requires building graph layout and interaction from scratch. Cytoscape.js provides built-in DAG layouts, node/edge interaction, zoom/pan, and styling — all needed for the dependency graph. D3 is better for custom visualizations; Cytoscape is better for interactive network graphs.

## References
- [Constellation Design Document](../../plans/2025-02-10-constellation-design.md)
- [Tauri v2 Documentation](https://v2.tauri.app/)
- [Cytoscape.js Documentation](https://js.cytoscape.org/)
- [Octocrab GitHub Client](https://github.com/XAMPPRocky/octocrab)
