---
stepsCompleted:
  - step-01-init
  - step-02-discovery
  - step-03-success
  - step-04-journeys
  - step-05-domain
  - step-06-innovation
  - step-07-project-type
  - step-08-scoping
  - step-e-01-discovery
  - step-e-02-review
  - step-e-03-edit
classification:
  projectType: developer_tool
  domain: developer_tooling_devops
  complexity: medium-high
  projectContext: brownfield
date: 2026-02-13
inputDocuments:
  - docs/bmad/planning-artifacts/product-brief-constellation-2026-02-13.md
  - docs/bmad/planning-artifacts/research/domain-constellation-devtools-research-2026-02-12.md
  - docs/bmad/planning-artifacts/research/market-constellation-polyrepo-management-research-2026-02-12.md
  - docs/bmad/planning-artifacts/research/technical-constellation-tech-stack-research-2026-02-12.md
  - docs/bmad/brainstorming/brainstorming-session-2026-02-12.md
  - docs/bmad/planning-artifacts/party-mode-vision-enhancements.md
  - docs/bmad/planning-artifacts/advanced-elicitation-vision-enhancements.md
  - docs/bmad/planning-artifacts/party-mode-users-enhancements.md
  - docs/bmad/planning-artifacts/advanced-elicitation-users-enhancements.md
  - docs/bmad/planning-artifacts/advanced-elicitation-metrics-enhancements.md
  - docs/bmad/planning-artifacts/party-mode-metrics-enhancements.md
  - docs/bmad/planning-artifacts/party-mode-scope-enhancements.md
  - docs/bmad/planning-artifacts/advanced-elicitation-scope-enhancements.md
  - docs/project-overview.md
  - docs/plans/2025-02-10-constellation-design.md
  - docs/index.md
documentCounts:
  briefs: 1
  research: 3
  brainstorming: 1
  enhancements: 8
  projectDocs: 3
workflowType: 'prd'
workflow: 'edit'
lastEdited: '2026-02-23'
editHistory:
  - date: '2026-02-23'
    changes: 'Added missing core sections (Executive Summary, Functional Requirements, Non-Functional Requirements), added migration guide, refactored requirements for SMART/traceability, and removed implementation leakage from requirement contracts.'
---

# Product Requirements Document - Constellation

**Author:** Trevor Leigh
**Date:** 2026-02-17
**Last Edited:** 2026-02-23

## Executive Summary

Constellation defines a new category of developer tooling: autonomous polyrepo operations. The product goal is to convert cross-repository change management from manual choreography into a single trackable operation that can be reviewed, approved, resumed, and audited.

The primary problem is coordination overhead. In polyrepo environments, one dependency change can trigger a multi-repository cascade of branches, pull requests, test runs, review loops, and merge sequencing. Existing tools automate fragments but do not manage the full lifecycle end-to-end.

Constellation addresses this with three differentiators:
- Lifecycle orchestration for cross-repository changes from detection through completion.
- AI-agent-ready operation boundaries with human approval controls.
- Workspace-wide operational visibility with measurable health and recovery signals.

Target users are polyrepo developers, engineering leads, platform engineers, and open-source maintainers who need reliable coordinated changes across repository boundaries.

This PRD defines measurable outcomes, scope boundaries, user journeys, domain and project-type requirements, and explicit functional and non-functional contracts that can be consumed by both human stakeholders and downstream AI workflows.

## Success Criteria

### User Success

**Dana (Polyrepo Developer) — Coordination Burden Elimination**

| Metric | Baseline (Manual) | MVP Target | Measured By |
|--------|-------------------|------------|-------------|
| Cascade completion time (pointer-only, 3-layer) | 6-8 hours elapsed | Under 30 minutes (initiation to last PR **merged**) | Operation start-to-final-merge timestamp |
| PR-open to last-merge lag | N/A | Median under 2 hours | Time between cascade PRs opened and last PR merged |
| Human interactions per cascade | 20+ manual steps | Per-story specified; validated by usability testing | Interaction points documented per cascade story AC |
| Cascade autonomy rate | 0% (fully manual) | 70%+ of cascades complete without manual intervention | Cascades requiring zero human decisions beyond initial approval / total cascades |
| Cross-repo state visibility latency | Minutes to hours | Under 3 seconds | `constellation status` response time |
| Tacit knowledge capture rate | Zero | Config corrections trending toward zero over first 8 weeks | Config correction events per month per user |

**Kai (Solo Developer) — Time to Value**

| Metric | MVP Target | Measured By |
|--------|------------|-------------|
| Time to first useful output | Under 5 minutes (install to first `status` with data) | End-to-end timed test on clean environment |
| Zero-config false negative rate | Under 20% (missed repos — annoying but safe) | Repos not discovered / total actual repos in workspace |
| Zero-config false positive rate | Zero tolerance (wrongly included repos) | Auto-discovery produces confirmation-required manifest; no write ops before user confirms |
| Self-serve first cascade completion | 70%+ without external help | First cascades completed without issue/docs lookup |
| Second cascade within 7 days | 70%+ return rate | Users completing second cascade within 7 days of first |
| Init trust signal | 100% of inits show confirmation summary | After `init`, user sees discovered repos, skipped repos with reasons, prompt to correct before proceeding |

**Priya (DevOps/Platform) — Operational Confidence**

| Metric | MVP Target | Measured By |
|--------|------------|-------------|
| Failure mode coverage | All P0 modes have documented, tested, user-visible behaviors | Failure mode registry test matrix — all P0 tests green before v1.0 |
| Mean time to diagnose failed cascade | Under 10 minutes using built-in tooling | Time from failure notification to root cause identification via SQLite state store |
| State inspectability without running Constellation | Full workspace state queryable via standard SQLite tooling | Test opening SQLite directly and running defined query set against known fixture |
| Install + configure time | Under 30 minutes | Init to sandbox validation complete |

**Aisha (Open-Source Maintainer) — Viral Growth via PR Quality**

| Metric | MVP Target | Measured By |
|--------|------------|-------------|
| Cascade PR legibility | PRs self-contained and mergeable by non-Constellation users | Cascade PR merge rate by non-authors >70% without Constellation-specific guidance |
| PR context completeness | Every cascade PR explains why it was opened, what changed, where it sits in the cascade chain | Structured PR template with collapsible cascade context section |

### Business Success

**3-Month Objectives (Prove the Product Works)**

- **Primary signal:** 70%+ of qualified users who complete their first cascade return for a second within 7 days
- **Qualified user definition:** configured a real workspace (not tutorial), completed at least one cascade touching 2+ repos, and returned at least once
- **Volume:** 3+ qualified users in 90 days, no more than 2 from the same organization
- **Diversity constraint:** no single user accounts for >50% of total cascade volume in measurement window
- **Funnel health:** 60%+ of installs result in first cascade attempt within 24 hours
- **Cold start success:** 50%+ of new users complete first cascade without async support from Constellation team
- **Cascade autonomy rate:** 70%+ of cascades complete without manual intervention at steady state

**45-Day Pulse Check:**
- At least 1 qualified user by day 45 or reassess onboarding approach
- At least 1 cascade completed end-to-end (PRs merged) without team support

**12-Month Objectives (Through Phase 3)**

- **Category signal:** "Polyrepo management" in 3+ developer survey categories or 5+ independent blog posts
- **AI orchestration:** 30%+ of cascade operations use agent dispatch for at least one fix step
- **Trust model:** 50%+ of active users advanced at least one path from Level 0 to Level 1+ within 60 days
- **Community:** 2,000+ GitHub stars, 10+ external contributors with merged PRs
- **Install-to-active rate:** 20%+ of installs result in at least one completed cascade within 14 days
- **User segments tracked separately:** solo/small-team developers (early adopters) and platform engineers (enterprise path)

**Go/No-Go for Phase 2:**
- **Proceed** if: cascade retention >50%, onboarding funnel >40%, cascade autonomy rate >50%, at least 3 qualified users in 90 days, zero trust incidents
- **Rework cascade engine** if: retention <30% or cascade success rate <70% in pre-release testing
- **Rework discovery** if: funnel drops off at `init` or false positive rate >0%
- **Reconsider viability** if: fewer than 3 qualified users in 90 days
- **Trust incident hard stop:** any event where Constellation takes an unintended action a user cannot immediately undo triggers post-mortem and 30-day go/no-go hold

### Technical Success

| Criterion | Target | Rationale |
|-----------|--------|-----------|
| Idempotent cascade steps | Every step resumable via `constellation cascade resume` from last committed state | Replaces unfalsifiable "zero partial states" — survives process crashes and API failures |
| Zero unacknowledged partial states | Failed rollbacks emit structured output: completed ops, failed ops, retryable recovery command | Tool-caused partials = zero tolerance; API-degradation partials = must be surfaced, never hidden |
| Compensation log | Every cascade operation has a compensation log enabling rollback of completed steps | Required for idempotency guarantee across non-transactional GitHub API |
| Deterministic cascade planning | Given same graph state + trigger = same cascade plan | Essential for testing, debugging, reproducibility, and trust model foundation |
| Library-first architecture | Zero business logic in CLI binary | CLI is thin wrapper; same core powers future daemon, MCP server, dashboard |
| GitHub API resilience | Graceful degradation under rate limiting with exponential backoff | Operations degrade to cached data; never crash or corrupt state |
| State persistence at every transition | 100% of state changes persisted to SQLite | Enables detach/resume in MVP; daemon extraction in Phase 2 |
| State machine test coverage | 100% of state transitions covered | Enforced via synthetic multi-repo test workspace (Sprint 1 deliverable) |
| Failure mode registry | Enumerated registry of every cascade failure mode with expected signal and verifying test | Sprint 1 deliverable; blocks cascade stories; replaces aspirational "zero silent failures" |
| Governance pre-flight | Detect Renovate/Dependabot/Mergify on target repos; check branch protection rules | Surface warning before cascade; block if compliance cannot be confirmed |

### Measurable Outcomes

**Operational KPIs (Machine-Measured)**

| KPI | Target | Alert Threshold |
|-----|--------|-----------------|
| Health Score | 80+ sustained | Below 60 for 24+ hours |
| Cascade Success Rate (to merge) | 75% month 1, 90%+ month 3 | Below 80% in any 7-day window |
| Mean Cascade Completion Time (to last PR merged, 3-layer pointer-only) | Under 30 min | Over 60 min |
| PR-Open to Last-Merge Lag | Median under 2 hours | Median over 4 hours |
| Cascade Autonomy Rate | 70%+ at steady state | Below 50% |
| Cascade Initiation Frequency | Trending upward over first 3 months | Decreasing 30%+ month-over-month after month 1 |
| Drift Reduction Velocity | Measurable downward trend in out-of-date dependencies over 30-day window | Flat or increasing drift despite active cascades |
| Health Score Trajectory | Improving over 30-day windows | Static or declining despite cascade activity |

**Anti-Metrics (Must Stay Below Threshold)**

| Anti-Metric | Threshold | Response |
|-------------|-----------|----------|
| Cascade-induced regression rate | <2% | Root cause investigation; trust demotion on affected path |
| Abandoned cascade rate | <15% | Review cascade preview quality and cost estimation |
| Trust incidents | Zero tolerance | Unintended action user cannot immediately undo triggers post-mortem + 30-day go/no-go hold |
| Concurrent intervention rate | Track and minimize | External actors modifying cascade targets during operation = interaction model failure |
| Rollback completion time | Under 5 min for cascades up to 10 repos | Investigate API call optimization and parallelization |

**Measurement Infrastructure (MVP Sprint 1)**

Local structured telemetry as first-class component:
- Opt-in consent on first run
- Structured JSON events to `.constellation/telemetry/` directory
- Event schema: workspace_initialized, cascade_started, cascade_completed, cascade_failed, manual_intervention_required, command_outcome (with zero-config flag, success/failure, error category)
- SQLite logging of all command outcomes
- Per-command metrics split: init success rate, status success rate, cascade success rate (not aggregated)

## Product Scope

### MVP - Minimum Viable Product

The MVP is a **CLI-only Rust application** validating three hypotheses: the cascade lifecycle engine is the product, zero-config discovery eliminates adoption barriers, and polyrepo health visibility creates immediate value.

**Development Milestones:**

- **Week 4 — User Validation Gate:** Ship `constellation init` and `constellation status` to 3 real users with real polyrepos. Gate cascade investment on positive signal.
- **Week 8 — Milestone 1 (Data Layer):** Graph engine, auto-discovery, GitHub client, SQLite cache, telemetry infrastructure, failure mode registry, synthetic test workspace.
- **Week 16 — Milestone 2 (Cascade Engine):** Cascade lifecycle (v1.0 scope), all CLI commands, pre-flight checks.

**Must Have (ships broken without these):**

1. **Cascade Lifecycle Engine (v1.0 — Happy Path)** — Detection, impact analysis, preview with confirmation-required manifest, branch creation, pointer bump, PR creation with full cascade context, merge sequencing. Foreground CLI execution with SQLite state persistence. Every step idempotent and resumable. Compensation log for rollback of completed steps.
2. **Dependency Graph Engine** — DAG construction from `.gitmodules` + config, topological sorting, blast radius computation, drift detection, cycle detection.
3. **Auto-Discovery & Zero-Config Init** — `constellation init` scans workspace, discovers repos, generates `constellation.toml`. Non-interactive. Produces confirmation-required manifest (zero false positives). Trust signal summary: shows discovered repos, skipped repos with reasons, prompt to correct before proceeding.
4. **CLI Interface** — Implements the canonical 12-command MVP surface defined in **Command Architecture** (`init`, `status`, `graph`, `cascade plan`, `cascade apply`, `cascade resume`, `history`, `diff`, `doctor`, `config`, `completion`, `version`). Onboarding breadcrumbs and structured error messages follow what happened, what's affected, and what to do next.
5. **GitHub Integration** — Octocrab client with auth (OS keychain), rate limiting, exponential backoff. Governance pre-flight: detect branch protection rules, CODEOWNERS, Renovate/Dependabot/Mergify presence.
6. **SQLite Cache** — WAL mode, cascade state persistence at every transition, compensation log, repo state caching, event instrumentation.
7. **Local Telemetry Infrastructure** — Opt-in structured events, command outcome logging, per-command success rate tracking. Sprint 1 deliverable.
8. **Failure Mode Registry** — Enumerated P0 failure modes with expected behaviors and verifying tests. Sprint 1 deliverable; blocks cascade stories.
9. **Synthetic Multi-Repo Test Workspace** — Integration test infrastructure for cascade and state machine validation. Sprint 1 deliverable; all cascade stories run against it.

**v1.1 Cascade Hardening (Post-MVP, Pre-Phase 2):**
- CI monitoring during cascade execution
- Automated rollback on irrecoverable failure
- Conflict detection (active cascades touching same repos)
- Completion verification (all repos pointing to expected commits)
- Track record surfacing (path history for trust foundation)

**Should Have (MVP is weaker but viable without):**

10. **Bill of Repos** — Point-in-time polyrepo state snapshot, JSON export. CLI table stakes.
11. **Operation History** — `constellation history` reading from SQLite cascade records. CLI table stakes.
12. **Batch Promotion** — `constellation promote [--all]` for dependency-ordered cascade of drifted repos.
13. **Pre-flight Checklists** — Extended validation: CI green, no merge conflicts, token permissions valid.

**Deferred to v1.1:**
- Health Score (composite metric — needs real usage data to calibrate weights)
- Cascade Cost Estimation (needs historical data to be meaningful)

**Brownfield Refactor (Named Task in Timeline):**
The pivot from Tauri desktop to CLI-first invalidates ~30-40% of existing tests and the IPC layer. This must appear as a named milestone task in the timeline, not invisible background debt. Estimated impact: 1-2 weeks of refactoring existing Rust code into library-first architecture.

### Growth Features (Post-MVP)

**Phase 2: Service-First Architecture (Months 5-7)**
- Persistent Rust daemon with always-on monitoring
- Tauri desktop dashboard / Mission Control UI
- Webhook-based real-time event detection
- MCP server with core tools (`constellation_status`, `constellation_cascade`, `constellation_approve`)
- Cascade holding patterns with automatic resume
- Strict merge order enforcement

**Phase 3: AI Agent Orchestration + Basic Trust (Months 8-11)**
- AI-dispatched code fixes for breaking changes
- Atomic task decomposition and cross-repo context injection
- Review comment to fix task translation
- Verification loops for agent outputs
- Basic trust model (Level 0 + Level 1)

### Vision (Future)

**Phase 4: Full Trust Model + Mission Control (Months 12-15)**
- 4-level graduated trust with per-path scoring, automatic demotion on failure
- Agent guardrails: scope constraints, diff budgets, API surface locks
- Human decision queue with structured notifications

**Phase 5+: Intelligence + Ecosystem (Months 16+)**
- Proactive blast radius forecasting and conflict prediction
- Pattern detection from cascade history
- External dependency monitoring (npm, crates, Docker)
- Implicit dependency discovery from code analysis
- Multi-provider support (GitLab, Bitbucket)

## User Journeys

> **Demo Narrative Arc:** Journeys are ordered to tell the product story progressively — start with Kai (lowest friction, proves zero-config), then Dana happy path (core value), then Dana failure (trust through recovery), then Priya (operational confidence), then Marcus (supervisory value), then Ravi (ecosystem reach), then Kai abandonment (honest boundary). This ordering serves both documentation and live demo scripting.

> **Error Taxonomy Prerequisite:** Journeys reference structured error messages following the pattern: *what happened → what's affected → what to do next*. An error taxonomy document (minimum 8 error categories covering auth, network, git state, config, cascade state, CI, rate limit, and permission errors) must be completed before sprint planning to ensure consistent error UX across all journeys.

### Journey 1: Kai's Solo Onboarding — Zero-Config to First Value

**Hypothesis:** A solo developer can go from `cargo install constellation` to seeing their polyrepo state in under 5 minutes with zero manual configuration.

**Validates:** Zero-config false negative rate (<20%), zero-config false positive rate (zero tolerance), time to first useful output (<5 min), init trust signal (100% show confirmation summary).

**Anxiety Moment:** *"Did it discover my repos correctly? Did it miss anything important?"*

**Opening Scene:** Kai Nakamura is a freelance developer managing 5 repos for a client project — a shared utility library, a REST API, a frontend app, a documentation site, and an infrastructure-as-code repo. It's Saturday afternoon. Kai just finished a breaking change to the shared library and is staring at the familiar dread: five repos to update, in the right order, tested individually, PRs created manually. Kai's RELEASING.md file is three months outdated. The bash script that bumps version pointers broke two releases ago on a non-trivial change and was never fixed.

Kai found Constellation on Hacker News an hour ago. The README claimed "zero-config polyrepo management." Kai is skeptical — tools that promise zero configuration usually mean "configuration we didn't document."

**Rising Action:** Kai installs Constellation and runs `constellation init` from the parent directory containing all 5 repos.

```
$ constellation init

Scanning workspace...
  Found 5 git repositories
  Analyzing dependency relationships...

Discovered Repositories:
  ✓ client-core        (foundation — 0 dependencies, 4 dependents)
  ✓ client-api         (depends on: client-core)
  ✓ client-frontend    (depends on: client-core, client-api)
  ✓ client-docs        (depends on: client-core)
  ✓ client-infra       (depends on: client-core)

Skipped:
  ⊘ .dotfiles/         (no git remote — local-only repo)
  ⊘ old-experiments/   (archived — no commits in 180+ days)

Dependency Graph: 3 layers, 0 cycles detected
Authentication: GitHub token found in system keychain ✓

Review this configuration? Saved to ./constellation.toml
  → Edit the file to correct any issues, then run `constellation status`
```

Kai scans the output. The 5 repos are correct. The skipped directories make sense — `.dotfiles` has no remote, `old-experiments` is abandoned. The dependency relationships match Kai's mental model: `client-core` is the foundation, everything depends on it. No false positives. Kai notes the one thing `init` cannot discover: `client-frontend` also has a runtime dependency on `client-api`'s OpenAPI schema file, which isn't captured in git submodules. Kai edits `constellation.toml` to add this implicit dependency — a 30-second fix.

Kai runs `constellation status`:

```
$ constellation status

Constellation Health: 62/100
  client-core        ✓ up to date
  client-api         ⚠ 2 days behind client-core (3 commits)
  client-frontend    ⚠ 2 days behind client-core, 5 days behind client-api
  client-docs        ✓ up to date
  client-infra       ⚠ 8 days behind client-core (1 breaking change detected)

Drift: 3 repos behind  |  Cascade needed: client-core → 4 downstream repos
  → Run `constellation cascade client-core` to resolve
```

Total time from install to this moment: 4 minutes. Kai thinks: "This is my RELEASING.md, but it's alive and it's right."

**Climax:** Kai runs `constellation cascade client-core`. Constellation computes the blast radius, shows a preview with 4 downstream repos and estimated CI time (qualified: "~25 min assuming typical CI durations for repos of this size; actual time depends on your CI configuration"), and asks for confirmation. Kai confirms. Constellation creates branches, bumps pointers, opens PRs with full cascade context in the descriptions, and runs through the dependency order. One repo needs a manual type signature adjustment that the AI agent flags rather than guessing. Kai makes the fix in 3 minutes. The cascade completes with all PRs ready for merge.

**Resolution:** What used to consume Kai's entire Saturday — the RELEASING.md lookup, the manual branch creation, the test-each-repo-individually dance — completed in 28 minutes with 8 minutes of Kai's active attention (qualified: for a 5-repo, 3-layer pointer-heavy cascade; more complex cascades with breaking changes will require more human interaction). Kai merges the PRs, publishes the release, and writes a blog post about the experience. Three other freelance developers try Constellation after reading it. The bottom-up adoption flywheel begins.

**Requirements Revealed:** Auto-discovery engine, `constellation.toml` generation, confirmation-required manifest, zero-config accuracy split (false positive zero tolerance / false negative <20%), implicit dependency manual override, `constellation status` with health score, `constellation cascade` with preview, structured PR descriptions, time-to-value under 5 minutes.

---

### Journey 2: Dana's First Cascade — Coordination Burden Eliminated

**Hypothesis:** A polyrepo developer managing 12 repos can complete a 3-layer pointer-only cascade in under 30 minutes (initiation to last PR merged) with per-story-specified human interactions, compared to the current 6-8 hour manual process.

**Validates:** Cascade completion time (<30 min to merge), human interactions per cascade (per-story specified), cross-repo state visibility latency (<3 sec).

**Anxiety Moment:** *"What if it creates wrong PRs in my repos? What if it breaks something I can't easily undo?"*

**Opening Scene:** Dana Chen is the polyrepo expert at a 40-person startup with 12 microservice repos. It's Tuesday morning — her least favorite day, because Tuesdays are cascade days. Yesterday she merged a security patch to the auth module in `compass-engine`. Now she needs to cascade the change through `compass-forge`, `compass-brand`, `compass-docs`, and 3 other downstream repos. Normally this means: create 6 branches, bump 6 pointers, open 6 PRs, wait for CI on each, resolve the one that inevitably conflicts with someone's in-progress work, and babysit the merge order because merging `compass-brand` before `compass-forge` will break the build.

Dana has been using Constellation for a week. She ran `constellation init` on day one, corrected two dependency relationships the auto-discovery missed (a runtime config dependency and a test fixture shared via symlink), and has been checking `constellation status` each morning. Today she's running her first real cascade.

**Rising Action:** Dana runs the cascade:

```
$ constellation cascade compass-engine

Cascade Plan: compass-engine security patch (v2.4.1)
  Layer 1: compass-forge, compass-auth-client     (parallel)
  Layer 2: compass-brand, compass-docs             (after layer 1)
  Layer 3: compass-integration-tests               (after layer 2)

  Total: 5 downstream repos, 5 PRs
  Estimated: ~45 min CI time, 2 likely human decisions
  Change type: pointer-only bumps (no code changes expected)

  Pre-flight checks:
    ✓ All target repos: CI green on main
    ✓ No active cascades touching these repos
    ✓ Branch protection rules compatible
    ⚠ compass-forge: Renovate bot has an open PR — no conflict detected

Proceed? [y/N]
```

Dana reviews the plan. The layer ordering matches her mental model. The pre-flight caught the Renovate PR on `compass-forge` — no conflict, but good to know. She types `y`.

Constellation creates branches in dependency order, bumps the git submodule pointers, and opens PRs. Each PR description includes: what triggered the cascade, what changed, where this PR sits in the cascade chain, and a collapsible section with full cascade context. CI starts running.

**Climax:** 20 minutes in, 3 of 5 PRs are green and auto-merged (Level 2 trust — pointer-only bumps on proven paths). One PR needs Dana's attention: `compass-brand` has a test that imports a type that was renamed in the security patch. Constellation caught this during the cascade, flagged it, and presents the specific error with context:

```
Cascade holding: compass-brand
  What: Test `auth_flow_test.rs` references `AuthError::Expired` (renamed to `AuthError::TokenExpired`)
  Why: Security patch renamed error variant for clarity
  What to do: Update test to use new variant name, or override to keep old name

  → Fix and run `constellation cascade resume`
```

Dana fixes the one-line rename, runs `constellation cascade resume`. The cascade picks up where it left off — no re-running the steps that already completed. The final PR merges 8 minutes later.

**Resolution:** Total elapsed: 34 minutes (qualified: pointer-heavy cascade with one code-level fix; fully pointer-only cascades on proven paths complete faster). Dana's active time: 12 minutes — reviewing the plan, fixing the one test, approving the final merge. What used to consume her entire Tuesday is done before the 10am standup. She checks `constellation status`:

```
$ constellation status

Constellation Health: 87/100 (+6 from yesterday)
  All repos in sync ✓
  Last cascade: compass-engine v2.4.1 — completed 3 min ago
  0 drift detected
```

Marcus notices the cascade completed in his GitHub notifications. He says nothing — because nothing went wrong. That silence is the product working.

**Requirements Revealed:** Cascade plan preview with cost estimation, layer-ordered execution, pre-flight checks (CI state, active cascades, branch protection, bot PR detection), auto-merge on trusted paths, holding pattern with structured error context, `cascade resume` from last committed state, PR template with cascade chain context, merge sequencing.

---

### Journey 3: Dana's Cascade Failure — Trust Through Recovery

**Hypothesis:** When a cascade fails mid-execution, the system surfaces enough context for diagnosis within 10 minutes using built-in tooling, leaves zero unacknowledged partial states, and enables clean recovery via `constellation cascade resume` with GitHub state reconciliation.

**Validates:** Mean time to diagnose failed cascade (<10 min), zero unacknowledged partial states, idempotent cascade steps, compensation log for rollback.

**Anxiety Moment:** *"Something went wrong — is my repo in a broken state? Can I trust what it tells me about what happened?"*

**Opening Scene:** It's Thursday. Dana triggers a cascade for a more complex change — a shared type definition update in `compass-engine` that requires code changes (not just pointer bumps) in 3 downstream repos. This is the kind of cascade that, before Constellation, took a full day and usually involved at least one Slack fire drill.

**Rising Action:** The cascade plan shows 4 downstream repos, 2 likely human decisions, and an amber pre-flight warning: `compass-forge` has an open PR from another developer that touches the same module. Dana reviews the warning, confirms the changes don't overlap, and proceeds.

Layer 1 completes cleanly — `compass-forge` and `compass-auth-client` both pass CI with the updated type definition. But at Layer 2, the cascade hits a real problem: `compass-brand`'s CI fails. Not a flaky test — a genuine incompatibility. The shared type's new field is required, but `compass-brand`'s deserialization logic treats it as optional. This is a real bug that Constellation correctly surfaced.

Then, mid-cascade, Dana's laptop loses network connectivity for 30 seconds. The GitHub API call to create the Layer 3 branch times out.

**Climax:** Dana's terminal shows:

```
Cascade ERROR: compass-engine type update
  Layer 1: compass-forge ✓ merged, compass-auth-client ✓ merged
  Layer 2: compass-brand ✗ CI failed (see below), compass-docs ✓ merged
  Layer 3: compass-integration-tests ⊘ not started (blocked by layer 2)

  compass-brand failure:
    What: Deserialization test fails — field `session_id` expected optional, now required
    Where: tests/api_response_test.rs:47
    Why: compass-engine v2.5.0 made `session_id` required
    Impact: compass-brand PR #312 cannot merge until fixed
    What to do:
      Option A: Fix compass-brand deserialization and resume
      Option B: Roll back cascade to pre-cascade state

  Network interruption detected during Layer 3 branch creation.
  State reconciliation will verify GitHub state on resume.

  Cascade state saved. Run `constellation cascade resume` after fixing, or
  `constellation cascade rollback` to undo completed steps.
```

Every step that completed is recorded in the compensation log. The two repos that merged successfully (Layer 1) are tracked. The network interruption is acknowledged — not hidden. Dana checks the cascade state directly in SQLite using standard tooling (`sqlite3 .constellation/state.db "SELECT * FROM cascade_steps WHERE cascade_id = 'current'"`) and confirms: the state matches what Constellation reported. No hidden partial states.

Dana fixes the deserialization in `compass-brand` (a 5-line change), commits it to the cascade branch, and runs `constellation cascade resume`. Constellation reconciles against GitHub's actual state first — verifying that the branches and PRs it created still exist and haven't been modified by anyone else during the interruption. The reconciliation confirms everything is consistent. The cascade resumes from `compass-brand` CI re-run, passes, merges, and proceeds to Layer 3.

**Resolution:** Total time from failure to cascade completion: 18 minutes, of which 8 minutes were Dana writing the fix. The failure surfaced a real bug (the optional/required mismatch) that would have caused a production issue if merged manually without testing. Dana thinks: "Constellation didn't just recover from the failure — it caught a bug I would have missed."

She runs `constellation history` to see the full record:

```
$ constellation history --last 1

Cascade #14: compass-engine type update (v2.5.0)
  Started:   Thu 10:23  |  Completed: Thu 10:54  |  Duration: 31 min
  Status:    completed (with recovery)
  Repos:     5 targeted, 5 completed
  Decisions: 1 human fix (compass-brand deserialization)
  Issues:    1 CI failure (resolved), 1 network interruption (recovered)
  Rollback:  not needed — all steps completed
```

**Requirements Revealed:** Compensation log with rollback capability, GitHub state reconciliation on resume, structured error messages (what/where/why/impact/what-to-do), cascade state queryable via standard SQLite tooling, `cascade resume` with idempotent re-entry, `cascade rollback` for undo, `constellation history` with full cascade record, network interruption handling, concurrent workspace activity detection (checking if someone else modified cascade targets during interruption).

---

### Journey 4: Priya's Operational Validation — Confidence Before Deployment

**Hypothesis:** A DevOps/platform engineer can install, configure, and validate Constellation against a sandbox environment in under 30 minutes, with full visibility into security model, resource footprint, and failure modes.

**Validates:** Install + configure time (<30 min), failure mode coverage (all P0 modes documented and tested), state inspectability without running Constellation.

**Anxiety Moment:** *"What GitHub scopes does this need? Where are tokens stored? What happens when this breaks at 2am?"*

**Opening Scene:** Priya Sharma manages CI/CD infrastructure for a 60-person engineering org with 40+ repos. Marcus forwarded her the Constellation link three days ago with "Can you evaluate this?" Priya has seen developer tools come and go. Most promise automation and deliver configuration headaches. Her evaluation criteria: What happens when this breaks? Who maintains it when the champion leaves? What's the blast radius of a misconfiguration?

**Rising Action:** Priya starts with the security model. She reads the docs and confirms: GitHub tokens stored in OS keychain (not config files, not environment variables at rest), minimum required OAuth scopes documented explicitly (`repo`, `read:org` — she verifies no admin scopes requested), all API calls over HTTPS, rate limiting with exponential backoff built in.

She installs Constellation on her test machine and runs `constellation init` against a sandbox workspace — 5 non-production repos she maintains for exactly this kind of evaluation. The init output shows discovered repos, skipped repos with reasons, and the authentication status:

```
$ constellation init

Authentication: GitHub token found in system keychain ✓
  Scopes: repo, read:org
  Rate limit: 4,847 / 5,000 remaining (resets in 42 min)
```

Priya notes the explicit rate limit display — she can see exactly how much API budget Constellation will consume. She configures `constellation.toml` with conservative settings: no auto-merge (all cascades require human approval), cascade scheduling window (weekdays 9am-5pm only), and repo tiers (sandbox repos classified as "experimental" — lowest trust level).

**Climax:** Priya runs a test cascade against the sandbox repos. It completes cleanly. Then she tests failure modes deliberately:

She kills the Constellation process mid-cascade. Restarts it. `constellation cascade resume` picks up from the last persisted state — no corruption, no orphaned branches. She checks the SQLite database directly: `cascade_steps` table shows each step with status, the `compensation_log` table shows the undo operations available for completed steps. The schema is normalized — no JSON blobs, every field queryable.

She simulates a rate limit by configuring a very low threshold. Constellation degrades gracefully — switches to cached data for `status` commands, queues write operations, and surfaces a clear warning:

```
⚠ GitHub API rate limit approaching (50 remaining)
  Status: using cached data (2 min old)
  Cascades: queued until rate limit resets (38 min)
  → No operations will fail. Cached data may be slightly stale.
```

She checks the failure mode registry in the docs — every P0 failure mode has a documented expected behavior and a test that verifies it. She runs the test suite herself: all green.

**Resolution:** 25 minutes from first install to validated sandbox. Priya's evaluation notes:
- Security model: acceptable (keychain storage, minimum scopes, no admin access)
- Failure recovery: verified (process crash, rate limit, network interruption)
- State inspectability: excellent (standard SQLite, normalized schema, queryable without Constellation running)
- Resource footprint: minimal (single binary, SQLite file, no background daemon in MVP)
- Blast radius of misconfiguration: bounded (confirmation-required for all cascades, compensation log enables rollback)

She tells Marcus: "I'm comfortable with this for the sandbox. Let me run it for two weeks before we point it at production repos." That cautious approval is exactly the signal Constellation needs from Priya's persona.

**Requirements Revealed:** OS keychain token storage with explicit scope display, rate limit visibility, configurable cascade windows, repo tier configuration, process crash recovery, SQLite state inspectability with normalized schema (cascade_steps + compensation_log tables), failure mode registry with tests, graceful degradation under rate limiting, conservative default configuration.

---

### Journey 5: Marcus's MVP-Era Health Review — Supervisory Visibility via CLI

**Hypothesis:** An engineering lead can get a complete picture of polyrepo health from the CLI in under 3 seconds, with enough detail to report in sprint retrospectives and defend architectural decisions to leadership — without requiring the Phase 2 dashboard.

**Validates:** Cross-repo state visibility latency (<3 sec), cascade completion metrics, health score trajectory.

**Anxiety Moment:** *"Can I trust these numbers enough to present to leadership? Are they machine-measured or just estimates?"*

**Opening Scene:** Marcus Rivera is the engineering lead overseeing 15 developers and 25 repos. It's Friday afternoon — sprint retrospective in 30 minutes. Before Constellation, he would have spent 20 minutes piecing together polyrepo state from GitHub notifications, Slack threads, and asking Dana. Now he has 3 minutes.

**Rising Action:** Marcus runs the status command:

```
$ constellation status --summary

Constellation Health: 84/100 (+5 this sprint)

This Sprint:
  Cascades completed:  7  (5 autonomous, 2 with human decisions)
  Cascade success rate: 100%
  Avg completion time:  34 min (to last PR merged)
  Human decisions:      4 total across 7 cascades
  Rollbacks:            0

Repo State:
  In sync:     22 repos ✓
  Minor drift:  2 repos (< 24 hrs, auto-cascade scheduled)
  Major drift:  1 repo  (compass-legacy, excluded from cascades)

Last 30 Days:
  Health trend:  71 → 84 (+13)
  Cascade volume: 23 completed
  Autonomy rate:  74% (17/23 without human intervention)
```

Response time: 1.8 seconds (reading from SQLite cache with periodic GitHub sync). Every number is machine-measured — cascade times from operation timestamps, success rates from completion records, autonomy rate from human-decision event counts. No self-reported estimates.

Marcus copies the sprint summary into his retrospective notes. The numbers tell the story: health improved 13 points, cascade autonomy hit 74%, and the team completed 23 cascades that would have taken 23 × 6 hours = 138 hours manually. Even accounting for Constellation's 34-minute average, that's a dramatic reduction.

**Climax:** At the retrospective, a senior developer asks: "How do we know the autonomous cascades aren't introducing regressions?" Marcus checks:

```
$ constellation history --autonomous --last-30d

Autonomous Cascades (last 30 days): 17
  All pointer-only: 14
  With code changes: 3
  Post-merge CI failures: 0
  Regression reports: 0
  Trust demotions: 0
```

Zero regressions across 17 autonomous cascades. The data is there because every cascade outcome is recorded — not just success/failure, but the specific changes made and the CI results after merge. If a regression had occurred, the cascade history would trace it back to the exact change.

**Resolution:** Marcus presents the metrics in the quarterly leadership review. When the VP asks the annual question — "Should we switch to a monorepo?" — Marcus has an answer backed by data: "Polyrepo health is 84/100, coordination cost is down 80%, cascade success rate is 100% this sprint. The architecture is working." The VP moves on to the next agenda item.

Marcus's interaction with Constellation is entirely CLI-based in the MVP era. He misses having a visual dashboard for graph topology exploration, but `constellation status --summary` gives him everything he needs for day-to-day supervision. The Phase 2 dashboard will serve his spatial-pattern-recognition needs; for now, the CLI is sufficient.

**Requirements Revealed:** `constellation status --summary` with sprint-level metrics, machine-measured timestamps for all KPIs, health score with trend, autonomy rate tracking, `constellation history` with filtering (autonomous, date range), cascade-to-regression traceability, all metrics queryable from SQLite for export, response time <3 seconds from cached state.

---

### Journey 6: External Contributor Ravi — Cascade PR Legibility

**Hypothesis:** A developer who has never heard of Constellation can understand, review, and merge a cascade-generated PR without any Constellation-specific guidance, based solely on the PR description and diff.

**Validates:** Cascade PR legibility (merge rate by non-authors >70%), PR context completeness (every PR explains why/what/where in cascade chain).

**Anxiety Moment:** *"What is this automated PR? Is it safe to merge? Who or what created it?"*

**Opening Scene:** Ravi Kapoor contributes to Aisha's open-source component framework. He maintains the React adapter (`framework-react`), one of 12 repos in the ecosystem. He has never heard of Constellation. On Monday morning, he opens GitHub and sees a new PR in his repo from a branch named `cascade/core-v3.2.0/framework-react`.

**Rising Action:** Ravi opens the PR. The description follows a structured template:

```
## Cascade Update: core v3.2.0 → framework-react

**Why this PR exists:**
The core library (framework-core) released v3.2.0 with updated TypeScript
type definitions. This adapter depends on core and needs its pointer updated
to remain compatible.

**What changed:**
- Updated framework-core submodule pointer: v3.1.4 → v3.2.0
- No code changes required (pointer-only update)

**Where this sits in the cascade:**
  framework-core v3.2.0 (trigger)
  ├── framework-react ← YOU ARE HERE (2 of 8)
  ├── framework-vue
  ├── framework-svelte
  ├── framework-angular
  ├── framework-cli
  ├── framework-docs
  ├── framework-starter
  └── framework-testing

<details>
<summary>Cascade context (for maintainers)</summary>

Cascade ID: cascade-2026-02-17-core-v320
Triggered by: framework-core v3.2.0 merge (commit abc1234)
Managed by: Constellation (https://github.com/...)
All PRs in this cascade are independent and can be merged in any order.
This PR has no code changes — it is a safe pointer update.

</details>
```

Ravi doesn't need to know what Constellation is. The PR description tells him everything: why it exists (core updated), what changed (pointer bump, no code), and where it fits (2 of 8 in the cascade). The collapsible cascade context section is there for maintainers who want the full picture, but Ravi doesn't need it to make his merge decision.

**Climax:** Ravi checks the diff — one line changed in `.gitmodules`, pointing to the new core version. CI is green. He merges the PR. Total time: 90 seconds. He thinks: "That was the easiest upstream update I've ever done."

Later, he sees the other cascade PRs landing across the framework's repos. Each follows the same clear template. He asks Aisha in the project's Discord: "What's creating these cascade PRs? They're really well-structured." Aisha explains Constellation. Ravi bookmarks it for his own projects.

**Resolution:** The cascade PR served as both a functional update and a marketing touchpoint. Ravi was never confused, never needed Constellation-specific knowledge, and never felt like he was merging something opaque. The PR was self-contained and mergeable by anyone with repo access. This is how Constellation grows virally through open-source ecosystems — not through marketing, but through the quality of the PRs it creates.

**Requirements Revealed:** Structured PR template with why/what/where sections, collapsible cascade context, cascade position indicator ("2 of 8"), independence declaration ("can be merged in any order" for pointer-only), clear attribution (link to Constellation without requiring knowledge of it), diff that matches the description (no surprise changes).

---

### Journey 7: Kai's Abandonment — Honest Boundary

**Hypothesis:** When Constellation cannot serve a user's setup (unsupported Git host, no discoverable dependencies, incompatible repo structure), it fails fast with a clear explanation rather than silently degrading or producing misleading output.

**Validates:** Zero-config false positive rate (zero tolerance — Constellation must never claim to discover relationships that don't exist), init trust signal (user sees clear explanation of what can't be served).

**Anxiety Moment:** *"Why isn't this working? What am I doing wrong?"*

**Opening Scene:** Kai's friend Sam tries Constellation after reading Kai's blog post. Sam manages 4 repos — but they're hosted on a self-hosted GitLab instance, not GitHub. Sam also has one repo that uses a proprietary dependency management system with no `.gitmodules` or standard config files.

**Rising Action:** Sam runs `constellation init`:

```
$ constellation init

Scanning workspace...
  Found 4 git repositories

⚠ Constellation requires GitHub-hosted repositories (MVP limitation).
  Detected remotes:
    repo-alpha    → gitlab.internal.company.com  ✗ not supported
    repo-beta     → gitlab.internal.company.com  ✗ not supported
    repo-gamma    → gitlab.internal.company.com  ✗ not supported
    repo-delta    → github.com                   ✓ supported

  1 of 4 repos are on a supported host.
  Constellation cannot manage cross-repo cascades with only 1 repo.

What you can do:
  • If these repos move to GitHub, run `constellation init` again
  • Multi-provider support (GitLab, Bitbucket) is on the roadmap
  • Track progress: https://github.com/.../issues/42

No constellation.toml created. No changes made to your workspace.
```

Constellation did not create a config file. Did not claim to discover dependencies it can't actually manage. Did not produce a misleading health score for a single repo. It explained exactly what it found, why it can't help, what the user can do, and when the limitation might be resolved. Zero false positives. Zero partial setup that would confuse the user later.

**Resolution:** Sam is disappointed but not frustrated. The error was clear, immediate, and honest. Sam stars the GitHub issue tracking multi-provider support and moves on. When GitLab support ships in Phase 5, Sam will be among the first to try again — because the first experience, even though it was a rejection, was respectful of Sam's time and transparent about limitations.

**Requirements Revealed:** Explicit host validation during init, per-repo remote detection, clear "not supported" messaging with reason, no partial config generation when setup can't succeed, roadmap links for known limitations, graceful exit with zero side effects.

---

### Journey Requirements Summary

| Journey | Key Capabilities Revealed | Primary Validation |
|---------|--------------------------|-------------------|
| 1. Kai Onboarding | Auto-discovery, zero-config init, confirmation manifest, status display | Time to first value <5 min |
| 2. Dana Happy Path | Cascade plan/preview, pre-flight checks, layer execution, auto-merge on trust, structured PRs | Cascade time <30 min to merge |
| 3. Dana Failure | Compensation log, state reconciliation, resume from checkpoint, rollback, structured errors | Zero unacknowledged partial states |
| 4. Priya Validation | Keychain auth, rate limit visibility, sandbox mode, failure mode registry, SQLite inspectability | Install + validate <30 min |
| 5. Marcus Review | Status summary, machine-measured KPIs, history with filtering, health trend, autonomy rate | Status response <3 sec |
| 6. Ravi External | PR template with cascade context, position indicator, independence declaration, attribution | PR mergeable without Constellation knowledge |
| 7. Kai Abandonment | Host validation, graceful rejection, zero side effects, roadmap communication | Zero false positives on init |

**Cross-Cutting Requirements (from journey synthesis):**

- **Structured error messages** across all journeys follow: what happened → what's affected → what to do next
- **GitHub state reconciliation** on every `cascade resume` — verify branches/PRs match expected state before proceeding
- **Concurrent workspace detection** — warn when other actors (developers, bots) modify repos targeted by an active cascade
- **Authentication visibility** — display token source, scopes, and rate limit status at init and on demand
- **Compensation log as first-class artifact** — every cascade operation logged with undo capability, queryable via SQLite
- **Normalized SQLite schema** — `cascade_steps` and `compensation_log` as proper tables with indexed columns, not JSON blobs
- **Performance claims qualified** — all time estimates in documentation and output include conditions (repo count, change type, CI duration dependency)

## Domain-Specific Requirements

> **Domain:** `developer_tooling_devops` | **Complexity:** medium-high | **Regulatory:** None (no HIPAA, PCI-DSS, etc.) | **Primary constraint:** Developer trust — a tool with write access to production repos must earn and maintain trust through transparency, reversibility, and bounded automation.

### State Management

**GitHub as System of Record:**
All persistent state is categorized into three tiers, enforced through Rust's type system:

- **Authoritative state** (GitHub-owned): PR status, merge state, branch existence, protection rules, repository metadata. Must be re-fetched before every mutating operation. Never cached for write decisions.
- **Derived state** (Constellation-computed): Dependency graph topology, cascade ordering, drift calculations. Cacheable with configurable TTL (default: 60s for PR status, 30m for branch protection, 24h for repo metadata). Invalidated on config hash mismatch.
- **Local-only state** (Constellation-owned): User preferences, workspace configuration, operation history, compensation log, telemetry data. SQLite is the single source of truth.

**Plan-Apply Pattern:**
All write operations follow Terraform's plan-apply model: compute a change plan against fresh remote state, display a human-readable diff, require confirmation, then execute. Cascade plans are serializable to JSON for audit, piping, and programmatic consumption.

**Sync Status:**
Every repo has a sync status (`synced`, `out_of_sync`, `unknown`, `error`) surfaced in `constellation status`. Conditional requests (ETags, If-Modified-Since) used for all cacheable API calls to minimize rate limit consumption.

### Security Boundaries

**Config-as-Untrusted-Input:**
All fields in `constellation.toml` must be validated, sanitized, and bounded before use. Repository URLs normalized and verified against the authenticated user's GitHub identity. Reject any config entry referencing repositories outside the explicitly configured workspace. Branch names validated against strict character allowlists (reject `..`, `~`, `^`, `:`, `\`, `[`, control characters). Enforce length limits on all strings passed to GitHub API.

**Token Management:**
- PAT as primary auth method (MVP). GitHub App auth deferred to Phase 2.
- Token stored in OS keychain. Never in config files, environment variables at rest, or source code.
- Validate token scopes at startup. Warn if token has broader access than minimum required (`repo` for private repos, `public_repo` for public-only workspaces).
- Token must never appear in: log output, error messages, PR bodies, commit messages, branch names, SQLite records, or IPC messages. Global redaction filter on all output paths.

**Cascade Operation Limits:**
- Max repos per cascade: configurable, default 20
- Max graph depth: configurable, default 5
- Rate of write operations: max 1 PR creation per second
- Circuit breaker: halt cascade after 3 consecutive failures
- Cascade batch ceiling: configurable, default 10 PRs per execution
- Pre-cascade rate budget check: abort if insufficient API quota remaining

**Automated Content Attribution:**
Every PR, branch, and commit created by Constellation includes: tool name and version, initiating user, cascade ID, and automation marker. User-Agent header: `Constellation/<version> (repo-url)`.

### Failure Resilience

**Idempotent Cascade Steps:**
Every cascade step checks whether its artifact (branch, PR) already exists on GitHub before creating it. If found, adopt rather than recreate. This is the single most important resilience property.

**Two-Phase Compensation Log:**
Cascade steps transition: `PENDING` (before API call, includes intended artifact metadata) → `COMPLETED` (after confirmation, includes actual artifact IDs) → or `FAILED` (on error). On resume, `PENDING` steps verify against GitHub state before retrying. These checkpoint phases are internal persistence markers and are mapped to canonical user-facing lifecycle states: `pending`, `running`, `waiting`, `completed`, `failed`.

**Graph Cache Invalidation:**
Cache stores a content hash of all configuration inputs (`constellation.toml`, `.gitmodules`). On every read, hash compared to current files. On mismatch, cache invalidated and re-discovery forced before any operation.

**Cascade Singleton Lock:**
At most one cascade active per workspace. Enforced via advisory lock in SQLite. Concurrent attempts fail immediately with clear message identifying the active cascade.

**Error Classification:**
- Transient (retry with exponential backoff + jitter): 408, 429, 500, 502, 503, network timeout
- Permanent (halt immediately with actionable message): 401, 403-scope, 404, 422
- Never retry permanent errors.

**Signal-Safe Interruption:**
SIGINT/SIGTERM marks active cascade as `INTERRUPTED` in compensation log, ensures current step's transaction is either committed or rolled back atomically, then exits cleanly.

### Automation Boundary

**Three-Tier Model:**
- **Free** (no confirmation): All read operations, cache refreshes, graph computation, dry-run simulations
- **Confirmed** (explicit approval required): PR creation, PR merging, branch updates, any GitHub write. Batch operations (cascades) confirm the plan once, not per-sub-operation. `--yes` flag for CI scripting (per-invocation, never persistent; dry-run summary always prints)
- **Prohibited** (never automated): Force-push to protected branches, deletion of non-Constellation branches, branch protection modification, self-approval of PRs

**Confirmation Trait:**
```rust
#[async_trait]
pub(crate) trait ConfirmationProvider: Send + Sync {
    async fn confirm(&self, operation: &OperationPlan) -> Result<Confirmation>;
}
```
CLI implements as stdin prompts. Trait abstraction enables daemon (queue-based) and MCP (API-driven) implementations in future phases without refactoring.

### CI/CD Coexistence

**Write-Then-Observe:**
Constellation creates PRs and monitors their status through existing CI pipelines. Never bypasses required checks, merge queues, or review requirements. Never approves its own PRs.

**Machine-Readable PR Metadata:**
Every Constellation PR includes a hidden HTML comment with structured metadata: cascade ID, operation type, source context, creation timestamp, sequence number, total count. Enables other tools (and Constellation itself) to identify and reason about cascade PRs programmatically.

**Conflict Detection:**
Before opening a PR, check for existing open PRs (from Renovate, Dependabot, humans) that modify the same files. If overlap detected, surface the conflict to the user with actionable resolution options (rebase, close conflicting, abort).

**Configurable Concurrency:**
`max_concurrent_prs` setting (default: 3) prevents CI resource exhaustion. Sequential execution with minimum 1-second delay between write operations.

**Label Namespace:**
Constellation uses `constellation:*` label prefix. Workspace init detects potential collisions with existing label-based automation.

### Git Infrastructure Compliance

**Discovery at Init:**
Constellation inventories each repo's default branch, branch protection rules, required reviewers, merge strategy, CODEOWNERS, and commit signing requirements. Stored in workspace configuration. Refreshed before each cascade.

**Branch Naming:**
Configurable pattern with operation provenance: `constellation/<cascade-id>/<short-description>`. Enables cross-repo correlation via `constellation status`.

**`constellation doctor`:**
MVP command that audits workspace GitHub configuration and reports compatibility issues, unsupported branch protection patterns, missing permissions, and token scope validation before any destructive operation.

**Fail Fast:**
Constellation refuses to operate on repos with configurations it cannot safely handle (e.g., required commit signing without signing capability, unsupported merge queue configuration). Clear error with specific remediation.

### CLI UX Standards

**Output Modes:**
- `Human` (default): colored, progress bars, tables. Colors: green=success, yellow=warning, red=error, cyan=info.
- `Json` (`--json` flag): newline-delimited JSON, stable versioned schema. No color codes, no progress bars.
- `Quiet` (`-q`): minimal output for scripting.
- Verbosity: default, `-v` (verbose), `-vv` (debug/trace).

**Terminal Respect:**
Respect `NO_COLOR` environment variable, `--no-color` flag, `TERM=dumb`. Auto-detect TTY for progress bar suppression. Auto-detect CI environments (`CI`, `GITHUB_ACTIONS`, `GITLAB_CI`) and suppress interactive elements. Adapt output layout to terminal width.

**Exit Codes:**
| Code | Meaning |
|------|---------|
| 0 | Success |
| 1 | General failure |
| 2 | Usage / argument error |
| 3 | Configuration error |
| 4 | GitHub API error (auth, rate limit) |
| 5 | Cascade conflict (needs manual intervention) |

**Error Architecture:**
Error codes follow `CONST-XXX-NNN` format (subsystems: CFG, GIT, CSC, GRP). Implemented via `thiserror` for error types + `miette` for rich diagnostic rendering. Three-part pattern: what happened → specific context (repo, file, line, API response) → what to do next (specific command or documentation link). Error catalog as documentation artifact.

**Shell Completion:**
Generated for bash, zsh, fish, PowerShell via `clap`. Available via `constellation completions <shell>`.

### Configuration Conventions

**Default-Heavy with Override:**
A minimal `constellation.toml` listing only repositories is fully functional. Every setting has a sensible default. Configuration added only when control is needed.

**Structure:**
`[workspace]` (name, `schema_version`), `[[repositories]]` (array-of-tables), optional `[cascade]`, `[graph]`, `[github]` sections.

**Generated Config:**
`constellation init` produces annotated `constellation.toml` with inline comments explaining every section and key, with examples of valid values. The generated file is a teaching document.

**Schema Versioning:**
`schema_version` field (starting at 1) at top of config, decoupled from binary version. Newer binaries read older configs. Older binaries encountering newer configs fail with clear upgrade message. `constellation migrate` transforms configs between versions with reviewable diff. `constellation config validate` checks config without executing operations (suitable for CI).

**Config Discovery:**
Walk up directory tree to find `constellation.toml` (like git finds `.git`). Explicit `--workspace` flag for override.

**Validation:**
Config validated eagerly at startup. Reports ALL errors at once (`Vec<ConfigDiagnostic>`), not one at a time.

### Licensing & Compliance

- **License:** Apache 2.0 (patent protection for enterprise path). Rationale documented in ADR.
- **Dependency Enforcement:** `cargo-deny` in CI from Sprint 1. License allowlist: MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC, Zlib. New dependencies require `cargo-deny` pass before merge.
- **SBOM:** CycloneDX format generated for tagged releases.
- **Supply Chain:** Pin all dependency versions in lock files. `cargo audit` in CI on every PR. SECURITY.md with responsible disclosure process.

### Telemetry & Privacy

MVP includes **local-only, opt-in telemetry** for operational measurement and troubleshooting:
- Structured JSON events written to `.constellation/telemetry/` and mirrored to local SQLite for command outcomes.
- No network egress in MVP telemetry paths; no remote collection endpoints.
- Telemetry can be disabled globally; when enabled, payload schema is documented and reviewable.
- Sensitive data redaction is mandatory (tokens, secrets, credentials, and private content never logged).
- PRIVACY.md documents data categories, retention defaults, and disable controls.

### Ecosystem Positioning

**Category:** Polyrepo orchestration — managing dependency state and change propagation across multi-repository workspaces.

**Explicit Non-Goals:**
- Constellation does not update dependencies directly (use Renovate/Dependabot)
- Constellation does not manage monorepos (use Nx/Lerna/Turborepo)
- Constellation does not replace CI/CD (use GitHub Actions)
- Constellation does not replace per-repo automation tools

**Integration-First:**
`constellation.toml` supports declaring external tool integrations (e.g., "this repo uses Renovate; cascade after Renovate PRs merge"). Constellation orchestrates cross-repo workflows; it does not mutate individual repos' internals.

### Internal Architecture (Domain-Driven)

**Trait Boundaries:**
Core functionality organized behind internal traits with serializable inputs and outputs:
- `DependencyDiscoverer` — file-format-specific dependency parsing
- `CascadeStrategy` — topological, manual, or custom ordering
- `PrTemplateRenderer` — Tera/Handlebars variable substitution following GitHub conventions

These are `pub(crate)`, not public API. Designed for future WASM plugin exposure (Phase 4) without current plugin complexity.

**Workspace-Scoped Core:**
Every function receives explicit workspace context (token, configuration, cache handle). No global state, no ambient authority. Enables multi-workspace and multi-user scenarios in future phases without refactoring.

### Testing Strategy (Domain-Specific)

**Tier 0 — Property-Based Tests:**
Graph engine and cascade planner tested with `proptest` for invariants: valid topological ordering, no circular cascades, monotonic version propagation.

**Tier 1 — Unit Tests with Recorded Fixtures:**
GitHub client behind `GitHubClient` trait. Tests inject mock returning recorded responses (from real API calls via `wiremock`). 80% of coverage lives here.

**Tier 2 — Integration Tests:**
Dedicated `constellation-test-org` on GitHub. Nightly schedule (not per-PR). All artifacts tagged with test run ID and cleaned up automatically. Daily sweep of artifacts older than 24 hours.

**Tier 3 — Contract Tests:**
Validate API client assumptions about GitHub response schemas. Weekly schedule. Catches GitHub API schema changes before they cause production failures.

### Versioning & Backward Compatibility

**Semver Contract:**
Public API surface (breaking changes require major version bump): command names/arguments, flag behavior, exit codes, `--json` output schemas, `constellation.toml` schema, SQLite schema.

**Deprecation Policy:**
Deprecated features carry warnings for at least one minor version before removal. Warnings state: what is deprecated, removal version, and replacement. Show once per session, suppressible.

**SQLite Migrations:**
Embedded, numbered, idempotent migration files. Run automatically on startup. Failed migrations roll back cleanly with clear error. Support reading one major schema version behind current with deprecation warnings.

**Changelog:**
Curated, following Keep a Changelog format. Breaking changes prominently listed at top of each release entry.

## Innovation & Novel Patterns

> **Assessment:** Initial screening detected no traditional innovation signals (no new paradigm, no DSL, no AI features). However, 6 rounds of structured analysis (SCAMPER, Genre Mashup, First Principles, 3 expert panels) independently converged on genuine innovation opportunities hiding behind unexamined assumptions. Constellation's innovation is not in any single feature — it is in treating the polyrepo dependency graph as a **living, temporal, predictable system** rather than a static snapshot.

### Detected Innovation Areas

#### Innovation 1: Semantic Drift Intelligence

**Convergence:** 5 of 6 analysis rounds independently identified this.

Current tools report drift as a flat count: "7 commits behind." This is as useful as a speedometer that only reads "moving" or "stopped." Constellation computes a multi-dimensional **drift risk score** per dependency edge:

- **Breaking change probability:** Parse conventional commit messages in the delta. Any `feat!:` or `BREAKING CHANGE:` markers? Semver major bump?
- **Security signal:** Does the delta touch dependency lock files? Are any referenced CVEs present in advisory databases?
- **File-path risk heuristic:** Did upstream changes touch public API surface (`lib.rs`, `index.ts`, `**/api/**`) or only internal implementation?
- **Historical breakage correlation:** From past cascade outcomes stored in SQLite, has this dependency edge historically caused CI failures when bumped?
- **Time-weighted urgency:** Drift from 2 hours ago is less urgent than drift from 2 weeks ago. Decay function applied.
- **R0/Rt scoring** (epidemiology-inspired): Each repo has a reproduction number — how many downstream repos would be directly affected by a change. Track effective Rt (accounting for pinned/archived repos) over time to predict cascade complexity growth.

The drift overview becomes a **risk-ranked triage list**, not a staleness table. `constellation status` shows repos ordered by composite risk, not alphabetically. `constellation drift --details <repo>` breaks down the score components.

**Differentiation:** No existing tool does this. Renovate, Dependabot, and manual processes treat all dependency updates as equal priority.

#### Innovation 2: Persistent Workspace State (`constellation.lock`)

**Convergence:** 4 of 6 analysis rounds independently identified this.

A human-readable, version-controlled snapshot of verified workspace coherence — all repo versions, dependency relationships, and compatibility status in a single artifact:

```toml
# constellation.lock — auto-generated, do not edit manually
[state]
schema_version = 1
captured_at = "2026-02-18T14:30:00Z"
health_score = 84

[repos.auth-core]
ref = "v2.1.3"
sha = "abc1234def5678"
sync_status = "synced"

[repos.api-gateway]
ref = "v4.0.1"
sha = "def456abc7890"
sync_status = "synced"
depends_on = ["auth-core@v2.1.3"]

[repos.frontend]
ref = "v3.2.0"
sha = "fed321cba0987"
sync_status = "out_of_sync"
depends_on = ["api-gateway@v4.0.0"]  # behind by 1 patch
drift_score = 0.15
```

**Capabilities enabled:**
- **State diffing:** `constellation diff --state release-2026-q1` — compare current workspace against any historical state
- **Rollback:** `constellation checkout <state-name>` — restore all repos to a known-good configuration
- **CI gating:** Validate workspace coherence in CI pipelines; block deploys if coherence drops below threshold
- **Workspace bisect:** Binary search through state history to find when coherence broke
- **Team sharing:** Commit `constellation.lock` to a shared repo for team-wide state visibility

This is Constellation's equivalent of Terraform's state file — the artifact that transforms a CLI tool into an indispensable system of record.

**Differentiation:** No polyrepo tool maintains a persistent, diffable workspace state. This artifact class does not exist in current tooling.

#### Innovation 3: Content-Addressable Plan Integrity

**Convergence:** 2 of 6 rounds, but architecturally foundational.

Every cascade plan is BLAKE3-hashed against its complete input set (repo HEADs, dependency declarations, PR states, config hash). The plan carries its integrity proof:

```
Plan ID: csc-2026-02-18-001
Input hash: blake3:a7f3c2d1...
Valid: ✓ (inputs unchanged since plan was computed)

If inputs change between plan and apply:
⚠ Plan INVALIDATED — inputs changed since computation.
  Changed: api-gateway HEAD moved (was abc123, now def456)
  Re-run: constellation cascade plan
```

This closes the time-gap vulnerability in all plan-apply workflows. "Your plan from 3 hours ago is still accurate" is a confidence guarantee no other tool provides. Plans are memoizable: if inputs haven't changed, skip recomputation entirely.

**Differentiation:** Terraform has state drift detection but not content-addressed plan integrity. No polyrepo tool offers this guarantee.

#### Innovation 4: Speculative Cascade Evaluation

**Convergence:** 4 of 6 rounds independently identified this.

Before any merge occurs, answer "what if?" questions about the dependency graph:

```
$ constellation cascade plan --if-merged PR#47

SPECULATIVE PLAN (if api-gateway PR #47 merges):
  Cascade triggered: api-gateway@v4.1.0 → 4 downstream repos
  Predicted CI outcomes (based on historical patterns):
    frontend:        95% pass (12/12 historical successes on this edge)
    mobile-app:      87% pass (7/8, 1 flaky test last month)
    docs-site:       100% pass (pointer-only, no code coupling)
    legacy-admin:    62% pass (5/8, known test instability)

  Estimated lead time: 2h 40m (critical path: mobile-app CI + review)
  Conflict check: no overlapping open cascades
```

In sandbox mode (`--sandbox`), Constellation creates draft PRs on temporary branches, triggering real CI without committing to merge. The user reviews actual CI results, not predictions, then promotes from draft to real.

**Differentiation:** No tool predicts cascade outcomes before merge. No tool offers sandbox cascade execution via draft PRs. This transforms Constellation from reactive (managing what happened) to proactive (previewing what will happen).

#### Innovation 5: Adaptive Automation Boundaries

**Convergence:** 3 of 6 rounds independently identified this.

The three-tier automation boundary (Free/Confirmed/Prohibited) is currently static configuration. Adaptive boundaries self-tune based on observed cascade reliability:

- Track per-edge cascade outcomes: success, failure, rollback, human-intervention-required
- Compute confidence score per edge over a rolling window
- When confidence exceeds threshold (configurable, default: 95% over 20+ cascades), suggest promotion to higher automation tier
- When failures occur, suggest demotion

```
$ constellation suggest-promotions

AUTOMATION RECOMMENDATIONS (based on last 90 days):

  PROMOTE to auto-merge (high confidence):
    auth-core → api-gateway: 47 cascades, 0 failures, 0 rollbacks
    auth-core → user-service: 43 cascades, 0 failures

  DEMOTE to manual review (declining confidence):
    shared-types → legacy-admin: 12 cascades, 3 CI failures (25%)

  HOLD (insufficient data):
    api-gateway → mobile-app: 4 cascades (need 20+ for recommendation)

Run: constellation promote --edge auth-core api-gateway
```

The system earns trust through demonstrated success and loses trust through observed failures. Transparent, reversible, user-controlled — no black-box decisions.

**Differentiation:** No CI/CD or dependency tool offers self-tuning automation boundaries. This creates natural lock-in through accumulated reliability data.

#### Innovation 6: Zero-Config Dependency Discovery

**Convergence:** 3 of 6 rounds independently identified this.

Instead of requiring a manually authored `constellation.toml` to define the dependency graph, discover dependencies automatically from existing artifacts:

- **Package manifests:** `Cargo.toml`, `package.json`, `go.mod`, `pyproject.toml` — parse cross-repo references
- **Git submodules:** `.gitmodules` entries pointing to sibling repos
- **CI pipeline analysis:** GitHub Actions workflows with `uses:` referencing sibling repos, Docker images from sibling registries
- **Import analysis:** Source files importing packages published by sibling repos

```
$ constellation discover --org my-org

Scanning 23 repositories in my-org...

DISCOVERED DEPENDENCIES:
  auth-core ← api-gateway (via Cargo.toml dependency)
  auth-core ← user-service (via Cargo.toml dependency)
  shared-types ← api-gateway (via git submodule)
  shared-types ← frontend (via package.json @my-org/shared-types)
  infra-terraform ← api-gateway (via GitHub Actions workflow reference)

SUGGESTED constellation.toml generated: ./constellation.toml.suggested
  Review and rename to constellation.toml to activate.
```

The config file becomes an override/annotation layer, not the source of truth. This eliminates the primary adoption barrier and enables Constellation to work with near-zero setup for standard project structures.

**Differentiation:** No polyrepo tool auto-discovers cross-repo dependencies. Monorepo tools (Nx) do limited build-graph inference, but only within a single repository.

#### Innovation 7: Cascade Contract Testing

**Convergence:** 3 of 6 rounds independently identified this.

Define cross-repo interface contracts in `constellation.toml` and verify them before cascading:

```toml
[[contracts]]
provider = "auth-core"
consumer = "api-gateway"
type = "semver-compatible"
constraint = "^2.0.0"

[[contracts]]
provider = "shared-types"
consumer = "frontend"
type = "schema-compatible"
schema_path = "types/api.d.ts"
```

`constellation contract verify` validates that interface expectations between repositories are met before any cascade executes. Failed contracts block the cascade with a clear explanation of what broke and which repos are affected.

This bridges the gap between "versions match" and "interfaces are compatible" — turning the cascade from "optimistically bump and hope" into "verify compatibility, then bump."

**Differentiation:** Brings consumer-driven contract testing (a microservices pattern) into the polyrepo dependency management space. No existing tool does this.

### Market Context & Competitive Landscape

**Category gap:** The polyrepo management tooling space is nearly empty. Monorepo tools (Nx, Turborepo, Bazel, Rush) have massive ecosystems and investment. Polyrepo-side: meta (thin wrapper, abandoned), Lerna (monorepo-focused, minimal polyrepo support), homegrown scripts. The industry assumption is "if your repos need tooling, use a monorepo." This assumption is wrong for millions of developers.

**Category opportunity: "Workspace Coherence."** The problem Constellation solves is not "polyrepo management" (a feature description) but **workspace coherence** — maintaining consistency, compatibility, and coordination across distributed codebases. This reframing from utility to category creates positioning that is defensible and expandable.

**Competitive moats from innovation:**
- **Semantic drift intelligence** — requires accumulated historical data; value grows with usage
- **Adaptive automation boundaries** — confidence scores are earned over time; switching costs increase with trust history
- **Workspace state file** — becomes the team's system of record; deeply embedded in workflows
- **Zero-config discovery** — network effect through `constellation.toml` spreading through repos

**Timing advantage:** Microservices have been dominant for ~10 years. Polyrepo pain is mature and growing. No competitor is naming or owning this category. First-mover advantage is available.

### Validation Approach

**Tier 1 innovations (MVP) — validate through usage:**

| Innovation | Validation Signal | Minimum Viable Validation |
|---|---|---|
| Semantic drift scoring | Users report prioritizing high-score drift over low-score | Score distribution in test workspace matches intuitive priority |
| Workspace state file | Users commit `constellation.lock` to repos | State diff correctly identifies 100% of changes in test scenarios |
| Content-addressable plans | Users trust "plan still valid" signal | Plan invalidation correctly triggers on any input change (property tests) |

**Tier 2 innovations (post-MVP) — validate through design spikes:**

| Innovation | Validation Signal | Design Spike |
|---|---|---|
| Speculative cascade eval | Users run `--if-merged` before merging | Draft PR creation/cleanup cycle works reliably with GitHub API |
| Adaptive boundaries | Users accept promotion recommendations | Confidence scores stabilize after N cascades (statistical validation) |
| Zero-config discovery | Discovery matches manually-authored config | Precision/recall on 3 real-world polyrepo workspaces |
| Contract testing | Contracts catch real incompatibilities | Contract verification runs in <5s for workspace with 20 repos |

**Data collection from day one:** Even innovations that ship post-MVP require data collected during MVP usage. From Sprint 1, log: every cascade outcome (success/failure/rollback), per-edge historical results, drift measurements over time, plan computation inputs and hashes. This dataset is future product.

### Risk Mitigation

| Risk | Mitigation |
|---|---|
| Drift scoring is inaccurate or noisy | Start with 3 highest-signal dimensions only (semver analysis, file-path heuristic, time decay). Add dimensions incrementally based on correlation with actual cascade outcomes. Users can see score components and override. |
| Workspace state file becomes a merge conflict magnet | Generate only on explicit command (`constellation lock`), not automatically. Keep format simple, diff-friendly TOML. Document merge strategy. |
| Speculative evaluation creates abandoned draft PRs | Cleanup protocol: all sandbox artifacts tagged with TTL. `constellation cleanup --sandbox` removes stale drafts. Automatic cleanup on cascade completion or abort. |
| Adaptive boundaries recommend unsafe promotions | Conservative defaults: 95% success rate over 20+ cascades before any recommendation. Recommendations are suggestions, never auto-applied. Demotion triggers are faster (2 failures) than promotion thresholds. |
| Zero-config discovery produces false positives | Discovery produces `constellation.toml.suggested`, never overwrites existing config. Human review required. Clear provenance annotation: "discovered via Cargo.toml dep on auth-core@^2.0". |
| Innovation scope creeps MVP timeline | Tier 1 innovations (drift scoring, state file, plan integrity) are low incremental effort — they enhance existing features. Tier 2/3 deferred to post-MVP with clear boundaries. |
| "Workspace coherence" framing confuses users | Lead with concrete pain points ("are my repos in sync?"), not category language. Category positioning is for blog posts and documentation, not the CLI interface itself. |

## Developer Tool & CLI Specific Requirements

### Project-Type Overview

Constellation is a CLI-first developer tool — the command-line binary is the primary interface, with Tauri desktop and (future) web API as secondary consumers of the same Rust core. This section defines the technical requirements that make a developer tool succeed: command architecture, distribution strategy, ecosystem support, developer experience principles, and quality standards.

**Dual project-type classification:** Matches both `developer_tool` (language ecosystem support, documentation, extensibility) and `cli_tool` (command structure, output formats, shell integration). Requirements below cover both.

### Command Architecture

#### Canonical MVP Command Surface (12 Commands)

The MVP command surface is fixed at 12 top-level commands. This section is the single source of truth for command scope.

| Command | Purpose | Mutating | Flags |
|---|---|---|---|
| `init` | Create workspace config (narrated, progressive) | Yes | `--discover`, `--non-interactive` |
| `status` | Workspace overview + drift summary | No | `--format`, `--check`, `--verbose` |
| `graph` | Dependency graph visualization | No | `--format`, `--filter`, `--depth` |
| `cascade plan` | Compute cascade propagation plan | No | `--if-merged <PR>`, `--format` |
| `cascade apply` | Execute approved cascade plan | Yes | `--dry-run`, `--plan-id` |
| `cascade resume` | Resume failed cascade from last checkpoint | Yes | `--plan-id` |
| `history` | Query historical cascade operations | No | `--from`, `--to`, `--state`, `--format` |
| `diff` | Compare workspace states | No | `--state`, `--format` |
| `doctor` | Diagnostic checks (config, auth, connectivity) | No | `--fix` |
| `config` | View/edit configuration | Varies | `show`, `set`, `path` |
| `completion` | Generate shell completions | No | `--shell bash\|zsh\|fish\|powershell` |
| `version` | Version and build info | No | `--format` |

**Merged:** `drift` into `status` (drift is workspace status). `config validate` into `doctor` (validation is diagnostics).
**Removed:** `self-update` (OS package managers handle updates better than self-modifying binaries).

#### Command Design Principles

- **Flat with categorized help:** No subcommand nesting beyond one level (e.g., `cascade plan`, not `workspace cascade plan create`). Help output groups commands by purpose.
- **`--check` flag pattern:** Detection commands (`status`, `history`, `diff`) accept `--check` to return non-zero exit code when issues found — designed for CI gates.
- **`--dry-run` on all mutations:** `cascade apply`, `init`, and `config set` support `--dry-run` showing exactly what would change without executing.
- **`--format` everywhere:** Every command that produces output supports `--format json|table|plain` (default: `table` for TTY, `plain` for pipes).
- **Bare command contextual help:** Running `constellation` with no arguments detects workspace state and shows contextual guidance (no config → suggest `init`; healthy workspace → show `status` summary; drift detected → highlight drift count).

#### Exit Code Contract

| Code | Meaning | Usage |
|---|---|---|
| 0 | Success, no issues | Normal completion |
| 1 | General error | Unrecoverable failure |
| 2 | Usage error | Invalid arguments, missing required flags |
| 3 | Configuration error | Invalid/missing `constellation.toml` |
| 4 | Authentication error | Invalid/expired GitHub token |
| 5 | Network error | GitHub API unreachable, rate limited |
| 6 | Conflict | Plan invalidated, concurrent modification |
| 10 | Check failed | `--check` mode: issues detected (drift, validation failures) |

Exit codes are part of the public API semver contract.

### Output Architecture

#### JSON Output Envelope

All `--format json` output wrapped in a versioned envelope:

```json
{
  "version": 1,
  "command": "status",
  "timestamp": "2026-02-18T15:30:00Z",
  "data": { ... },
  "warnings": []
}
```

- `version` field enables schema evolution without breaking consumers
- `warnings` array surfaces non-fatal issues (deprecated flags, stale cache) in machine-readable form
- Schema version bumps require major version bump of the CLI binary

#### Output Format Principles

- **Scanability over density:** One concept per line. Newspaper test — most important info first, details below.
- **Consistent color system:** Red = error/blocking, yellow = warning/attention, green = healthy/success, cyan = informational. Disabled when `NO_COLOR` env var set or output is piped.
- **`--verbose` / `--quiet` tiers:** Quiet = result only. Normal = result + summary. Verbose = result + summary + details + timing.

### Crate Architecture

Four Rust crates with strict dependency direction:

```
constellation-core     (no async, no I/O — pure logic)
    ↑
constellation-github   (async, reqwest — GitHub API client)
    ↑
constellation-cli      (clap + tokio — CLI binary)
    ↑
constellation-tauri    (tauri — desktop shell)
```

- **`constellation-core`:** Graph engine, drift scoring, cascade planning, state management, config parsing. Zero async dependencies. Testable without network. This is the reusable brain.
- **`constellation-github`:** GitHub API client behind `GitHubClient` trait. Async via reqwest + tokio. Handles auth, rate limiting, pagination, caching. Mockable at trait boundary.
- **`constellation-cli`:** CLI argument parsing (clap), async runtime (tokio), output formatting, error rendering. Thin orchestration layer calling core + github.
- **`constellation-tauri`:** Tauri IPC command handlers wrapping CLI logic. Desktop-specific concerns (system tray, window management, notifications).

### Configuration Precedence

Four-level configuration with clear override semantics:

```
CLI flags           (highest priority — explicit user intent)
  ↓
Environment vars    (CONSTELLATION_* prefix)
  ↓
Workspace config    (constellation.toml in workspace root)
  ↓
User config         (~/.config/constellation/config.toml)
```

- Walk-up discovery for `constellation.toml`: search current directory upward until found
- `constellation config show --resolved` displays merged configuration with source annotations
- `constellation config path` shows which files are active

### Error Model

Three-layer error architecture:

- **Layer 1 — Domain errors:** `thiserror` enums in `constellation-core`. Strongly typed, matchable, testable. E.g., `GraphError::CyclicDependency { repos: Vec<String> }`.
- **Layer 2 — Application errors:** `anyhow` context wrapping in CLI/Tauri layers. Adds contextual information ("while computing cascade for workspace at /path").
- **Layer 3 — Rendered errors:** User-facing error messages following the conversation pattern:

```
Error: Authentication failed for GitHub API

  Why: Your token lacks the 'repo' scope required for private repository access.

  Fix: Generate a new token at https://github.com/settings/tokens
       Required scopes: repo, read:org
       Then run: constellation config set github.token <token>
```

Every error message answers three questions: **What happened? Why? What to do next.**

### Language Ecosystem Support

#### Parser Priority Matrix

Based on weighted scoring across adoption, parse complexity, and cross-repo signal value:

| Tier | Ecosystem | File | Parser Priority |
|---|---|---|---|
| 1 (MVP) | Rust | `Cargo.toml` | Highest — native ecosystem, rich dependency metadata |
| 1 (MVP) | Node.js | `package.json` | Highest — massive adoption, clear dependency fields |
| 2 (Fast-follow) | Go | `go.mod` | High — growing ecosystem, clean dependency format |
| 2 (Fast-follow) | Git | `.gitmodules` | High — language-agnostic, direct repo references |
| 3 (Demand-driven) | Python | `pyproject.toml` | Medium — fragmented ecosystem (pip, poetry, hatch) |
| 3 (Demand-driven) | Docker | `Dockerfile` | Medium — image references, not direct code deps |
| 4 (Community) | Terraform | `*.tf` | Lower — infrastructure, different dependency model |

**Manual override:** `constellation.toml` always supports declaring dependencies that parsers can't detect. Auto-discovery augments config; it never replaces it.

### Installation & Distribution

#### Primary: curl Installer Script

```bash
curl -fsSL https://install.constellation.dev | sh
```

- Detects OS + architecture automatically
- Verifies binary signature before installation
- Supports `CONSTELLATION_INSTALL_DIR` override
- Non-interactive by default; `--interactive` for guided setup
- Idempotent: safe to re-run for updates

#### Secondary Distribution Channels

| Channel | Priority | Notes |
|---|---|---|
| GitHub Releases | P0 | Signed binaries for all 5 targets. Source of truth. |
| Homebrew tap | P1 | `brew install constellation-dev/tap/constellation` |
| Cargo install | P1 | `cargo install constellation-cli` — for Rust developers |
| Docker image | P2 | `ghcr.io/constellation-dev/constellation` — for CI pipelines |
| Nix flake | P3 | Community-maintained |

#### Build Targets

| Target | Triple | Notes |
|---|---|---|
| Linux x86_64 (musl) | `x86_64-unknown-linux-musl` | Static binary, maximum portability |
| Linux x86_64 (gnu) | `x86_64-unknown-linux-gnu` | Dynamic linking for glibc systems |
| macOS ARM | `aarch64-apple-darwin` | Apple Silicon primary |
| macOS Intel | `x86_64-apple-darwin` | Intel compatibility |
| Windows | `x86_64-pc-windows-msvc` | MSVC toolchain |

- macOS and Windows binaries code-signed
- Binary size target: <20MB, enforced in CI (`panic=abort`, LTO, symbol stripping)
- Universal macOS binary (`lipo`) considered for P2

### Documentation Strategy

#### Documentation Rings Model

- **Ring 0 — CLI itself:** `--help` on every command is the primary docs surface. Comprehensive, example-rich, contextual.
- **Ring 1 — Built-in topics:** `constellation help <topic>` for conceptual guides (e.g., `constellation help cascade`, `constellation help config`). Ships inside the binary.
- **Ring 2 — mdBook:** In-repo documentation at `docs/` built with mdBook. Getting started guide, configuration reference, architecture overview.
- **Ring 3 — README:** Repository README as landing page. Quick start, feature overview, links to deeper docs.
- **Ring 4 — Blog/changelog:** Release notes, migration guides, deep-dive posts.

**Key principle:** Documentation lives as close to the code as possible. CLI help > embedded topics > mdBook > external sites.

### Developer Experience Principles

1. **First five minutes are sacred.** `constellation init` works on the first try, discovers dependencies automatically, shows results immediately.
2. **CLI is the primary documentation surface.** If it's not in `--help`, it doesn't exist for most users.
3. **Errors are conversations, not codes.** Every error explains what, why, and how to fix.
4. **Dry-run everything.** No mutation without preview. Trust is earned by showing intent before acting.
5. **Progressive disclosure.** Show summary first, details on request. Simple commands for common tasks, flags for power users.
6. **Scriptability is a feature.** JSON output, meaningful exit codes, `--check` mode, stdin/stdout piping. CI pipelines are first-class users.
7. **Offline-capable core.** Graph computation, config validation, state diffing work without network. GitHub features degrade gracefully.
8. **Zero-config viable, full-config powerful.** Auto-discovery provides a working baseline. `constellation.toml` is for overrides and advanced configuration.
9. **Predictable defaults.** TTY gets color + tables. Pipes get plain text. `NO_COLOR` respected. `--format` overrides everything.
10. **Doctor before debug.** `constellation doctor` is the first troubleshooting step. Checks config, auth, network, cache, and version compatibility.

### Implementation Considerations

#### Shell Completion

Generate completions for bash, zsh, fish, and PowerShell via `constellation completion --shell <shell>`. Include dynamic completion for repo names and config keys where feasible.

#### Cache Strategy

- SQLite database at `.constellation/cache.db` (workspace-local)
- WAL mode for concurrent reads during background writes
- TTL-based invalidation: API responses cached with per-endpoint TTL (repo metadata: 5min, PR status: 1min, rate limits: real-time)
- `constellation doctor` reports cache health and size
- `constellation config set cache.ttl <seconds>` for user override

#### Release Cadence

- 2-week release cadence for minor versions
- Patch releases as needed for critical fixes
- Changelog generated via `git-cliff` from conventional commits
- Pre-release channel: `constellation-nightly` for early adopters

#### Cross-Platform Testing

- **Per-PR:** Linux (musl) unit + integration tests
- **Nightly:** Full 5-target build matrix with platform-specific tests
- **Pre-release:** Golden-file snapshot tests for CLI output across all targets, ensuring consistent formatting

#### Quality Standards (Prioritized)

**P0 — Ship Blockers:**
- All commands produce correct `--format json` output matching documented envelope schema
- Exit codes match documented contract for all error conditions
- `--dry-run` accurately previews all mutations without side effects
- Binary size < 20MB on all targets
- Zero panics in release builds (all error paths handled)

**P1 — Release Quality:**
- Shell completions work for all 4 shells
- `constellation doctor` detects and reports all common configuration issues
- Error messages follow what/why/fix template for all user-facing errors
- `--check` mode correctly returns exit code 10 for all detection commands
- Config precedence correctly resolves all 4 levels with source annotations

**P2 — Polish:**
- Help text includes examples for every command
- Color output respects `NO_COLOR` and pipe detection
- Cache TTL defaults produce <100ms response for repeated queries
- `init` narration adapts to detected project structure

### Migration Guide

#### Versioning and Compatibility Policy

- Backward-compatible behavior changes use minor versions.
- Breaking behavior changes use major versions.
- Emergency regressions use patch versions.

#### Upgrade Expectations

- Every release includes a migration summary describing affected commands, changed outputs, and required user action.
- Any behavior changes that impact automation are labeled "automation-impacting."
- Users can complete a pre-upgrade check in under 10 minutes using documented checklist steps.

#### Upgrade Safety Requirements

- Users can run a non-destructive compatibility check before adopting a new major version.
- Any incompatible configuration is reported with actionable remediation guidance.
- If a major upgrade requires manual migration steps, the release includes explicit before/after examples.

## Functional Requirements

The following requirements define externally observable product capabilities. Each requirement states WHAT users can accomplish, includes measurable acceptance criteria, and traces to user needs and success outcomes.

### FR-001 Workspace Discovery and Confirmation

Users can discover repositories in a workspace and confirm inclusion or exclusion before any change operation.

**Acceptance Criteria:**
- Discovery completes within 120 seconds for workspaces containing up to 50 repositories.
- The discovery summary reports discovered and skipped repositories with reasons for 100% of scanned items.
- No mutating operation can start until the user confirms the discovery summary.

### FR-002 Dependency Relationship Visibility

Users can view repository dependency relationships and identify direct and transitive impact paths.

**Acceptance Criteria:**
- Dependency graph generation returns results within 30 seconds for workspaces containing up to 50 repositories.
- For any selected repository, the system returns direct dependents and transitive dependents in one query response.
- Users can export dependency state in a machine-readable format.

### FR-003 Cascade Planning and Preview

Users can generate a cascade plan that shows affected repositories, execution order, risk indicators, and expected intervention points before execution.

**Acceptance Criteria:**
- Plan generation returns a deterministic ordering for identical input state.
- Plan preview includes affected repositories, expected sequence, and confidence/risk indicators for 100% of planned operations.
- Users can approve or reject a plan before execution starts.

### FR-004 Cascade Execution Orchestration

Users can execute an approved cascade as a single trackable operation.

**Acceptance Criteria:**
- Execution progress is visible for every planned step.
- Each step is tracked with canonical lifecycle states: pending, running, waiting, completed, or failed.
- For pointer-only, three-layer cascades, median completion time from start to final merge is under 30 minutes.

### FR-005 Approval and Trust Controls

Users can control operation autonomy levels and require approvals based on risk and path trust.

**Acceptance Criteria:**
- The system supports at least two approval modes: manual approval required and conditional auto-approval.
- Users can override an automated recommendation before irreversible actions.
- Every approved operation records the approver identity and approval time.

### FR-006 Failure Handling and Resume

Users can resume failed cascades from the last consistent checkpoint without re-running completed steps.

**Acceptance Criteria:**
- The system presents a recovery command or action for every failed cascade.
- Resume starts from the first incomplete checkpoint rather than restarting the full cascade.
- Recovery context includes failed step, impact scope, and recommended next action for 100% of failures.

### FR-007 Partial-State Transparency and Recovery Guidance

Users can inspect partial results and receive explicit recovery guidance when an operation cannot complete cleanly.

**Acceptance Criteria:**
- Failure output lists completed, incomplete, and impacted operations in one response.
- Users can query operation state without requiring the original initiating process to be active.
- The system provides a recovery guidance block for every non-success terminal state.

### FR-008 Workspace Health and Status Reporting

Users can retrieve current workspace health and cross-repository state quickly.

**Acceptance Criteria:**
- Status queries return within 3 seconds for steady-state workspaces up to 50 repositories.
- Status output includes at minimum: active operations, blocked operations, drift summary, and health trend.
- Results can be rendered in human-readable and machine-readable forms.

### FR-009 Historical Operation Review

Users can review prior cascade operations with filtering and summary metrics.

**Acceptance Criteria:**
- Users can filter history by date range, operation outcome, and workspace path.
- History retrieval returns results within 5 seconds for at least 10,000 stored operation records.
- Every historical record includes operation id, start/end times, outcome, and impacted repositories.

### FR-010 Drift Detection and Prioritization

Users can identify dependency drift and prioritize remediation actions.

**Acceptance Criteria:**
- Drift reports classify each repository as current, warning, or critical.
- Drift summaries include age or distance indicators for 100% of reported drifted repositories.
- Users can request prioritized remediation ordering based on dependency impact.

### FR-011 Decision Queue and Notifications

Users can receive and process pending decisions for blocked or high-risk operations.

**Acceptance Criteria:**
- Every blocked operation appears in a decision queue with reason and recommended action.
- Decision queue items can be acknowledged, approved, or rejected.
- Queue state reflects decisions within 5 seconds of action.

### FR-012 Automation and Scriptability

Users can integrate the product into automated workflows without manual UI interaction.

**Acceptance Criteria:**
- All core operation outputs are available in a stable machine-readable schema.
- The system publishes explicit non-zero exit statuses for operational failure categories.
- Non-interactive execution mode supports end-to-end operation lifecycle with equivalent functional coverage.

### FR-013 Migration and Change Adoption

Users can upgrade safely across versions with clear migration guidance and compatibility checks.

**Acceptance Criteria:**
- Every release includes migration notes with explicit breaking-change callouts when applicable.
- Users can run a compatibility check that identifies required pre-upgrade actions.
- For major upgrades, migration instructions include validated before/after examples.

### Functional Requirement Traceability Matrix

| Requirement | Primary Success Criteria Link | Primary Journey Link |
|-------------|-------------------------------|----------------------|
| FR-001 | Time to first useful output; zero-config false positives | Journey 1 (Kai onboarding) |
| FR-002 | Cross-repo visibility latency | Journey 1, Journey 5 |
| FR-003 | Human interactions per cascade; autonomy rate | Journey 2 |
| FR-004 | Cascade completion time; merge lag | Journey 2 |
| FR-005 | Trust incident hard stop; autonomy progression | Journey 2, Journey 4 |
| FR-006 | Mean time to diagnose failure | Journey 3 |
| FR-007 | Zero unacknowledged partial states | Journey 3 |
| FR-008 | Status latency and health trajectory | Journey 5 |
| FR-009 | Operational KPI measurement and review | Journey 5 |
| FR-010 | Drift reduction velocity | Journey 2, Journey 5 |
| FR-011 | Decision throughput for supervisory users | Journey 2, Journey 5 |
| FR-012 | Scriptability and CI integration expectations | Journey 4 |
| FR-013 | Install/config confidence and adoption continuity | Journey 1, Journey 4 |

## Non-Functional Requirements

The following NFRs define measurable quality constraints for reliability, performance, security, operability, and maintainability.

### NFR-001 Status Query Performance

The system shall return workspace status responses in under 3 seconds for 95th percentile requests in steady-state workspaces up to 50 repositories, measured by operation telemetry sampled over rolling 7-day windows.

### NFR-002 Cascade Completion Reliability

The system shall maintain a successful cascade completion rate of at least 90% by the end of month three, measured by successful cascades divided by started cascades over rolling 30-day windows.

### NFR-003 Recovery Time Objective

The system shall provide actionable failure diagnosis and recovery direction within 10 minutes of failure detection, measured by elapsed time from failure event timestamp to first complete diagnostic output.

### NFR-004 Data Integrity and Consistency

The system shall preserve operation state consistency across process interruption events with zero unacknowledged partial states, measured by automated reconciliation checks after interruption test scenarios.

### NFR-005 Security and Access Safety

The system shall prevent unauthorized mutation operations by enforcing authenticated identity checks and explicit approval gates for protected paths, measured by security test pass rate of 100% on defined authorization scenarios.

### NFR-006 Auditability

The system shall record operation lifecycle events with actor identity, timestamp, and operation context for 100% of mutating actions, measured by audit log completeness checks in nightly validation.

### NFR-007 Onboarding Usability

The system shall enable first-time users to complete initialization and view first meaningful status output in under 5 minutes, measured by timed onboarding tests on clean environments.

### NFR-008 Scalability Envelope

The system shall support workspaces up to 100 repositories for read operations without functional degradation, measured by benchmark test suites that verify response-time thresholds under representative load.

### NFR-009 Maintainability and Change Safety

The system shall ensure all documented state transitions are test-covered at a minimum of 95%, measured by automated transition coverage reports in continuous integration.

### NFR-010 Interoperability and Automation Stability

The system shall keep machine-readable output schema changes backward-compatible within a major version, measured by schema compatibility tests passing 100% for minor and patch releases.

### NFR-011 Accessibility Compliance

The system shall meet WCAG 2.2 AA requirements for all user-facing workflows (CLI help/output semantics and desktop UI components where present), measured by accessibility audit pass rates of 100% on the defined release checklist.

### NFR-012 Responsive and Input Adaptation

Desktop UI surfaces (when enabled) shall implement responsive breakpoints at 320-767px, 768-1023px, and 1024px+ with no loss of critical decision workflow capability, measured by breakpoint regression tests passing 100% for onboarding, decision queue, and recovery paths.

## Project Scoping & Phased Development

### MVP Strategy & Philosophy

**MVP Approach:** Problem-Solving MVP — ship the smallest correct thing that eliminates a real pain. Constellation's MVP solves one specific, painful problem: coordinated multi-repo changes that today require tribal knowledge and manual choreography. Discovery is the adoption gate; cascade is the retention mechanism.

**Guiding Principle:** "Correct within a bounded scope." The cascade engine handles the happy path plus the most common failure modes properly. It does not handle every edge case, but the ones it handles, it handles correctly — and it is honest about its boundaries.

**Resource Requirements:** Solo developer, 16 weeks (8 two-week sprints). ~480 effective development hours. TDD throughout. No additional team members required for MVP.

### MVP Feature Set (Phase 1)

**Core User Journeys Supported:**

| Journey | Support Level | Notes |
|---------|-------------|-------|
| Kai's Zero-Config Onboarding (J1) | Full | Front door. <5 min to first value. Non-negotiable. |
| Dana's Happy Cascade (J2) | Full | Core product promise. End-to-end cascade lifecycle. |
| Dana's Failure Recovery (J3) | Basic | Read-only compensation log. "What happened" visibility. Manual recovery. |
| Marcus's CLI Visibility (J5) | Basic | `status` command with table output. JSON for scripting. |
| Ravi's PR Legibility (J6) | Full | PR template quality. Low cost, high impact. |
| Priya's Operational Validation (J4) | Partial | Dry-run default + clean errors provide basic trust. Full audit in v1.1. |
| Kai's Abandonment Boundary (J7) | Informational | Design quality requirements, not a feature to build. |

**Must-Have Capabilities (ships broken without these):**

1. **Dependency Graph Engine** — DAG construction from Cargo.toml + package.json, topological sorting, blast radius computation, cycle detection, binary drift detection (current/behind/how-far-behind). Property-testable with proptest.

2. **Auto-Discovery & Zero-Config Init** — `constellation init` scans workspace directory, discovers repos via manifest files, maps cross-repo dependencies automatically, generates `constellation.toml`. Produces confirmation-required summary. Zero false positives. This is the adoption wedge — invest heavily in detection accuracy.

3. **Cascade Lifecycle Engine (Happy Path)** — Two-phase plan/apply model. `cascade plan` computes blast radius, shows execution preview, requires approval. `cascade apply` executes: branch creation, pointer/version bump, PR creation with full cascade context, merge sequencing. Foreground CLI execution. Pre-step validation (verify target branches haven't moved, PRs not externally modified). Every step idempotent and resumable.

4. **State Persistence** — SQLite with WAL mode. Cascade state tracked at every transition. Action log (append-only record of every mutation) enables resume. Cached discovery and graph data for fast `status` responses.

5. **Cascade Resume** — `cascade resume` picks up from last persisted checkpoint after any failure (network, rate limit, process crash). Reconciles against GitHub state before continuing. This is the difference between "flaky tool I abandoned" and "resilient tool I trust."

6. **GitHub Integration** — Octocrab client. Token via OS keychain. Basic rate limiting with linear backoff (3 retries). Handles auth, PR creation, branch operations, merge. REST API for MVP; GraphQL optimization deferred.

7. **CLI Interface** — 12 commands (see Canonical MVP Command Surface). JSON output envelope from Day 1 on all commands. Meaningful exit codes. Actionable error messages following 3-part template: what happened, likely cause, what to try next. Onboarding breadcrumbs (each command suggests logical next step). Progress output during cascade ("Creating PR 3 of 7...").

8. **Synthetic Multi-Repo Test Workspace** — 4-6 repos with cross-repo dependencies. Built alongside graph engine in Sprints 1-2. Integration tests for cascade run against it. All cascade stories validated here.

**Should-Have (MVP is weaker but viable without):**

9. **Minimal `doctor` command** — Check GitHub token validity, verify repo access, validate constellation.toml syntax. 1-2 days of work. Reduces support burden for onboarding issues.
10. **Minimal telemetry** — Structured events to local SQLite (command invocations, cascade outcomes). No network transmission, no UI. Enables future measurement infrastructure. Event bus pattern for later Phase 2 reuse.

**Explicitly Deferred from MVP:**

| Feature | Deferred To | Rationale |
|---------|------------|-----------|
| Semantic drift scoring | v1.1 | Requires real usage data to calibrate. Binary drift detection sufficient for MVP. |
| `constellation.lock` file | v1.1 | Format would be wrong without user feedback. SQLite state is sufficient for single-user validation. |
| Content-addressable plan integrity (BLAKE3) | v1.1+ | Trust verification for a tool nobody trusts yet. Pre-step validation provides equivalent safety. |
| Full compensation log with auto-rollback | v1.1 | Read-only action log + manual recovery for MVP. Full transaction system is overbuilt for 3 users. |
| Governance pre-flight (Renovate/Dependabot detection) | v1.1 | Solving an anticipated problem, not a current one for early adopters. |
| Failure mode analytics dashboard | v1.1 | The core registry is MVP-required; richer visualization and aggregation can follow after MVP. |
| Full "error conversations" | v1.1 | 3-part template (what/cause/fix) for MVP. Rich conversational errors are polish. |
| mdBook documentation site | v1.1 | README + `--help` + good errors for MVP. |
| Tier 2/3 testing (live GitHub, contract tests) | v1.1 | Wiremock fixtures are sufficient for MVP. Live integration is infrastructure for scale. |

**Architectural Decisions for MVP:**

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Crate structure | 4 crates: `constellation-core`, `constellation-github`, `constellation-cli`, `constellation-tauri` | Enforces explicit boundaries from day one and aligns with architecture and epics. |
| Build targets | Linux x86_64 (musl + gnu), macOS ARM + Intel, Windows x86_64 | Matches distribution and CI matrix commitments in this PRD. |
| Output format | JSON envelope from Day 1: `{"version": 1, "command": "...", "data": {...}, "warnings": []}` | Scriptability is adoption. Changing output format later is a breaking change. |
| Error handling | `thiserror` for domain errors, `anyhow` for context, 3-part message template | Formal 3-layer rendering is overbuilt. Good messages beat good architecture. |
| Brownfield approach | Build CLI fresh. Copy domain types from Tauri codebase as reference. Ignore Tauri IPC layer. | Existing code is early-stage. New entry point, shared domain logic. |
| Ecosystem parsers | Cargo.toml + package.json (MVP). Go as v1.1 stretch. | Covers Rust + Node ecosystems. Largest polyrepo pain points. |

**Canonical MVP Command Architecture (12 commands):**

| Command | Purpose | Key Flags |
|---------|---------|-----------|
| `init` | Discover repos, generate config | `--discover`, `--non-interactive` |
| `status` | Workspace health, drift, dependency info | `--format`, `--check`, `--verbose` |
| `graph` | Text-mode dependency tree | `--format` (text/json/dot) |
| `cascade plan` | Preview cascade execution | `--if-merged <PR>`, `--format` |
| `cascade apply` | Execute approved plan | `--dry-run`, `--plan-id`, `--confirm` |
| `cascade resume` | Continue failed cascade | `--plan-id` |
| `history` | Review historical cascade operations | `--from`, `--to`, `--state`, `--format` |
| `diff` | Compare workspace states | `--state`, `--format` |
| `doctor` | Diagnostic checks | `--fix` |
| `config` | View or edit configuration | `show`, `set`, `path` |
| `completion` | Generate shell completions | `--shell bash|zsh|fish|powershell` |
| `version` | Version and build info | `--format` |

### Post-MVP Features

**v1.1 — Cascade Hardening (Months 5-6):**
- Semantic drift scoring (informed by real usage patterns)
- `constellation.lock` workspace state file
- Full auto-rollback and compensation log
- `promote` command for batch version bumps
- advanced history analytics and trend surfacing
- Go ecosystem parser
- Governance pre-flight checks
- Rich error messages with full conversational format

**Phase 2 — Service Architecture (Months 7-9):**
- Persistent Rust daemon with always-on monitoring
- Tauri desktop dashboard (consuming constellation-core)
- Webhook-based real-time event detection
- MCP server integration
- BLAKE3 plan integrity
- Adaptive automation boundaries
- mdBook documentation site

**Phase 3 — AI Agent Orchestration (Months 10-13):**
- AI-dispatched code fixes for breaking changes
- Atomic task decomposition and cross-repo context injection
- Basic trust model (Level 0 + Level 1)
- `constellation.lock` as team collaboration artifact

### Risk Mitigation Strategy

**Technical Risks:**

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Cascade engine harder than estimated | High | High | Technical spike in Weeks 1-2. Build graph engine first (low risk, high validation value). Cascade is built on proven foundation. Fallback: ship plan-only MVP (still valuable). |
| GitHub API edge cases (rate limits, pagination, auth) | High | Medium | Start GitHub client in Week 5, not Week 9. Build against real fixtures from day one. Budget 1 week of slack for undocumented API behavior. |
| Brownfield codebase entanglement | Medium | High | Sprint 0 spike (1-2 days). Assess reusability of Rust domain modules. If >40% tangled with Tauri IPC, go fully greenfield. Decide by Day 3. |
| Manifest parser accuracy on real repos | Medium | Medium | Support Cargo.toml + package.json only. Both have well-defined schemas. `constellation.toml` manual override for anything parsers miss. Zero false positive tolerance. |
| Solo developer bus factor | High | Medium | Every sprint boundary produces a shippable increment. Value accumulates monotonically. If Sprint 5 is the last sprint, the product is still useful (plan without apply). |

**Market Risks:**

| Risk | Mitigation |
|------|------------|
| "Why not just use a Makefile?" | Week 4 gate validates this. If users can see their dependency graph and preview a cascade, the answer is self-evident. If not, we learn early. |
| Polyrepo teams don't exist in sufficient numbers | Near-zero competition validates the opposite. Market research from Step 2 confirms the pain. 3 qualified users in 90 days is a deliberately low bar. |
| Users try it once and don't return | Cascade retention (70%+ within 7 days) is the primary success signal. The Week 4 gate validates discovery; cascade retention validates the core value. |

**Resource Risks:**

| Risk | Mitigation |
|------|------------|
| Solo dev: 16 weeks is not enough | Reduced scope (12 commands, strict phase boundaries, and clear crate ownership) fits 480 effective hours while preserving core trust and recovery guarantees. |
| Testing overhead exceeds estimates | TDD is development, not overhead. Coverage by risk, not blanket: 90%+ cascade/graph, 80%+ GitHub client, best-effort CLI glue. |
| Illness or burnout disrupts timeline | No sprint is a single point of failure. Recovery costs < 1 week for any disrupted sprint because tests protect against regression. |

### Build Order

**Sprint 0 (Days 1-2): Brownfield Assessment**
- Assess existing Rust codebase reusability
- Set up 2-crate workspace: `constellation-core` + `constellation-cli`
- CI pipeline: test, clippy, fmt, build

**Sprint 1 (Weeks 1-2): Foundation + Discovery**
- Core data models (Repo, Dependency, WorkspaceConfig)
- Manifest parsers (Cargo.toml, package.json)
- `init` command with auto-discovery
- Synthetic test workspace (4 repos, 3 edges)
- JSON output envelope infrastructure
- Error message template macro

**Sprint 2 (Weeks 3-4): Validation Gate**
- Dependency graph engine (DAG, topo sort, cycle detection)
- Binary drift detection (current/behind/version delta)
- `status` command (dependency info, drift, blast radius)
- `graph` command (text-mode tree + DOT + JSON output)
- `version` command
- macOS ARM + Linux x86_64 binary builds
- **WEEK 4 GATE: 3 users run `init` + `status` on real repos**

**Sprint 3 (Weeks 5-6): GitHub Client**
- Octocrab wrapper with auth (OS keychain)
- Rate limiting with linear backoff
- PR operations (list, create, merge)
- Branch operations (create, delete)
- Wiremock fixture recording for all endpoints

**Sprint 4 (Weeks 7-8): Cascade Core**
- Cascade plan generation (compute order, preview output)
- `cascade plan` command (dry-run preview)
- SQLite persistence (WAL mode, cascade state, action log)
- Pre-step validation (verify no external changes)
- `doctor` command (minimal: token, access, config)

**Sprint 5 (Weeks 9-10): Cascade Execution**
- `cascade apply` (branch creation, pointer bump, PR creation)
- Merge sequencing (topological order enforcement)
- PR templates with cascade context
- Progress output ("Creating PR 3 of 7...")
- Compensation log (append-only action record)

**Sprint 6 (Weeks 11-12): Recovery + Hardening**
- `cascade resume` from compensation log
- GitHub state reconciliation on resume
- Failure handling for network, rate limit, concurrent modification
- Idempotency guarantees for every cascade step
- Integration tests against synthetic workspace

**Sprint 7 (Weeks 13-14): Quality Pass**
- Property-based tests (proptest) for graph + cascade invariants
- Edge case hardening from self-testing
- Performance profiling on 10+ repo workspace
- Error message audit (every error follows template)
- P0 quality gate verification

**Sprint 8 (Weeks 15-16): Ship**
- End-to-end testing on real repos (if available from Week 4 users)
- Bug fixes from integration + property testing
- README polish, `--help` text audit
- Release packaging (GitHub Releases)
- CHANGELOG for v0.1.0
- **MVP SHIP**

### Fallback Positions

If the cascade engine proves harder than estimated:

- **Fallback A (Sprint 5 blocked):** Ship plan-only MVP. Users can `init`, `status`, `graph`, `cascade plan` — they see their workspace, understand dependencies, preview cascades. Apply comes in v0.2. This is still valuable: it's a "polyrepo awareness tool" even without automation.
- **Fallback B (Sprint 6 blocked):** Ship cascade-apply without resume. Users get one-shot cascade execution. If it fails, they clean up manually. Resume comes in v0.2. Less ideal but still better than bash scripts.
- **Fallback C (Sprint 4 blocked):** Ship discovery-only MVP. `init` + `status` + `graph`. No cascade at all. Validates the dependency mapping value proposition independently. Least desirable but preserves learning.

Each sprint produces a shippable increment. Value accumulates monotonically.
