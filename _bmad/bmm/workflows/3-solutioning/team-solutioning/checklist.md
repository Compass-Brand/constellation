---
title: 'Parallel Solutioning Completion Checklist'
validation-target: 'Solutioning design artifacts and convergence'
validation-criticality: 'HIGHEST'
required-inputs:
  - 'PRD document'
  - 'Architecture document produced by Architect teammate'
  - 'Test design document produced by TEA teammate'
  - 'UX design document produced by UX Designer teammate'
optional-inputs:
  - 'Product brief'
  - 'Project context'
validation-rules:
  - 'Contract-first protocol enforced: Architect publishes before downstream teammates spawn'
  - 'All design artifacts must align with architecture contract'
  - 'All cross-cutting concerns must be assigned and resolved'
  - 'Contract diff must pass with zero misalignments before convergence'
---

# Parallel Solutioning Completion Checklist

**Critical validation:** Solutioning is complete only when ALL items below are satisfied.

## Phase 1: Initialization & Contract

- [ ] **PRD Loaded:** PRD document found and loaded successfully
- [ ] **Cross-Cutting Concerns Identified:** All design concerns spanning multiple artifacts identified and assigned to specific teammates
- [ ] **Team Created:** Agent team created via TeamCreate
- [ ] **Architect Spawned First:** Architect teammate spawned before TEA and UX (contract-first protocol)
- [ ] **Architecture Contract Published:** Architect published explicit contract with component boundaries, API shapes, data models, technology decisions
- [ ] **Architecture Contract Verified:** Orchestrator verified contract against PRD requirements before forwarding
- [ ] **Downstream Teammates Spawned:** TEA and UX spawned AFTER architecture contract verification, with verified contract included in their spawn prompts
- [ ] **All Teammates Confirmed:** All teammates confirmed receipt of assignments (first deliverables received)
- [ ] **Delegate Mode Timing:** All teammates spawned and confirmed BEFORE user entered Delegate Mode

## Phase 2: Parallel Design Execution

- [ ] **Architect Artifact Complete:** Architecture document produced with all required sections
- [ ] **TEA Artifact Complete:** Test design document produced with risk assessment, coverage plan, and test strategy
- [ ] **UX Artifact Complete:** UX design document produced with design system, component strategy, responsive patterns, user journeys
- [ ] **Deviation Requests Handled:** Any contract deviation requests were evaluated, approved/rejected, and affected teammates notified
- [ ] **Blocking Issues Resolved:** All blocking issues triaged and resolved through teammate coordination (not orchestrator implementation)

## Phase 3: Pre-Completion Verification

- [ ] **TEA vs Architect Diff:** Test boundaries match component boundaries; all components have test coverage defined
- [ ] **UX vs Architect Diff:** UX component names and hierarchy align with architecture structure; data flow assumptions are consistent
- [ ] **TEA vs UX Diff:** High-risk areas covered by UX flows; critical user flows covered by test scenarios; error handling is consistent
- [ ] **Conflicts Resolved:** All misalignments resolved through teammate revision (not orchestrator override)
- [ ] **All Diffs Pass:** Contract diff across all artifacts passes with zero misalignments

## Phase 4: Convergence & Shutdown

- [ ] **Convergence Summary Prepared:** Each area has architecture context, test strategy, and UX requirements compiled for epic/story creation
- [ ] **Artifact Traceability:** Each converged area links back to specific PRD requirements
- [ ] **Shutdown Requests Sent:** Shutdown requests sent to all teammates
- [ ] **Shutdown Approvals Received:** All teammates responded with shutdown approval
- [ ] **Team Deleted:** TeamDelete called successfully after all teammates confirmed shutdown
- [ ] **Delegate Mode Exited:** User instructed to exit Delegate Mode
- [ ] **Next Step Suggested:** User informed that epics and stories can now be created from converged artifacts

## Validation Output

```
Parallel Solutioning: {{PASS/FAIL}}

Artifacts Produced:
  - Architecture: {{architecture_path}} -- {{status}}
  - Test Design: {{test_design_path}} -- {{status}}
  - UX Design: {{ux_design_path}} -- {{status}}

Contract Diffs: {{all_pass/failures}}
Cross-Cutting Concerns: {{all_resolved/pending}}
Convergence: {{complete/incomplete}}
Team Shutdown: {{clean/issues}}
```

**If FAIL:** List specific failures and required actions before solutioning can be marked complete.

**If PASS:** Solutioning is complete. Design artifacts are verified, aligned, and ready for epic/story creation.
