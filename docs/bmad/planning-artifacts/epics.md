---
stepsCompleted:
  - step-01-validate-prerequisites
  - step-02-design-epics
  - step-03-create-stories
  - step-04-final-validation
inputDocuments:
  - docs/bmad/planning-artifacts/prd.md
  - docs/bmad/planning-artifacts/architecture.md
  - docs/bmad/planning-artifacts/ux-design-specification.md
---

# constellation - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for constellation, decomposing the requirements from the PRD, UX Design if it exists, and Architecture requirements into implementable stories.

## Requirements Inventory

### Functional Requirements

FR1: [FR-001] Users can discover repositories in a workspace and confirm inclusion or exclusion before any change operation.
FR2: [FR-002] Users can view repository dependency relationships and identify direct and transitive impact paths.
FR3: [FR-003] Users can generate a cascade plan that shows affected repositories, execution order, risk indicators, and expected intervention points before execution.
FR4: [FR-004] Users can execute an approved cascade as a single trackable operation.
FR5: [FR-005] Users can control operation autonomy levels and require approvals based on risk and path trust.
FR6: [FR-006] Users can resume failed cascades from the last consistent checkpoint without re-running completed steps.
FR7: [FR-007] Users can inspect partial results and receive explicit recovery guidance when an operation cannot complete cleanly.
FR8: [FR-008] Users can retrieve current workspace health and cross-repository state quickly.
FR9: [FR-009] Users can review prior cascade operations with filtering and summary metrics.
FR10: [FR-010] Users can identify dependency drift and prioritize remediation actions.
FR11: [FR-011] Users can receive and process pending decisions for blocked or high-risk operations.
FR12: [FR-012] Users can integrate the product into automated workflows without manual UI interaction.
FR13: [FR-013] Users can upgrade safely across versions with clear migration guidance and compatibility checks.

### NonFunctional Requirements

NFR1: [NFR-001] The system shall return workspace status responses in under 3 seconds for 95th percentile requests in steady-state workspaces up to 50 repositories, measured by operation telemetry sampled over rolling 7-day windows.
NFR2: [NFR-002] The system shall maintain a successful cascade completion rate of at least 90% by the end of month three, measured by successful cascades divided by started cascades over rolling 30-day windows.
NFR3: [NFR-003] The system shall provide actionable failure diagnosis and recovery direction within 10 minutes of failure detection, measured by elapsed time from failure event timestamp to first complete diagnostic output.
NFR4: [NFR-004] The system shall preserve operation state consistency across process interruption events with zero unacknowledged partial states, measured by automated reconciliation checks after interruption test scenarios.
NFR5: [NFR-005] The system shall prevent unauthorized mutation operations by enforcing authenticated identity checks and explicit approval gates for protected paths, measured by security test pass rate of 100% on defined authorization scenarios.
NFR6: [NFR-006] The system shall record operation lifecycle events with actor identity, timestamp, and operation context for 100% of mutating actions, measured by audit log completeness checks in nightly validation.
NFR7: [NFR-007] The system shall enable first-time users to complete initialization and view first meaningful status output in under 5 minutes, measured by timed onboarding tests on clean environments.
NFR8: [NFR-008] The system shall support workspaces up to 100 repositories for read operations without functional degradation, measured by benchmark test suites that verify response-time thresholds under representative load.
NFR9: [NFR-009] The system shall ensure all documented state transitions are test-covered at a minimum of 95%, measured by automated transition coverage reports in continuous integration.
NFR10: [NFR-010] The system shall keep machine-readable output schema changes backward-compatible within a major version, measured by schema compatibility tests passing 100% for minor and patch releases.
NFR11: [NFR-011] The system shall meet WCAG 2.2 AA requirements for all user-facing workflows, measured by accessibility audit pass rates of 100% on the defined release checklist.
NFR12: [NFR-012] Desktop UI surfaces (when enabled) shall implement responsive breakpoints at 320-767px, 768-1023px, and 1024px+ with no loss of critical decision workflow capability, measured by breakpoint regression tests passing 100% for onboarding, decision queue, and recovery paths.

### Additional Requirements

- STARTER TEMPLATE (Epic 1 Story 1 dependency): Initialize with the official Cargo workspace scaffold (CLI-first) and establish the four-crate baseline (`constellation-core`, `constellation-github`, `constellation-cli`, `constellation-tauri`) exactly as the architecture starter decision.
- Enforce architectural boundaries: domain business logic in `constellation-core`, provider integrations in `constellation-github`, transport/rendering in `constellation-cli`, UI shell concerns in `constellation-tauri`.
- Use SQLite (`rusqlite 0.38.0`) as workspace-local durable state and cache with WAL mode enabled.
- Implement numbered idempotent migrations executed at startup with rollback-on-failure semantics.
- Implement GitHub integration via `octocrab 0.49.5` using a REST + GraphQL hybrid strategy.
- Implement ETag/If-None-Match conditional polling and endpoint-specific TTL caching for read paths.
- Use OS keychain-backed secret storage; do not store tokens in logs/config/DB artifacts.
- Enforce explicit approval gates for mutating operations and automation boundaries.
- Preserve a versioned machine-readable output envelope for all command outputs.
- Maintain structured logging/event contracts including `event_name`, `event_version`, `occurred_at`, `request_id`, `workspace_id`, and actor context.
- Preserve explicit configuration precedence: flags > env > workspace config > user config.
- Include CI checks via GitHub Actions for build/test/contract/migration validation.
- Preserve terminal-first, keyboard-driven primary workflows and scriptable output behavior.
- UX state semantics must remain consistent: `pending`, `running`, `waiting`, `completed`, `failed`.
- Error UX must follow: what happened -> what is affected -> what to do next.
- Implement responsive behavior with breakpoints: mobile 320-767px, tablet 768-1023px, desktop 1024px+.
- Meet WCAG 2.2 AA accessibility targets for core workflows.
- Ensure full keyboard navigation and visible focus indicators for all actions.
- Do not rely on color alone for status communication; pair status with text/icon.
- Touch interactions must respect minimum 44x44px target size.
- Validate major user flows across Chrome, Firefox, Safari, and Edge.

### FR Coverage Map

FR1: Epic 1 - Workspace discovery and confirmation
FR2: Epic 1 - Dependency relationship visibility
FR3: Epic 2 - Cascade planning and preview
FR4: Epic 2 - Cascade execution orchestration
FR5: Epic 2 - Approval and trust controls
FR6: Epic 3 - Failure handling and resume
FR7: Epic 3 - Partial-state transparency and recovery guidance
FR8: Epic 1 - Workspace health and status reporting
FR9: Epic 3 - Historical operation review
FR10: Epic 4 - Drift detection and prioritization
FR11: Epic 2 - Decision queue and notifications
FR12: Epic 4 - Automation and scriptability
FR13: Epic 1 (baseline extraction) and Epic 4 (migration and change adoption)

## Epic List

### Epic 1: Workspace Onboarding and Operational Visibility
Users can initialize their workspace safely, confirm included repositories, and quickly understand dependency relationships and current health state.
**FRs covered:** FR1, FR2, FR8, FR13 (brownfield baseline contribution)

### Epic 2: Safe Cascade Planning, Approval, and Execution
Users can preview impact and risk, process required decisions, and execute coordinated cascades as a single trackable operation.
**FRs covered:** FR3, FR4, FR5, FR11

### Epic 3: Resilient Recovery and Operational History
Users can recover from interruptions, inspect partial outcomes, and review past operations with clear diagnostic guidance.
**FRs covered:** FR6, FR7, FR9

### Epic 4: Drift Governance, Automation, and Upgrade Continuity
Users can continuously prioritize dependency drift, run automated workflows via stable contracts, and upgrade safely across versions.
**FRs covered:** FR10, FR12, FR13

## Epic 1: Workspace Onboarding and Operational Visibility

Users can initialize their workspace safely, confirm included repositories, and quickly understand dependency relationships and current health state.

### Story 1.0: Brownfield Refactor and Compatibility Baseline

As a maintainer of the existing codebase,
I want a bounded brownfield extraction completed before feature work,
So that implementation starts from a stable baseline with explicit compatibility constraints.

**Implements:** FR-013, NFR-009

**Acceptance Criteria:**

**Given** the current Tauri-first repository state
**When** the brownfield baseline task is executed
**Then** reusable domain modules are extracted into `constellation-core` without transport/UI coupling
**And** legacy IPC-only code paths are cataloged with keep/remove decisions in a migration log

**Given** the baseline extraction branch
**When** CI runs the compatibility suite
**Then** existing behavior-critical tests pass or are replaced with equivalent tests in the new crate boundaries
**And** the migration log includes explicit before/after verification commands for the team

### Story 1.1: Initialize CLI Workspace Foundation

As a polyrepo developer,
I want the Constellation workspace initialized with the approved starter scaffold,
So that I can run onboarding commands reliably from a supported baseline.

**Implements:** FR-001, FR-012, NFR-009, NFR-010

**Acceptance Criteria:**

**Given** a clean project root
**When** the workspace is initialized with the approved Cargo CLI-first scaffold
**Then** the baseline crates and workspace structure are created exactly as architecture requires
**And** the project passes initial cargo check with no domain logic placed in the CLI transport layer

**Given** a built CLI binary
**When** I run constellation version --format json
**Then** output uses the versioned machine-readable envelope contract
**And** non-success outcomes map to explicit exit codes

### Story 1.2: Discover Repositories and Require Confirmation

As a polyrepo developer,
I want constellation init to discover repos and present a confirmation-required manifest,
So that no unintended repositories are included before mutations.

**Implements:** FR-001, NFR-007

**Acceptance Criteria:**

**Given** a workspace containing supported repo manifests
**When** I run constellation init
**Then** discovered and skipped repositories are listed with reasons
**And** no mutating operation is executed before explicit user confirmation
**And** discovery completes within 120 seconds for workspaces up to 50 repositories

**Given** discovery output
**When** repositories are auto-detected
**Then** false positives are prevented by confirmation gating
**And** correction guidance is shown for missed repos
**And** the summary includes discovered and skipped reasons for 100% of scanned items

### Story 1.3: Visualize Dependency Relationships and Impact Paths

As a polyrepo developer,
I want to inspect direct and transitive dependency relationships,
So that I can understand blast radius before planning cascades.

**Implements:** FR-002, NFR-008

**Acceptance Criteria:**

**Given** a confirmed workspace configuration
**When** I run dependency graph and status inspection commands
**Then** direct and transitive relationships are shown deterministically
**And** impact paths for a selected repository are traceable end-to-end
**And** graph generation returns within 30 seconds for workspaces up to 50 repositories

**Given** invalid graph conditions including dependency cycles
**When** analysis runs
**Then** the tool reports the condition with actionable remediation guidance
**And** no misleading execution order is produced

### Story 1.4: Retrieve Fast Workspace Health and State

As a polyrepo developer,
I want a fast status command for cross-repository health,
So that I can decide next actions within seconds.

**Implements:** FR-008, NFR-001, NFR-011, NFR-012

**Acceptance Criteria:**

**Given** a steady-state workspace up to 50 repositories
**When** I run constellation status
**Then** p95 response time is under 3 seconds
**And** output includes repository state, drift indicators, and active operation context

**Given** status output in human and JSON modes
**When** results are rendered
**Then** lifecycle state labels remain consistent as pending, running, waiting, completed, and failed
**And** JSON output remains schema-stable for automation consumers

**Given** desktop UI surfaces are enabled for status/triage
**When** accessibility and responsive checks run
**Then** WCAG 2.2 AA criteria pass for keyboard navigation, focus visibility, and non-color-only state signaling
**And** breakpoint behavior at 320-767px, 768-1023px, and 1024px+ preserves critical status and decision actions

## Epic 2: Safe Cascade Planning, Approval, and Execution

Users can preview impact and risk, process required decisions, and execute coordinated cascades as a single trackable operation.

### Story 2.1: Generate Deterministic Cascade Plan Preview

As a polyrepo developer,
I want to generate a deterministic cascade plan preview,
So that I can review scope, order, and risk before any mutation.

**Implements:** FR-003, NFR-010

**Acceptance Criteria:**

**Given** a workspace with confirmed repositories and dependency graph
**When** I run constellation cascade plan for a target change
**Then** the plan lists affected repositories, execution sequence, and intervention checkpoints
**And** repeating the same input state produces the same plan output

**Given** plan output in JSON mode
**When** the command succeeds
**Then** output conforms to the versioned machine-readable envelope
**And** each planned step includes required metadata fields: `step_id`, `repo`, `action`, `depends_on`, `risk_level`, and `approval_required`

### Story 2.2: Enforce Approval and Trust Boundaries Before Mutations

As an engineering lead,
I want approval and trust rules enforced before execution,
So that high-risk cascades cannot run without explicit authorization.

**Implements:** FR-005, NFR-005, NFR-006

**Acceptance Criteria:**

**Given** a plan that crosses configured risk or trust thresholds
**When** execution is attempted
**Then** the system blocks mutation until required approval is recorded
**And** the response includes the blocking policy id, the exact approval command, and the minimal scope-change command to proceed safely

**Given** a plan within allowed autonomy boundaries
**When** execution is requested
**Then** the system records the decision context including actor and timestamp
**And** proceeds with zero additional approval prompts for steps that remain inside the approved risk policy

### Story 2.3: Execute Approved Cascade as a Trackable Operation

As a polyrepo developer,
I want an approved cascade to run as one trackable lifecycle operation,
So that I can monitor coordinated progress across repositories.

**Implements:** FR-004, NFR-006

**Acceptance Criteria:**

**Given** an approved cascade plan
**When** I run constellation cascade apply
**Then** the system executes steps in dependency-safe order with explicit lifecycle states
**And** each step transition is persisted to a local operation log for observability and audit (`step_id`, `state`, `started_at`, `ended_at`)

**Given** an executing cascade
**When** I inspect operation status
**Then** progress, current step, and blocked or waiting reasons are visible
**And** no hidden mutation occurs outside the tracked operation record

### Story 2.4: Surface Decision Queue for Blocked and High-Risk Operations

As an engineering lead,
I want a decision queue for blocked or high-risk operations,
So that I can resolve pending actions quickly and keep cascades moving.

**Implements:** FR-011, NFR-001, NFR-006

**Acceptance Criteria:**

**Given** one or more cascades requiring intervention
**When** I list pending decisions
**Then** each item includes risk, context, recommended action, and affected scope
**And** affected scope explicitly lists repository ids/count and blocking reason code
**And** queue ordering prioritizes the most impactful blockers first

**Given** a queued decision
**When** I approve, reject, or defer it
**Then** the corresponding operation state updates within 5 seconds
**And** the decision outcome is captured in audit history

## Epic 3: Resilient Recovery and Operational History

Users can recover from interruptions, inspect partial outcomes, and review past operations with clear diagnostic guidance.

### Story 3.1: Persist Checkpoints and Compensation Trail per Cascade Step

As a polyrepo developer,
I want cascade checkpoints and compensation records saved at each transition,
So that interrupted operations can be resumed safely without duplicate side effects.

**Implements:** FR-006, FR-007, NFR-004, NFR-009

**Acceptance Criteria:**

**Given** a running cascade
**When** each step changes lifecycle state
**Then** checkpoint state and compensation metadata are persisted transactionally
**And** the persisted record is sufficient to determine completed, pending, and rollback-capable actions

**Given** a process interruption during execution
**When** state is reloaded
**Then** the latest consistent checkpoint is available
**And** previously completed steps are not re-applied automatically

### Story 3.2: Resume Failed Cascades from Last Consistent Checkpoint

As a polyrepo developer,
I want to resume a failed cascade from its last safe checkpoint,
So that I can recover quickly without restarting the full operation.

**Implements:** FR-006, NFR-003, NFR-004

**Acceptance Criteria:**

**Given** a cascade in failed or interrupted state with valid checkpoint data
**When** I run constellation cascade resume
**Then** execution continues from the last consistent step
**And** completed steps remain intact unless explicit rollback is requested

**Given** remote state drift since failure
**When** resume preflight runs
**Then** the system detects incompatible changes and halts safely
**And** it returns the blocking repo(s), detected drift condition, and a concrete retry command sequence

### Story 3.3: Expose Partial-State Diagnostics and Recovery Guidance

As a polyrepo developer,
I want explicit partial-state diagnostics when operations fail,
So that I can understand impact and choose the correct recovery action.

**Implements:** FR-007, NFR-003, NFR-006

**Acceptance Criteria:**

**Given** a cascade that cannot complete cleanly
**When** failure is reported
**Then** output clearly states what happened, what is affected, and what to do next
**And** it identifies completed steps, failed steps, and remaining safe recovery options

**Given** a recoverable failure category
**When** diagnostics are rendered
**Then** recommended next commands are provided for resume or rollback
**And** the guidance is specific to the current operation context

### Story 3.4: Provide Historical Operation Review with Filters and Summaries

As an engineering lead,
I want to review historical cascade operations with filtering and summary metrics,
So that I can audit reliability trends and diagnose recurring issues.

**Implements:** FR-009, NFR-006

**Acceptance Criteria:**

**Given** persisted operation history
**When** I query history with filters including date, state, repository, and risk
**Then** matching operations are returned with lifecycle summary and key timestamps
**And** results support both human-readable and machine-readable output modes
**And** retrieval completes within 5 seconds for at least 10,000 stored operation records

**Given** historical records of mutating operations
**When** I inspect an operation detail
**Then** actor, decision context, and state transitions are auditable end-to-end
**And** operation detail includes required fields: operation id, actor id, decision id, start/end timestamps, terminal outcome, impacted repositories, and failure category

## Epic 4: Drift Governance, Automation, and Upgrade Continuity

Users can continuously prioritize dependency drift, run automated workflows via stable contracts, and upgrade safely across versions.

### Story 4.1: Detect and Prioritize Dependency Drift

As a polyrepo developer,
I want dependency drift detected and prioritized by impact,
So that I can act on the most important remediation opportunities first.

**Implements:** FR-010, NFR-008

**Acceptance Criteria:**

**Given** repository dependency data across a workspace
**When** drift analysis runs
**Then** outdated dependencies are identified with direct and transitive impact context
**And** output includes a deterministic priority score (0-100) that ranks remediation candidates

**Given** repeated analysis on unchanged inputs
**When** results are generated
**Then** prioritization remains deterministic
**And** human and JSON outputs represent the same drift facts consistently with identical ordering ties broken by repository name

### Story 4.2: Provide Stable Machine-Readable Automation Contracts

As a platform engineer,
I want stable machine-readable command outputs and exit code behavior,
So that CI and scripted workflows can integrate Constellation safely.

**Implements:** FR-012, NFR-010

**Acceptance Criteria:**

**Given** core operational commands in JSON mode
**When** they execute successfully or fail
**Then** each response conforms to the versioned output envelope contract
**And** failures map to explicit, documented non-zero exit status categories

**Given** minor and patch version updates
**When** compatibility tests run in CI
**Then** machine output remains backward-compatible within the major version
**And** regressions fail contract validation gates

### Story 4.3: Support Non-Interactive Automation Execution

As a platform engineer,
I want non-interactive execution paths for approved operations,
So that lifecycle workflows can run in automation without manual UI dependency.

**Implements:** FR-012, NFR-010

**Acceptance Criteria:**

**Given** a pre-approved and policy-compliant operation context
**When** commands run in non-interactive mode
**Then** `cascade plan`, `cascade apply`, `cascade resume`, and `history` run without interactive prompts
**And** command output and exit-code semantics match interactive mode for equivalent inputs
**And** decisions requiring human authorization are surfaced as actionable blocked outcomes
**And** blocked outcomes return documented non-zero exit status categories

**Given** automated runs
**When** command execution completes
**Then** structured results include warnings, blockers, and next-action guidance
**And** audit events capture actor and source context for traceability

### Story 4.4: Deliver Upgrade Compatibility Checks and Migration Guidance

As a polyrepo developer,
I want compatibility checks and migration instructions before upgrades,
So that I can adopt new versions without breaking workspace operations.

**Implements:** FR-013, NFR-009

**Acceptance Criteria:**

**Given** an installed workspace and target Constellation version
**When** I run compatibility or preflight checks
**Then** required migration actions are identified before upgrade proceeds
**And** blocking incompatibilities are reported with explicit remediation steps
**And** the pre-upgrade checklist completes in under 10 minutes for standard workspaces

**Given** a release with breaking changes
**When** migration guidance is published and invoked
**Then** callouts describe impacted contracts and before and after expectations
**And** users can validate post-upgrade readiness with `constellation doctor --compat` producing deterministic pass/fail output

