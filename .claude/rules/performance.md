# Performance Rules

## GitHub API Efficiency

- Cache API responses in SQLite to minimize redundant calls
- Respect rate limits; implement exponential backoff
- Use conditional requests (ETags, If-Modified-Since) where supported
- Batch GraphQL queries when fetching data for multiple repos
- Poll at reasonable intervals (30-60 seconds), not continuously

## Rust Backend

- Keep Tauri IPC commands fast — offload long operations to background tasks
- Use async/await for all I/O operations (Tokio runtime)
- Avoid blocking the main thread; use `tauri::async_runtime::spawn` for background work
- Profile before optimizing; use `cargo bench` for hot paths

## Frontend Performance

- Lazy-load graph rendering; don't block initial paint
- Virtualize long lists (activity feed, PR lists) with windowing
- Debounce graph layout recalculations on rapid state changes
- Minimize re-renders: memoize expensive components, use stable keys

## Graph Engine

- Incremental graph updates — don't rebuild the full DAG on every change
- Cache computed properties (topological order, drift calculations)
- Background thread for graph computation; push results to frontend via events

## SQLite

- Use WAL mode for concurrent reads during writes
- Index frequently queried columns (repo name, event timestamp, PR status)
- Batch writes in transactions
- Periodic vacuum to reclaim space
