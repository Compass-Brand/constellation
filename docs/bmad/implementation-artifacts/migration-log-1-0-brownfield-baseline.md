# Migration Log - Story 1.0 Brownfield Refactor and Compatibility Baseline

Date: 2026-02-24
Story Key: 1-0-brownfield-refactor-and-compatibility-baseline

## Scope

This baseline refactor extracts transport-agnostic Rust modules from the legacy Tauri-first implementation at `.worktrees/feat-mvp/src-tauri/src` into the new workspace-first crate layout.

Target layout established:
- `crates/constellation-core`
- `crates/constellation-github`
- `crates/constellation-cli`
- `crates/constellation-tauri`

## Module Inventory and Decisions

### Extracted to `constellation-core` (keep)

- `types.rs` -> `crates/constellation-core/src/types.rs`
- `config.rs` -> `crates/constellation-core/src/config.rs`
- `discovery/gitmodules.rs` -> `crates/constellation-core/src/discovery/gitmodules.rs`
- `discovery/org.rs` -> `crates/constellation-core/src/discovery/org.rs`
- `graph/builder.rs` -> `crates/constellation-core/src/graph/builder.rs`
- `graph/drift.rs` -> `crates/constellation-core/src/graph/drift.rs`
- `graph/status.rs` -> `crates/constellation-core/src/graph/status.rs`
- `db/schema.rs` -> `crates/constellation-core/src/db/schema.rs`
- `db/queries.rs` -> `crates/constellation-core/src/db/queries.rs`
- `cascade/preview.rs` -> `crates/constellation-core/src/cascade/preview.rs`
- `cascade/executor.rs` -> `crates/constellation-core/src/cascade/executor.rs`
- `cascade/batch.rs` -> `crates/constellation-core/src/cascade/batch.rs`

Rationale: these modules implement domain models, graph/discovery/cascade logic, and local state concerns that are reusable without IPC or UI coupling.

### Extracted to `constellation-github` (keep)

- `github/client.rs` -> `crates/constellation-github/src/github/client.rs`
- `github/repos.rs` -> `crates/constellation-github/src/github/repos.rs`
- `github/pulls.rs` -> `crates/constellation-github/src/github/pulls.rs`
- `github/events.rs` -> `crates/constellation-github/src/github/events.rs`

Rationale: provider integration remains outside core and now depends on `constellation-core` types/contracts.

### IPC/UI-coupled legacy paths (defer/remove from core)

- `main.rs` (Tauri binary entrypoint) - keep in shell crate, not in core.
- `lib.rs` (Tauri app builder and invoke handler) - keep in shell crate, not in core.
- `commands/*.rs` (Tauri command handlers with `#[tauri::command]`) - keep transport layer only; remove from core.
- `poller.rs` (Tauri `Emitter` integration) - keep transport layer only; remove from core.

Decision summary:
- Keep IPC pathways as transport-layer concerns only.
- Remove IPC dependencies from reusable core logic.
- Defer full Tauri shell reintegration to later stories after CLI-first baseline hardening.

## Compatibility Verification Commands

### Before (legacy Tauri-first baseline)

Run from `C:\Users\Trevor Leigh\Desktop\compass-brand\constellation`:

```bash
cargo test --manifest-path .worktrees/feat-mvp/src-tauri/Cargo.toml
```

Observed result:
- 85 tests passed, 0 failed.
- Existing behavior-critical module tests green prior to extraction.
- Verified on 2026-02-25 using repo-root invocation with `--manifest-path`.

### Behavior-Critical Equivalence Mapping

The legacy behavior-critical coverage was preserved with equivalent tests at new crate boundaries:

- Legacy graph ordering behavior -> `crates/constellation-core/src/graph/builder.rs` tests (`should_topological_sort_*`) plus `crates/constellation-core/tests/compatibility_suite.rs`.
- Legacy cascade preview/execution behavior -> `crates/constellation-core/src/cascade/preview.rs` and `crates/constellation-core/src/cascade/executor.rs` tests.
- Legacy drift and status derivation behavior -> `crates/constellation-core/src/graph/drift.rs` and `crates/constellation-core/src/graph/status.rs` tests.
- Legacy provider integration behavior -> `crates/constellation-github/src/github/{client,repos,pulls,events}.rs` tests.

These replacements maintain the same behavioral intent while enforcing the new crate boundaries.

### After (new workspace boundaries)

Run from `C:\Users\Trevor Leigh\Desktop\compass-brand\constellation`:

```bash
cargo fmt --check
cargo clippy --all-targets --all-features -- -D warnings
cargo test --workspace
```

Observed result:
- `cargo fmt --check`: pass
- `cargo clippy ... -D warnings`: pass
- `cargo test --workspace`: pass (core, github, compatibility boundary tests all green)

## Baseline Constraints and Follow-ups

### Constraints preserved

- Core remains transport-agnostic (no Tauri imports in `constellation-core`).
- Provider integration remains isolated in `constellation-github`.
- Workspace has all four architecture-defined crates with compileable scaffolds.
- SQLite logic remains in Rust core boundary with WAL initialization in schema bootstrap.

### Required follow-ups for Story 1.1+

- Implement full CLI command surface and machine-readable output envelope in `constellation-cli`.
- Re-home remaining transport-only command handlers into dedicated CLI/Tauri adapters with shared core services.
- Replace ad hoc schema bootstrap with numbered migration files under `crates/constellation-core/migrations/`.
- Add explicit state-transition coverage reporting mechanism targeting >=95% documented transition coverage.

## Contract/Lifecycle Consistency Confirmation

The canonical lifecycle state terminology remains unchanged:
- `pending`
- `running`
- `waiting`
- `completed`
- `failed`

No changes were introduced to machine-readable envelope semantics in this baseline extraction story.
