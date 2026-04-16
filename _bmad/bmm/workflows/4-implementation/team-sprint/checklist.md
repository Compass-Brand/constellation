---
title: 'Team Sprint Execution Checklist'
validation-target: 'Team sprint orchestration workflow'
validation-criticality: 'HIGHEST'
required-inputs:
  - 'sprint-status.yaml with ready-for-dev stories'
  - 'Story files with File Lists for parallelizability analysis'
  - 'Team configuration at team-sprint.yaml'
  - 'SM orchestrator spawn profile'
  - 'Dev teammate spawn profile'
optional-inputs:
  - 'project-context.md'
  - 'Existing upstream contracts'
validation-rules:
  - 'Orchestrator NEVER writes implementation code'
  - 'All teammates spawned BEFORE Delegate Mode'
  - 'Only orchestrator writes to sprint-status.yaml'
  - 'Four-phase execution followed in order'
  - 'All quality gates enforced by orchestrator, not self-certified by teammates'
---

# Team Sprint Execution Checklist

**Critical validation:** Team sprint is complete only when ALL items below are satisfied.

## Phase 0: Mode Selection and Planning

- [ ] **Mode Selection:** User chose [T]eam Sprint over [S]equential
- [ ] **Story Count Check:** Verified 2+ ready-for-dev stories exist (or user overrode advice)
- [ ] **Parallelizability Analysis:** File ownership map built for all ready-for-dev stories
- [ ] **Conflict Detection:** File conflicts between stories identified and resolved (sequential batching)
- [ ] **Batch Grouping:** Stories grouped into parallelizable batches respecting max parallel limit
- [ ] **Cross-Cutting Concerns:** Shared patterns identified across parallel stories
- [ ] **Concern Assignment:** Each cross-cutting concern assigned to exactly ONE teammate
- [ ] **Execution Plan Presented:** User saw and approved the full plan before team creation

## Phase 1: Contract Distribution

- [ ] **Team Created:** TeamCreate called with proper team name
- [ ] **Spawn Profiles Rendered:** Each teammate's profile populated with story-specific ownership, contracts, and concerns
- [ ] **Staggered Spawning:** Upstream teammates spawned before downstream (if dependencies exist)
- [ ] **All Teammates Spawned:** Every story in the batch has a Dev teammate
- [ ] **First Deliverables Verified:** Each teammate confirmed story load and began Task 1
- [ ] **Contract Verification:** Upstream contracts verified before forwarding to downstream teammates
- [ ] **Delegate Mode Timing:** ALL teammates spawned and confirmed BEFORE user enters Delegate Mode
- [ ] **Delegate Mode Instruction:** User explicitly told to enter Delegate Mode after all spawns confirmed

## Phase 2: Parallel Implementation

- [ ] **Orchestrator Monitoring:** TaskList polled regularly to track teammate progress
- [ ] **Message Processing:** Incoming teammate messages processed and responded to
- [ ] **Cross-Story Relay:** Information affecting other stories relayed through orchestrator (never direct teammate-to-teammate)
- [ ] **Blocking Issue Triage:** Blocked teammates acknowledged and given guidance within 2 turns
- [ ] **No Self-Implementation:** Orchestrator did NOT write any code or edit source files
- [ ] **Sprint Status Updates:** sprint-status.yaml updated only by orchestrator
- [ ] **Failure Handling:** Failed teammates' stories reverted to ready-for-dev (not left in-progress)

## TEA Teammate Integration (Epic 3)

- [ ] **TEA Spawned:** TEA teammate spawned alongside Dev teammates (before Delegate Mode)
- [ ] **TEA Tasks Created:** One TEA review task per story, each blocked by the corresponding Dev task
- [ ] **TEA First Deliverable:** TEA confirmed review plan (stories to review, quality dimensions, thresholds)
- [ ] **TEA Coverage Monitoring:** Coverage gaps reported and addressed or deferred with documented rationale

## Phase 3: Pre-Completion Verification

- [ ] **Test Suite:** Full test suite passes for each completed story
- [ ] **Story File Check:** All task checkboxes [x], file list populated, AC addressed, status = review
- [ ] **Contract Diff:** Implementation matches agreed contracts (upstream consumed, downstream produced)
- [ ] **Code Quality:** No debugging artifacts, commented-out code, or skipped tests
- [ ] **TEA Review Gate:** Story stays in "review" until TEA approves (Story 3.3)
- [ ] **TEA Score Threshold:** TEA score meets risk_threshold from config.yaml
- [ ] **TEA Rejection Cycle:** If TEA rejects, Dev teammate fixes → TEA re-reviews → orchestrator re-validates
- [ ] **Both Gates Pass:** sprint-status.yaml updated to "done" only after BOTH orchestrator validation AND TEA approval
- [ ] **Independent Validation:** Each teammate's work validated independently
- [ ] **Rejection Handling:** Failed validations messaged to teammate with specific failures; task stays in-progress

## Phase 4: Cross-Review

- [ ] **Review Assignment:** Each teammate assigned to review another's work
- [ ] **Integration Focus:** Reviews focused on cross-story integration points
- [ ] **Findings Relayed:** Review findings sent through orchestrator to affected teammate
- [ ] **Changes Addressed:** Required changes made and re-validated
- [ ] **Fallback:** If teammates shut down, orchestrator ran code-review workflow instead

## End-to-End Validation

- [ ] **Build Check:** System builds/starts without errors after all changes
- [ ] **Happy Path:** Primary user flows function correctly
- [ ] **Cross-Story Integration:** Stories that produce/consume shared interfaces verified end-to-end
- [ ] **Edge Cases:** Empty states, error states, boundary conditions handled

## Sprint Completion

- [ ] **Sprint Status Final:** All story statuses verified against actual completion
- [ ] **Epic Status:** Epic statuses updated if all stories in an epic are done
- [ ] **Teammate Shutdown:** Shutdown requests sent and approved for ALL teammates (Dev teammates AND TEA reviewer)
- [ ] **Team Deleted:** TeamDelete called successfully (only after all teammates confirmed shutdown)
- [ ] **Delegate Mode Exited:** User instructed to exit Delegate Mode
- [ ] **Sprint Summary Saved:** Team execution metrics stored for retrospective
- [ ] **Retrospective Suggested:** User prompted for retrospective ceremony

## Retrospective Data Captured

- [ ] **Parallel vs Sequential Count:** Stories executed in parallel vs sequentially recorded
- [ ] **Blocking Issues:** All blocking issues and resolutions documented
- [ ] **Cross-Cutting Concerns:** Concerns identified and handling recorded
- [ ] **Contract Mismatches:** Mismatches found and resolution rounds tracked
- [ ] **Execution Time:** Total team execution time captured

## Final Validation Output

```
Team Sprint: {{PASS/FAIL}}

Stories Completed: {{completed_count}}/{{total_count}}
Parallel Batches: {{batch_count}}
Blocking Issues: {{blocking_count}}
Contract Mismatches: {{mismatch_count}}
Sprint Summary: Saved to {{summary_file_path}}
```

**If FAIL:** List specific failures and required actions before sprint can be finalized.

**If PASS:** Sprint is complete. Proceed to retrospective ceremony.
