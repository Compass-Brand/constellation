
# Test Design: Epic All - Constellation Cross-Epic Test Plan (Epics 1-4)

**Date:** 2026-02-24
**Author:** Trevor
**Status:** Draft

---

## Executive Summary

**Scope:** full test design for Epic All (combined Epics 1-4)

**Risk Summary:**

- Total risks identified: 10
- High-priority risks (>=6): 5
- Critical categories: TECH, SEC, DATA, OPS

**Coverage Summary:**

- P0 scenarios: 10 (~40-64 hours)
- P1 scenarios: 8 (~40-64 hours)
- P2/P3 scenarios: 6 (~24-40 hours)
- **Total effort**: ~104-168 hours (~3-5 weeks)

---
## Not in Scope

| Item | Reasoning | Mitigation |
| --- | --- | --- |
| **Multi-provider Git hosts (GitLab/Bitbucket)** | MVP and current requirements are GitHub-first | Keep provider boundaries explicit; cover via adapter contracts for later phases |
| **Full dashboard visual regression suite** | Current plan is CLI-first with dashboard deferred | Limit to critical CLI/API flows now; add dashboard visual baselines in later phase |
| **Long-haul chaos tests (>4h) on every PR** | Too expensive for PR feedback target | Schedule in weekly reliability run |
| **Production-rate-limit live-fire tests** | Unsafe and noisy against live provider APIs | Use controlled fixtures/mocks + nightly replay scenarios |

---
## Risk Assessment

### High-Priority Risks (Score >=6)

| Risk ID | Category | Description | Probability | Impact | Score | Mitigation | Owner | Timeline |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R-001 | TECH | Cascade plan becomes stale before apply, causing unsafe execution | 3 | 3 | 9 | Enforce plan/apply reconciliation and mandatory re-plan on drift | Orchestration Lead | Before Story 2.3 completion |
| R-002 | SEC | Approval/trust boundary bypass in non-interactive execution | 2 | 3 | 6 | Centralize policy checks in core; block mutation when approval missing | Security Lead + CLI Lead | Before Story 4.3 completion |
| R-003 | DATA | Checkpoint/compensation inconsistency causes duplicate side effects on resume | 2 | 3 | 6 | Transactional checkpoint writes + idempotency invariants + resume tests | State Store Lead | Before Story 3.2 completion |
| R-006 | TECH | JSON schema compatibility break for automation consumers | 2 | 3 | 6 | Contract tests for envelope and fields across minor/patch versions | Contract/API Owner | Before Story 4.2 completion |
| R-007 | OPS | Upgrade preflight misses breaking prerequisites | 2 | 3 | 6 | Compatibility checks + migration fixtures with before/after assertions | Release Owner | Before Story 4.4 completion |

### Medium-Priority Risks (Score 3-4)

| Risk ID | Category | Description | Probability | Impact | Score | Mitigation | Owner |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R-004 | PERF | status exceeds p95 latency target for 50-repo workspaces | 2 | 2 | 4 | Cache tuning (ETag/TTL) + benchmark gate | Platform Performance Owner |
| R-005 | OPS | Failure diagnostics are not actionable within 10 minutes | 2 | 2 | 4 | Enforce structured error output and recovery-command tests | QA Lead + CLI UX Owner |
| R-008 | BUS | Drift prioritization misranks low-value work above high-impact drift | 2 | 2 | 4 | Deterministic ranking + rationale fields + backtest samples | Graph/Planning Owner |

### Low-Priority Risks (Score 1-2)

| Risk ID | Category | Description | Probability | Impact | Score | Action |
| --- | --- | --- | --- | --- | --- | --- |
| R-009 | OPS | Browser exploration tooling may be unavailable in local environments | 1 | 2 | 2 | Monitor |
| R-010 | BUS | Non-critical formatting variance in history/status human output | 1 | 1 | 1 | Monitor |

### Risk Category Legend

- **TECH**: Technical/Architecture (flaws, integration, scalability)
- **SEC**: Security (access controls, auth, data exposure)
- **PERF**: Performance (SLA violations, degradation, resource limits)
- **DATA**: Data Integrity (loss, corruption, inconsistency)
- **BUS**: Business Impact (UX harm, logic errors, revenue)
- **OPS**: Operations (deployment, config, monitoring)

---
## Entry Criteria

- [ ] Requirements and assumptions agreed by QA, Dev, PM
- [ ] Test environment available for CLI + API + integration test runs
- [ ] Seed data/factories available for workspace and repository states
- [ ] Target implementation branch updated with latest epic stories
- [ ] Policy and approval thresholds configured for mutation paths

## Exit Criteria

- [ ] All P0 tests passing
- [ ] All P1 tests passing or formally triaged with owner/date
- [ ] No open high-risk (score >=6) issue without mitigation or approved waiver
- [ ] Output schema compatibility checks pass for minor/patch changes
- [ ] Recovery and resume invariants pass in CI

## Project Team (Optional)

| Name | Role | Testing Responsibilities |
| --- | --- | --- |
| Trevor | Product Owner | Priority/risk alignment and acceptance sign-off |
| TBD | QA Lead | Coverage plan ownership and execution quality |
| TBD | Dev Lead | Contract, recovery, and reliability test implementation |

---
## Test Coverage Plan

**Note:** P0/P1/P2/P3 indicate business/risk priority, not execution timing.

### P0 (Critical)

**Criteria:** Blocks core functionality + high risk (>=6) + no workaround

| Test ID | Requirement | Test Level | Risk Link | Owner | Notes |
| --- | --- | --- | --- | --- | --- |
| TD-ALL-003 | Discovery requires explicit confirmation before mutation | API | R-002 | QA | Governance blocker |
| TD-ALL-008 | Stale plan is blocked at apply with re-plan guidance | API | R-001 | QA | Prevent unsafe execution |
| TD-ALL-009 | Approval threshold enforcement in policy engine | API | R-002 | QA | Access safety |
| TD-ALL-011 | Apply follows dependency-safe execution order | API | R-001 | QA | Core orchestration |
| TD-ALL-012 | Every transition checkpoint persisted transactionally | API | R-003 | QA | Resume safety |
| TD-ALL-013 | Resume starts at first incomplete step only | E2E | R-003 | QA | Duplicate-write prevention |
| TD-ALL-014 | Resume halts on incompatible remote drift | API | R-001 | QA | Safe recovery boundary |
| TD-ALL-019 | JSON schema compatibility across minor/patch | API | R-006 | QA | Automation contract stability |
| TD-ALL-020 | Non-interactive blocked outcome for approval-required actions | API | R-002 | QA | No unattended unsafe mutation |
| TD-ALL-021 | Upgrade preflight detects blockers before migration | API | R-007 | QA | Adoption safety |

### P1 (High)

**Criteria:** Critical paths + medium/high risk

| Test ID | Requirement | Test Level | Risk Link | Owner | Notes |
| --- | --- | --- | --- | --- | --- |
| TD-ALL-001 | Scaffold baseline and envelope response shape | API | R-006 | Dev + QA | Foundational contract |
| TD-ALL-002 | Discovery include/exclude rationale UX | E2E | R-008 | QA | Trust in onboarding |
| TD-ALL-004 | Graph determinism for unchanged inputs | Unit | R-001 | Dev | Planning reliability |
| TD-ALL-005 | Cycle detection with actionable output | API | R-001 | QA | Integration safety |
| TD-ALL-006 | Status p95 target compliance | API | R-004 | QA | NFR-001 gate |
| TD-ALL-007 | Plan completeness: scope/order/checkpoints | API | R-001 | QA | Pre-apply confidence |
| TD-ALL-010 | Approval decisions are fully auditable | API | R-002 | QA | NFR-006 support |
| TD-ALL-022 | Migration guide and verification workflow | E2E | R-007 | QA | Upgrade confidence |

### P2 (Medium)

**Criteria:** Secondary flows + low/medium risk

| Test ID | Requirement | Test Level | Risk Link | Owner | Notes |
| --- | --- | --- | --- | --- | --- |
| TD-ALL-015 | Failure output includes what/affected/next | Component | R-005 | Dev + QA | Diagnostic clarity |
| TD-ALL-016 | Recovery guidance maps to runnable commands | E2E | R-005 | QA | Operator usability |
| TD-ALL-017 | History filtering and summaries correctness | API | R-005 | QA | Operational review |
| TD-ALL-018 | Drift ranking rationale exposed and deterministic | API | R-008 | QA | Prioritization trust |

### P3 (Low)

**Criteria:** Nice-to-have, exploratory, benchmarks

| Test ID | Requirement | Test Level | Risk Link | Owner | Notes |
| --- | --- | --- | --- | --- | --- |
| TD-ALL-023 | Exploratory cross-browser spot-check of key dashboard surfaces | E2E | R-009 | QA | Run weekly only |
| TD-ALL-024 | Human-readable formatting consistency checks for status/history | Unit | R-010 | Dev | Non-blocking polish |

---
## Execution Strategy

### PR (target <15 min)

- Run all functional P0 and P1 tests (Unit/API/Component/E2E) in parallel.
- Include schema compatibility checks and resume/checkpoint invariants.

### Nightly

- Run full P2 suite plus heavier data-volume and reliability checks.
- Include status performance trend checks and drift-ranking regression set.

### Weekly

- Run P3 suites and long-running reliability/performance experiments.
- Include exploratory cross-browser verification and long-duration recovery drills.

---

## Resource Estimates

### Test Development Effort (Ranges)

| Priority | Scenario Range | Effort Range | Notes |
| --- | --- | --- | --- |
| P0 | ~10 scenarios | ~40-64 hours | High-risk controls, recovery, contracts |
| P1 | ~8 scenarios | ~40-64 hours | Core journeys and deterministic behaviors |
| P2 | ~4 scenarios | ~16-28 hours | Secondary flows and diagnostics |
| P3 | ~2 scenarios | ~8-12 hours | Exploratory and low-risk polish |
| **Total** | **~24 scenarios** | **~104-168 hours** | **~3-5 weeks depending on environment readiness** |

### Prerequisites

**Test Data:**

- `userFactory` and repository/workspace fixtures for deterministic setup
- API seeding + cleanup helpers for isolation

**Tooling:**

- Playwright + Vitest + CI artifact reporting
- Contract/schema validation in CI and migration fixture checks

**Environment:**

- GitHub test tokens/scopes configured for integration-safe workflows
- SQLite test database with migration verification enabled

---
## Quality Gate Criteria

### Pass/Fail Thresholds

- **P0 pass rate**: 100% (no exceptions)
- **P1 pass rate**: >=95% (waivers required for failures)
- **P2/P3 pass rate**: >=90% (informational)
- **High-risk mitigations**: 100% complete or approved waivers

### Coverage Targets

- **Critical paths**: >=80%
- **Security scenarios**: 100%
- **Business logic**: >=70%
- **Edge cases**: >=50%

### Non-Negotiable Requirements

- [ ] All P0 tests pass
- [ ] No high-risk (>=6) items unmitigated
- [ ] Security and approval-boundary tests pass 100%
- [ ] Status performance target and recovery invariants hold in CI

---

## Mitigation Plans

### R-001: Plan/apply drift causes unsafe execution (Score: 9)

**Mitigation Strategy:**
1. Reconcile planned references against current remote state at apply-start.
2. Block and require re-plan when drift is detected.
3. Add deterministic contract tests for stale-plan rejection and operator guidance.

**Owner:** Orchestration Lead  
**Timeline:** Before Story 2.3 completion  
**Status:** Planned  
**Verification:** CI contract tests prove stale plans cannot mutate state

### R-002: Approval bypass in non-interactive paths (Score: 6)

**Mitigation Strategy:**
1. Route all mutation authorization through one policy engine.
2. Ensure non-interactive mode returns blocked outcome when approval missing.
3. Log actor/source context for all decision transitions.

**Owner:** Security Lead + CLI Lead  
**Timeline:** Before Story 4.3 completion  
**Status:** Planned  
**Verification:** Policy tests + audit-event checks in CI

### R-003: Checkpoint inconsistency on resume (Score: 6)

**Mitigation Strategy:**
1. Persist transitions transactionally with idempotency markers.
2. Resume from first incomplete checkpoint only.
3. Validate interruption/restart scenarios in integration tests.

**Owner:** State Store Lead  
**Timeline:** Before Story 3.2 completion  
**Status:** Planned  
**Verification:** Recovery suite passes with no duplicate side effects

---
## Assumptions and Dependencies

### Assumptions

1. Primary implementation/testing continues in `.worktrees/feat-mvp` where test framework artifacts already exist.
2. GitHub integration tests can run against controlled fixtures without production-side effects.
3. JSON output envelope remains the canonical automation interface for CLI consumers.

### Dependencies

1. Reliable fixture and seeding utilities available before broad E2E expansion - required by Sprint 0/early implementation.
2. Migration fixture set and compatibility matrix defined before upgrade stories close - required before Story 4.4 completion.

### Risks to Plan

- **Risk:** CI runtime grows beyond PR threshold as scenarios expand.
  - **Impact:** Slower feedback and potential release friction.
  - **Contingency:** Keep P0/P1 on PR path, move expensive suites to nightly/weekly, shard execution.

---

## Follow-on Workflows (Manual)

- Run `*atdd` to generate failing P0 tests (separate workflow; not auto-run).
- Run `*automate` for broader coverage once implementation exists.

---

## Approval

**Test Design Approved By:**

- [ ] Product Manager: Trevor Date: 2026-02-24
- [ ] Tech Lead: TBD Date: TBD
- [ ] QA Lead: TBD Date: TBD

**Comments:**

- Combined epic-level plan generated for Epics 1-4 as requested.

---

## Interworking & Regression

| Service/Component | Impact | Regression Scope |
| --- | --- | --- |
| **Cascade Planning/Apply** | Core mutation integrity | Plan/apply reconciliation, ordering, stale-plan rejection |
| **State Store (SQLite + migrations)** | Recovery and durability | Transition persistence, checkpoint resume, migration compatibility |
| **Approval/Policy Engine** | Security and governance | Approval gate enforcement across interactive/non-interactive paths |
| **CLI Output Contract** | Automation stability | JSON schema compatibility and exit code contract checks |
| **History/Drift Reporting** | Operational decision quality | Filter correctness, deterministic ranking rationale |

---

## Appendix

### Knowledge Base References

- `risk-governance.md` - Risk classification framework
- `probability-impact.md` - Risk scoring methodology
- `test-levels-framework.md` - Test level selection
- `test-priorities-matrix.md` - P0-P3 prioritization

### Related Documents

- PRD: `docs/bmad/planning-artifacts/prd.md`
- Epic source: `docs/bmad/planning-artifacts/epics.md`
- Architecture: `docs/bmad/planning-artifacts/architecture.md`
- Tech Spec: Not available in current context

---

**Generated by**: BMad TEA Agent - Test Architect Module  
**Workflow**: `_bmad/bmm/testarch/test-design`  
**Version**: 4.0 (BMad v6)
