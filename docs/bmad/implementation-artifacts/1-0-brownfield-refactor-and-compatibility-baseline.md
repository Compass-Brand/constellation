# Story 1.0: Brownfield Refactor and Compatibility Baseline

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a maintainer of the existing codebase,
I want a bounded brownfield extraction completed before feature work,
so that implementation starts from a stable baseline with explicit compatibility constraints.

## Acceptance Criteria

1. Given the current Tauri-first repository state, when the brownfield baseline task is executed, then reusable domain modules are extracted into `constellation-core` without transport/UI coupling.
2. Given the baseline extraction work, legacy IPC-only code paths are cataloged with keep/remove decisions in a migration log.
3. Given the baseline extraction branch, when CI runs the compatibility suite, then existing behavior-critical tests pass or are replaced with equivalent tests aligned to the new crate boundaries.
4. Given CI compatibility execution, the migration log includes explicit before/after verification commands for the team.

## Tasks / Subtasks

- [x] Create brownfield extraction inventory and scope boundaries (AC: 1, 2)
  - [x] Capture current Tauri-first module map and identify domain logic currently coupled to transport/UI.
  - [x] Classify IPC-only code paths into `keep`, `remove`, or `defer` decisions with rationale.
  - [x] Commit migration log scaffold under `docs/` with explicit decision sections.
- [x] Establish CLI-first workspace boundaries without adding feature behavior (AC: 1)
  - [x] Ensure workspace structure aligns to four-crate baseline (`constellation-core`, `constellation-github`, `constellation-cli`, `constellation-tauri`) and keep changes focused on baseline extraction only.
  - [x] Move/re-home reusable domain types/services into `constellation-core` and remove direct UI/IPC dependencies from extracted code.
  - [x] Keep provider integration concerns outside `constellation-core`; no GitHub/network/IPC side effects in core domain modules.
- [x] Preserve and prove compatibility through tests and commands (AC: 3, 4)
  - [x] Port or replace behavior-critical tests so equivalent coverage exists at new crate boundaries.
  - [x] Add/update CI commands for `cargo fmt --check`, `cargo clippy --all-targets --all-features -- -D warnings`, and `cargo test --workspace`.
  - [x] Add before/after verification commands in migration log and validate they execute from their documented working directories (repo root for workspace commands; repo root with `--manifest-path` for legacy baseline command).
- [x] Produce handoff artifacts for Story 1.1 initialization (AC: 1, 4)
  - [x] Record baseline constraints and unresolved migration follow-ups required before feature implementation.
  - [x] Confirm output contract and lifecycle terminology are unchanged during refactor (`pending`, `running`, `waiting`, `completed`, `failed`).

## Dev Notes

### Developer Context

- This is a baseline extraction story, not a feature-delivery story. Treat this as risk reduction for all subsequent implementation work in Epic 1-4.
- Primary objective: isolate reusable business/domain logic into `constellation-core` and leave transport-specific behavior in CLI/Tauri layers.
- Keep all behavior changes minimal and explicit. If behavior must change to preserve boundaries, document it in migration log with verification command and expected result.
- Story 1.1 depends on this baseline being trustworthy. Do not block Story 1.1 with speculative architecture work; only establish required boundaries and compatibility evidence.
- Brownfield refactor risk is known in PRD (estimated 1-2 weeks). Prefer incremental, test-backed moves over large rewrites.

### In Scope

- Module extraction/re-homing to enforce crate responsibilities.
- Migration log capturing keep/remove/defer decisions for legacy IPC-only paths.
- Compatibility test migration/replacement needed to keep behavior confidence.
- CI command alignment for baseline guardrails.

### Out of Scope

- New cascade features or new command surface behavior.
- Tauri UI redesign or dashboard feature work.
- Multi-provider integrations beyond current GitHub-first architecture.

### Technical Requirements

- Preserve CLI-first architecture and keep core domain logic transport-agnostic.
- Preserve machine-readable output envelope behavior and explicit exit code semantics; this story must not break automation contracts.
- Preserve configuration precedence model (`flags > env > workspace config > user config`) where touched.
- Ensure state and lifecycle naming remains canonical and unchanged (`pending`, `running`, `waiting`, `completed`, `failed`).
- Any database changes required by extraction must use numbered, idempotent migrations with rollback-on-failure behavior.
- Do not store secrets in code, logs, config files, or SQLite artifacts; continue keychain-backed secret handling approach.
- Keep recovery and idempotency design direction intact: refactor must not remove feasibility of checkpoint/resume semantics.

### Architecture Compliance

- Enforce crate ownership exactly:
  - `constellation-core`: domain entities, planning/policies, contracts, config and state semantics.
  - `constellation-github`: provider/infrastructure adapters only.
  - `constellation-cli`: command parsing, rendering, output mapping.
  - `constellation-tauri`: desktop shell and IPC bridge only.
- No domain business rules in CLI or Tauri layers.
- No direct GitHub or OS-keychain access from `constellation-core`; access must remain through ports/interfaces.
- Preserve stable contract ownership in core (output envelope, error codes, events), then map in transport layers.
- Keep logging patterns compatible with architecture rules (structured canonical events with request/workspace context).

### Library and Framework Requirements

- Use/retain architecture-specified stack for baseline:
  - Rust toolchain stable line (`1.93.1` at validation time) with Cargo workspace scaffold.
  - `rusqlite = 0.38.0` for local durable state/cache.
  - `octocrab = 0.49.5` for GitHub integration.
  - `clap = 4.5.60`, `tokio = 1.49.0`, `petgraph = 0.8.3` for CLI/runtime/graph baseline.
  - `tauri = 2.10.2` for secondary desktop shell compatibility.
- UI stack references in architecture remain informational for this story; do not start UI feature work here (`react 19.2.4`, `@tanstack/react-query 5.90.21`, `cytoscape 3.33.1`, `react-cytoscapejs 2.0.0`).
- Do not introduce alternate frameworks for persistence, async runtime, CLI parsing, or graph modeling in this story.
- If any version change is unavoidable, record exact reason and impact in migration log and verify compatibility suite before merge.

### Project Structure Notes

- Follow the architecture-defined unified crate layout; all refactor moves must preserve crate responsibility boundaries.
- Record any unavoidable path variances in the migration log with rationale and rollback plan.

### File Structure Requirements

- Establish or preserve workspace root layout:
  - `Cargo.toml` (workspace members)
  - `crates/constellation-core/`
  - `crates/constellation-github/`
  - `crates/constellation-cli/`
  - `crates/constellation-tauri/`
- Place extracted domain/state/contract code under `crates/constellation-core/src/` (domain, services, planning, state, contracts, policies, config, errors).
- Place provider adapters and GitHub client code under `crates/constellation-github/src/`.
- Place command entrypoints/output rendering/exit mapping under `crates/constellation-cli/src/`.
- Place Tauri shell and IPC wiring under `crates/constellation-tauri/` only.
- Place SQL migrations under `crates/constellation-core/migrations/` using numbered filenames.
- Keep tests close to ownership boundary:
  - core unit/property/contract tests under `crates/constellation-core/tests/`
  - adapter integration tests under `crates/constellation-github/tests/`
  - CLI contract/snapshot tests under `crates/constellation-cli/tests/`
- Put migration/brownfield decision documentation under `docs/` (planning or implementation artifacts), not inside runtime source directories.

### Testing Requirements

- Build a compatibility suite that proves pre-refactor behavior remains valid at new boundaries.
- Every extracted behavior-critical test must either:
  - pass unchanged after relocation, or
  - be replaced by an equivalent test with same behavioral intent documented in migration log.
- Ensure state-transition test coverage remains aligned with NFR-009 (minimum 95% documented transition coverage target).
- Validate root workspace guardrails in CI:
  - `cargo fmt --check`
  - `cargo clippy --all-targets --all-features -- -D warnings`
  - `cargo test --workspace`
- Include regression checks for:
  - output envelope stability (machine-readable contract)
  - canonical lifecycle state labels
  - config precedence behavior when affected by refactor
- Add before/after verification command list in migration log and ensure commands are runnable by any teammate from repo root.

### References

- [Source: docs/bmad/planning-artifacts/epics.md#Story 1.0: Brownfield Refactor and Compatibility Baseline]
- [Source: docs/bmad/planning-artifacts/epics.md#Additional Requirements]
- [Source: docs/bmad/planning-artifacts/prd.md#Brownfield Refactor (Named Task in Timeline)]
- [Source: docs/bmad/planning-artifacts/prd.md#NFR-009 Maintainability and Change Safety]
- [Source: docs/bmad/planning-artifacts/architecture.md#Selected Starter: Official Cargo Workspace Scaffold (CLI-First)]
- [Source: docs/bmad/planning-artifacts/architecture.md#Core Architectural Decisions]
- [Source: docs/bmad/planning-artifacts/architecture.md#Project Structure]
- [Source: docs/bmad/planning-artifacts/architecture.md#Implementation Patterns & Consistency Rules]
- [Source: docs/bmad/planning-artifacts/ux-design-specification.md#Core User Experience]
- [Source: docs/bmad/planning-artifacts/ux-design-specification.md#Responsive Design & Accessibility]

### Latest Tech Information

- Version verification date: 2026-02-24.
- Latest upstream versions checked for architecture stack:
  - Rust stable channel artifact line indicates toolchain `1.93.1`.
  - `rusqlite 0.38.0`
  - `octocrab 0.49.5`
  - `tauri 2.10.2`
  - `clap 4.5.60`
  - `tokio 1.49.0`
  - `petgraph 0.8.3`
- UI ecosystem versions checked (informational for this story):
  - `react 19.2.4`
  - `@tanstack/react-query 5.90.21`
  - `cytoscape 3.33.1`
  - `react-cytoscapejs 2.0.0`
- Story guidance: use architecture-pinned versions above and do not perform opportunistic dependency upgrades in this baseline refactor.
- External sources used:
  - https://static.rust-lang.org/dist/channel-rust-stable.toml
  - https://crates.io/api/v1/crates/rusqlite
  - https://crates.io/api/v1/crates/octocrab
  - https://crates.io/api/v1/crates/tauri
  - https://crates.io/api/v1/crates/clap
  - https://crates.io/api/v1/crates/tokio
  - https://crates.io/api/v1/crates/petgraph
  - https://registry.npmjs.org/react
  - https://registry.npmjs.org/%40tanstack%2Freact-query
  - https://registry.npmjs.org/cytoscape
  - https://registry.npmjs.org/react-cytoscapejs

### Project Context Reference

- `project-context.md` was not found in this repository (`**/project-context.md` search returned no matches).
- Use architecture + PRD + epics + UX artifacts in this story as authoritative context.

## Dev Agent Record

### Agent Model Used

GPT-5 Codex

### Debug Log References

- Story generation workflow: `_bmad/bmm/workflows/4-implementation/create-story/workflow.yaml`
- Source analysis inputs: `epics.md`, `prd.md`, `architecture.md`, `ux-design-specification.md`, `sprint-status.yaml`
- Version verification inputs: crates.io API, npm registry API, rust stable channel manifest
- Baseline (legacy) verification command from repo root: `cargo test --manifest-path .worktrees/feat-mvp/src-tauri/Cargo.toml` (85 passed)
- Workspace verification commands:
  - `cargo fmt --check`
  - `cargo clippy --all-targets --all-features -- -D warnings`
  - `cargo test --workspace`

### Completion Notes List

- Ultimate context engine analysis completed - comprehensive developer guide created.
- No previous story intelligence available (story number is `0`).
- `project-context.md` not present; planning artifacts used as canonical context.
- `_bmad/core/tasks/validate-workflow.xml` was not found; checklist validation was performed manually against `_bmad/bmm/workflows/4-implementation/create-story/checklist.md`.
- Extracted transport-agnostic modules from legacy Tauri code into `constellation-core` and kept provider integration in `constellation-github`.
- Established four-crate workspace baseline with compileable CLI/Tauri shell scaffolds.
- Added migration log with keep/remove/defer catalog and explicit before/after verification commands.
- Added CI workflow guardrails for `fmt`, `clippy`, and `test`.
- Verified no Tauri coupling remains inside `constellation-core`.
- 2026-02-25: Applied code-review fixes for cascade history trigger accuracy, CI conclusion classification, PR label error propagation, event/PR pagination, and strict DB row decoding.
- 2026-02-25: Updated migration log command paths and added behavior-critical test equivalence mapping for AC3 evidence.
- 2026-02-25: Synced Dev Agent Record file inventory with full git workspace snapshot for transparency.

### File List

- NOTE: File list below reflects full current git workspace snapshot (excluding tooling folders `_bmad/`, `.claude/`, `.codex/`, `.opencode/`, `.cursor/`, `.windsurf/`).
- .github/workflows/rust-ci.yml
- Cargo.lock
- Cargo.toml
- crates/constellation-cli/Cargo.toml
- crates/constellation-cli/src/main.rs
- crates/constellation-core/Cargo.toml
- crates/constellation-core/src/cascade/batch.rs
- crates/constellation-core/src/cascade/executor.rs
- crates/constellation-core/src/cascade/mod.rs
- crates/constellation-core/src/cascade/preview.rs
- crates/constellation-core/src/config.rs
- crates/constellation-core/src/db/mod.rs
- crates/constellation-core/src/db/queries.rs
- crates/constellation-core/src/db/schema.rs
- crates/constellation-core/src/discovery/gitmodules.rs
- crates/constellation-core/src/discovery/mod.rs
- crates/constellation-core/src/discovery/org.rs
- crates/constellation-core/src/graph/builder.rs
- crates/constellation-core/src/graph/drift.rs
- crates/constellation-core/src/graph/mod.rs
- crates/constellation-core/src/graph/status.rs
- crates/constellation-core/src/lib.rs
- crates/constellation-core/src/types.rs
- crates/constellation-core/tests/compatibility_suite.rs
- crates/constellation-github/Cargo.toml
- crates/constellation-github/src/github/client.rs
- crates/constellation-github/src/github/events.rs
- crates/constellation-github/src/github/mod.rs
- crates/constellation-github/src/github/pulls.rs
- crates/constellation-github/src/github/repos.rs
- crates/constellation-github/src/lib.rs
- crates/constellation-tauri/Cargo.toml
- crates/constellation-tauri/src/main.rs
- docs/architecture.md
- docs/bmad/bmb-creations/workflows/document-project/data/doc-standards.md
- docs/bmad/bmb-creations/workflows/document-project/data/documentation-requirements.csv
- docs/bmad/bmb-creations/workflows/document-project/data/file-to-doc-mapping.md
- docs/bmad/bmb-creations/workflows/document-project/data/project-scan-report-schema.json
- docs/bmad/bmb-creations/workflows/document-project/steps-c/step-01b-continue.md
- docs/bmad/bmb-creations/workflows/document-project/steps-c/step-01-init.md
- docs/bmad/bmb-creations/workflows/document-project/steps-c/step-02-mode-select.md
- docs/bmad/bmb-creations/workflows/document-project/steps-c/step-03-detect-project.md
- docs/bmad/bmb-creations/workflows/document-project/steps-c/step-04-discover-docs.md
- docs/bmad/bmb-creations/workflows/document-project/steps-c/step-05-analyze-tech.md
- docs/bmad/bmb-creations/workflows/document-project/steps-c/step-06-conditional-scan.md
- docs/bmad/bmb-creations/workflows/document-project/steps-c/step-07-source-tree.md
- docs/bmad/bmb-creations/workflows/document-project/steps-c/step-08-dev-ops.md
- docs/bmad/bmb-creations/workflows/document-project/steps-c/step-09-multi-part.md
- docs/bmad/bmb-creations/workflows/document-project/steps-c/step-10-architecture.md
- docs/bmad/bmb-creations/workflows/document-project/steps-c/step-11-supporting-docs.md
- docs/bmad/bmb-creations/workflows/document-project/steps-c/step-12-master-index.md
- docs/bmad/bmb-creations/workflows/document-project/steps-c/step-13-review.md
- docs/bmad/bmb-creations/workflows/document-project/steps-c/step-14-finalize.md
- docs/bmad/bmb-creations/workflows/document-project/steps-c/step-20-deep-dive-target.md
- docs/bmad/bmb-creations/workflows/document-project/steps-c/step-21-deep-dive-scan.md
- docs/bmad/bmb-creations/workflows/document-project/steps-c/step-22-deep-dive-generate.md
- docs/bmad/bmb-creations/workflows/document-project/steps-c/step-23-deep-dive-loop.md
- docs/bmad/bmb-creations/workflows/document-project/steps-c/step-30-update-detect.md
- docs/bmad/bmb-creations/workflows/document-project/steps-c/step-31-update-regenerate.md
- docs/bmad/bmb-creations/workflows/document-project/steps-c/step-32-update-finalize.md
- docs/bmad/bmb-creations/workflows/document-project/steps-e/step-e-01-assess-docs.md
- docs/bmad/bmb-creations/workflows/document-project/steps-e/step-e-02-edit-doc.md
- docs/bmad/bmb-creations/workflows/document-project/steps-v/step-v-01-validate.md
- docs/bmad/bmb-creations/workflows/document-project/templates/api-contracts-template.md
- docs/bmad/bmb-creations/workflows/document-project/templates/architecture-template.md
- docs/bmad/bmb-creations/workflows/document-project/templates/data-models-template.md
- docs/bmad/bmb-creations/workflows/document-project/templates/deep-dive-template.md
- docs/bmad/bmb-creations/workflows/document-project/templates/development-guide-template.md
- docs/bmad/bmb-creations/workflows/document-project/templates/index-template.md
- docs/bmad/bmb-creations/workflows/document-project/templates/project-overview-template.md
- docs/bmad/bmb-creations/workflows/document-project/templates/source-tree-template.md
- docs/bmad/bmb-creations/workflows/document-project/workflow.md
- docs/bmad/bmb-creations/workflows/document-project/workflow-plan-document-project.md
- docs/bmad/brainstorming/brainstorming-session-2026-02-12.md
- docs/bmad/implementation-artifacts/1-0-brownfield-refactor-and-compatibility-baseline.md
- docs/bmad/implementation-artifacts/migration-log-1-0-brownfield-baseline.md
- docs/bmad/implementation-artifacts/sprint-status.yaml
- docs/bmad/planning-artifacts/advanced-elicitation-metrics-enhancements.md
- docs/bmad/planning-artifacts/advanced-elicitation-scope-enhancements.md
- docs/bmad/planning-artifacts/advanced-elicitation-users-enhancements.md
- docs/bmad/planning-artifacts/advanced-elicitation-vision-enhancements.md
- docs/bmad/planning-artifacts/architecture.md
- docs/bmad/planning-artifacts/epics.md
- docs/bmad/planning-artifacts/implementation-readiness-report-2026-02-24.md
- docs/bmad/planning-artifacts/party-mode-metrics-enhancements.md
- docs/bmad/planning-artifacts/party-mode-scope-enhancements.md
- docs/bmad/planning-artifacts/party-mode-users-enhancements.md
- docs/bmad/planning-artifacts/party-mode-vision-enhancements.md
- docs/bmad/planning-artifacts/prd.md
- docs/bmad/planning-artifacts/product-brief-constellation-2026-02-13.md
- docs/bmad/planning-artifacts/research/domain-constellation-devtools-research-2026-02-12.md
- docs/bmad/planning-artifacts/research/market-constellation-polyrepo-management-research-2026-02-12.md
- docs/bmad/planning-artifacts/research/technical-constellation-tech-stack-research-2026-02-12.md
- docs/bmad/planning-artifacts/ux-design-directions.html
- docs/bmad/planning-artifacts/ux-design-specification.md
- docs/bmad/planning-artifacts/validation-report-2026-02-23.md
- docs/bmad/test-artifacts/automation-summary.md
- docs/bmad/test-artifacts/temp/tea-automate-api-tests-2026-02-24T13-15-43.json
- docs/bmad/test-artifacts/temp/tea-automate-e2e-tests-2026-02-24T13-15-43.json
- docs/bmad/test-artifacts/temp/tea-automate-step2-coverage-2026-02-24T13-13-39.json
- docs/bmad/test-artifacts/temp/tea-automate-summary-2026-02-24T13-15-43.json
- docs/bmad/test-artifacts/test-design-epic-All.md
- docs/bmad/test-artifacts/test-design-validation-report.md
- docs/component-inventory.md
- docs/development-guide.md
- docs/index.md
- docs/project-overview.md
- docs/project-scan-report.json
- docs/source-tree-analysis.md
- nul

### Change Log

- 2026-02-24: Completed brownfield extraction baseline.
- 2026-02-24: Added four-crate Cargo workspace scaffold (`core`, `github`, `cli`, `tauri`).
- 2026-02-24: Migrated transport-agnostic modules and tests to `constellation-core`.
- 2026-02-24: Isolated GitHub provider code into `constellation-github`.
- 2026-02-24: Added compatibility suite test, CI guardrail workflow, and migration log with before/after verification commands.
- 2026-02-25: Fixed adversarial review findings across `constellation-core` and `constellation-github`; added regression tests.
- 2026-02-25: Updated migration-log verification commands and equivalence evidence; refreshed story file inventory.
