# Story 1.1: Initialize CLI Workspace Foundation

Status: review

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a polyrepo developer,
I want the Constellation workspace initialized with the approved Cargo CLI-first scaffold,
so that I can run onboarding commands reliably from a supported baseline.

## Acceptance Criteria

1. **Given** a clean project root  
   **When** the workspace is initialized with the approved Cargo CLI-first scaffold  
   **Then** the baseline crates and workspace structure are created exactly as architecture requires  
   **And** the project passes initial `cargo check` with no domain logic placed in the CLI transport layer.

2. **Given** a built CLI binary  
   **When** I run `constellation version --format json`  
   **Then** output uses the versioned machine-readable envelope contract  
   **And** non-success outcomes map to explicit exit codes.

3. **Given** the MVP command architecture baseline  
   **When** command wiring is introduced in the CLI crate  
   **Then** the canonical command surface names are reserved for all 12 MVP commands (stub handlers allowed for non-implemented commands in this story)  
   **And** command help and onboarding breadcrumbs do not contradict the PRD command contract.

## Tasks / Subtasks

- [x] Create Cargo workspace scaffold exactly per architecture initialization commands (AC: 1)
  - [x] Ensure root `Cargo.toml` workspace includes members for `constellation-core`, `constellation-github`, `constellation-cli`, and `constellation-tauri`.
  - [x] Create crate skeletons under `crates/` and verify baseline build wiring.
- [x] Enforce crate boundaries and minimal bootstrapping (AC: 1)
  - [x] Keep business/domain logic out of `constellation-cli`; only command parsing, rendering, and exit-code mapping belong there.
  - [x] Define shared output contract types in `constellation-core/src/contracts/output_envelope.rs`.
- [x] Implement `version` command and output contract path (AC: 2)
  - [x] Add `version` command handler and `--format json` route in CLI output layer.
  - [x] Emit envelope keys exactly: `version`, `command`, `timestamp`, `data`, `warnings`.
- [x] Establish command-surface scaffolding for MVP CLI contract (AC: 3)
  - [x] Register canonical command names in app wiring: `init`, `status`, `graph`, `cascade plan`, `cascade apply`, `cascade resume`, `history`, `diff`, `doctor`, `config`, `completion`, `version`.
  - [x] Ensure unimplemented command paths return explicit non-zero exit codes with actionable what/affected/next-step messaging.
- [x] Add baseline validation and tests (AC: 1, 2, 3)
  - [x] Add `cargo check` and `cargo test` coverage in CI for workspace scaffold.
  - [x] Add contract tests for `constellation version --format json` envelope shape and exit-code behavior.

## Dev Notes

### Developer Context Summary

- Story 1.1 is the first implementation story and must establish the CLI-first Rust workspace baseline before feature expansion.
- The objective is a deterministic scaffold with enforced crate boundaries plus stable command/output contracts.
- Prevent common failures early: domain logic leaking into CLI transport, ad-hoc JSON responses, inconsistent exit-code behavior, and command naming drift.

### Technical Requirements

- Use the approved Cargo initialization flow and workspace scaffold from architecture decisions.
- Ensure initial full-workspace `cargo check` passes immediately after scaffold creation.
- Implement `constellation version --format json` with the canonical output envelope shape: `version`, `command`, `timestamp`, `data`, `warnings`.
- Preserve automation contract behavior: snake_case JSON fields, RFC 3339 UTC timestamps, and explicit non-zero exit codes for non-success paths.
- Reserve canonical MVP command names in CLI wiring for all 12 commands, even if only `version` is fully implemented in this story.
- Error wording must follow: what happened, what is affected, what to do next.

### Architecture Compliance Requirements

- Keep domain rules in `constellation-core`, integration adapters in `constellation-github`, parsing/rendering/exit-code mapping in `constellation-cli`, and desktop shell concerns in `constellation-tauri`.
- Treat `constellation-core/src/contracts/output_envelope.rs` as the single owner of machine-readable output contracts.
- Do not add business rules in adapter or transport crates.
- Maintain deterministic command behavior and avoid command-specific top-level JSON wrapper variants.

### Library and Framework Requirements

- Rust stable baseline: `1.93.1`.
- CLI/runtime stack: `clap 4.5.60`, `tokio 1.49.0`, `petgraph 0.8.3`, `rusqlite 0.38.0`, `octocrab 0.49.5`.
- Secondary desktop path (out of scope for implementation logic here, but keep compatibility): `tauri 2.10.2`, `@tauri-apps/cli 2.10.0`.
- Keep dependency versions aligned with architecture unless a dedicated migration story updates them.

### File Structure Requirements

- Workspace scaffold must include:
  - `crates/constellation-core`
  - `crates/constellation-github`
  - `crates/constellation-cli`
  - `crates/constellation-tauri`
- Story 1.1 implementation focus files:
  - `crates/constellation-cli/src/main.rs`
  - `crates/constellation-cli/src/app.rs`
  - `crates/constellation-cli/src/commands/version.rs`
  - `crates/constellation-cli/src/output/json.rs`
  - `crates/constellation-cli/src/exit_codes.rs`
  - `crates/constellation-core/src/contracts/output_envelope.rs`
  - `crates/constellation-core/src/contracts/exit_codes.rs`
  - `crates/constellation-cli/tests/contract/*`
- Naming rules: Rust modules/functions in `snake_case`, CLI commands in `kebab-case`, JSON fields in `snake_case`.

### Testing Requirements

- Required in story scope:
  - Full-workspace `cargo check` must pass.
  - Contract test for `constellation version --format json` validates envelope keys and naming constraints.
  - At least one explicit non-zero exit-code contract test for a non-success path.
- Recommended guardrails:
  - Snapshot test for human-readable version output.
  - JSON schema compatibility check for envelope stability.
- Do not mark story complete unless tests directly verify AC1 and AC2.

### Latest Technical Information (Verified 2026-02-25)

- Official registries confirm architecture-pinned versions are current:
  - Rust stable channel (manifest dated 2026-02-12) includes 1.93.1 toolchain artifacts.
  - crates.io latest: `clap 4.5.60`, `tokio 1.49.0`, `petgraph 0.8.3`, `rusqlite 0.38.0`, `octocrab 0.49.5`, `tauri 2.10.2`.
  - npm latest: `@tauri-apps/cli 2.10.0`, `react 19.2.4`, `@tanstack/react-query 5.90.21`, `cytoscape 3.33.1`, `react-cytoscapejs 2.0.0`.
- Implication for Story 1.1: keep pinned versions as-is unless a deliberate upgrade decision is introduced and validated.

### Project Structure Notes

- Alignment with unified project structure: enforce the architecture tree and crate boundary ownership from day one.
- Detected conflicts or variances: no `project-context.md` was found; use Epics + PRD + Architecture + UX artifacts as authoritative context for this story.

### References

- [Source: docs/bmad/planning-artifacts/epics.md (Epic 1, Story 1.1)]
- [Source: docs/bmad/planning-artifacts/architecture.md (Starter Template Evaluation, Core Architectural Decisions, Pattern Definitions, File Organization Patterns)]
- [Source: docs/bmad/planning-artifacts/prd.md (Must-Have Capabilities, Canonical MVP Command Architecture, Developer Experience Principles)]
- [Source: docs/bmad/planning-artifacts/ux-design-specification.md (Platform Strategy, Critical Success Moments, Journey 1, Accessibility Strategy)]
- [Source: https://static.rust-lang.org/dist/channel-rust-stable.toml]
- [Source: https://crates.io/api/v1/crates/clap]
- [Source: https://crates.io/api/v1/crates/tokio]
- [Source: https://crates.io/api/v1/crates/petgraph]
- [Source: https://crates.io/api/v1/crates/rusqlite]
- [Source: https://crates.io/api/v1/crates/octocrab]
- [Source: https://crates.io/api/v1/crates/tauri]
- [Source: https://registry.npmjs.org/%40tauri-apps%2Fcli]
- [Source: https://registry.npmjs.org/react]
- [Source: https://registry.npmjs.org/%40tanstack%2Freact-query]
- [Source: https://registry.npmjs.org/cytoscape]
- [Source: https://registry.npmjs.org/react-cytoscapejs]

## Dev Agent Record

### Agent Model Used

GPT-5 Codex (dev-story workflow execution)

### Implementation Plan

- Lock story and sprint tracking to active development state, then implement only Story 1.1 task scope.
- Add shared machine-readable output envelope and exit-code contracts in `constellation-core`.
- Rebuild `constellation-cli` into explicit app/command/output modules with all 12 MVP command names wired.
- Implement `version --format json` against the shared output envelope contract.
- Return explicit non-zero exit codes with actionable what/affected/next-step messaging for unimplemented command paths.
- Add CI workspace validation step (`cargo check`) and CLI contract tests for output schema and exit code behavior.
- Run `cargo fmt`, `cargo check --workspace`, `cargo test --workspace`, and `cargo clippy --all-targets --all-features -- -D warnings`.

### Debug Log References

- Workflow engine and story config loaded in full:
  - `_bmad/core/tasks/workflow.xml`
  - `_bmad/bmm/workflows/4-implementation/dev-story/workflow.yaml`
  - `_bmad/bmm/workflows/4-implementation/dev-story/instructions.xml`
  - `_bmad/bmm/workflows/4-implementation/dev-story/checklist.md`
- Story discovery loaded from `docs/bmad/implementation-artifacts/sprint-status.yaml` and `docs/bmad/implementation-artifacts/1-1-initialize-cli-workspace-foundation.md`.
- Validation commands executed successfully:
  - `cargo fmt --all`
  - `cargo check --workspace`
  - `cargo test --workspace`
  - `cargo clippy --all-targets --all-features -- -D warnings`

### Completion Notes List

- Implemented shared output contract ownership in `constellation-core/src/contracts/output_envelope.rs` and explicit shared exit codes in `constellation-core/src/contracts/exit_codes.rs`.
- Refactored CLI scaffolding into command-dispatch architecture (`app.rs`, `commands`, `output`, `exit_codes`) with canonical MVP command names reserved.
- Implemented `constellation version --format json` to emit the required envelope keys: `version`, `command`, `timestamp`, `data`, `warnings`.
- Added explicit non-zero exit handling for unimplemented command paths with actionable three-part messaging (what happened / what is affected / what to do next).
- Added CI `cargo check --workspace` coverage in `.github/workflows/rust-ci.yml`.
- Added and executed CLI contract tests validating envelope shape/timestamp and explicit non-zero exit code behavior.
- Story and sprint status advanced to `review` after all validations passed.

### File List

- .github/workflows/rust-ci.yml
- crates/constellation-cli/Cargo.toml
- crates/constellation-cli/src/app.rs
- crates/constellation-cli/src/commands/mod.rs
- crates/constellation-cli/src/commands/version.rs
- crates/constellation-cli/src/exit_codes.rs
- crates/constellation-cli/src/main.rs
- crates/constellation-cli/src/output/json.rs
- crates/constellation-cli/src/output/mod.rs
- crates/constellation-cli/tests/contract.rs
- crates/constellation-cli/tests/contract/version_output_contract.rs
- crates/constellation-core/src/contracts/exit_codes.rs
- crates/constellation-core/src/contracts/mod.rs
- crates/constellation-core/src/contracts/output_envelope.rs
- crates/constellation-core/src/lib.rs
- docs/bmad/implementation-artifacts/1-1-initialize-cli-workspace-foundation.md
- docs/bmad/implementation-artifacts/sprint-status.yaml

### Change Log

- 2026-02-25: Implemented Story 1.1 CLI workspace foundation contracts and command wiring; added CI `cargo check` coverage and contract tests for version JSON envelope + exit-code behavior; marked story ready for review.
