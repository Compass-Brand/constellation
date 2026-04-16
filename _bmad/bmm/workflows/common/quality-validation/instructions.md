# Orchestrator-Side Quality Validation Workflow

This workflow is executed by the **orchestrator** (not the teammate) when a teammate reports their work as complete. It is the quality gate that enforces BMAD's definition-of-done without relying on teammates to self-certify.

## Trigger

A teammate sends a completion message to the orchestrator via SendMessage:
> "Story {key} implementation complete. All {N} tasks done. Tests passing. File list updated."

## Validation Steps

The orchestrator runs these checks in order. ALL must pass before the task is marked `completed`.

### Step 1: Run Full Test Suite

Run the project's full test suite via Bash to verify all tests pass.

```
# Rust backend tests
cargo test

# Frontend tests (if applicable)
pnpm test
```

**Pass criteria:** Zero test failures. Zero compilation errors.

**If failed:** Message the teammate: "Validation failed for story {key}: Test suite has {N} failures: {failure_details}. Fix and report again." The task stays `in_progress`.

### Step 2: Check Story File Completeness

Read the teammate's story file and verify:

- [ ] All task checkboxes are marked `[x]` (no unchecked tasks remaining)
- [ ] All subtask checkboxes are marked `[x]` (no unchecked subtasks remaining)
- [ ] File List section is populated with all created/modified files
- [ ] Each acceptance criterion is addressed (cross-reference AC with implementation)
- [ ] Story status is set to `review`
- [ ] Dev Agent Record section is populated with implementation notes

**If failed:** Message the teammate with specific missing items: "Validation failed for story {key}: Tasks 3 and 5 are not checked. File list is missing {files}. Fix and report again."

### Step 3: Contract Diff (if applicable)

If the story consumed an upstream contract (API, schema, interface):
- Verify the implementation matches the contract exactly
- Compare actual file contents against the agreed contract shapes

If the story produced a contract for downstream:
- Verify the produced artifact matches what was agreed during the contract phase

**If failed:** Message the teammate: "Contract mismatch for story {key}: Expected {expected} but found {actual}. Align to the agreed contract before reporting done."

### Step 4: Code Quality Spot Check

Quick review of the teammate's changed files:
- No debugging artifacts (console.log, dbg!, TODO-remove, etc.)
- No commented-out code blocks
- No skipped tests without documented reason
- File sizes within project limits (300 lines max per file, 50 lines max per function)

**If failed:** Message the teammate with specific items to fix.

### Step 5: TEA Review Gate (if TEA teammate is active)

If a TEA teammate is running as part of this team sprint (Epic 3: Parallel Test Review):

1. Unblock the TEA review task for this story
2. Message TEA teammate: "Story {key} passed orchestrator validation. Please review test quality."
3. Wait for TEA to complete review and send findings
4. TEA reports: score out of 100, recommendation (approve or revise), specific issues

**If TEA approves:** Proceed to Outcomes (All Steps Pass).

**If TEA rejects:** Forward findings to the Dev teammate: "Your TEA teammate has requested changes to your tests for story {key}. Address these findings: {list}." The Dev teammate fixes and reports again. Re-run from Step 1.

**If TEA reports coverage gap (Story 3.2):** If coverage drops below the configured `risk_threshold`:
- Orchestrator decides: have Dev teammate add tests now, or defer to follow-up task
- Message Dev teammate with specific uncovered areas if addressing now

**If no TEA teammate is active:** Skip this step. TEA review is optional when running without a TEA teammate.

## Outcomes

### All Steps Pass (including TEA review if active)

1. Mark the task as `completed` via `TaskUpdate({ taskId, status: "completed" })`
2. Update `sprint-status.yaml` with the story's new status to `done` (only after BOTH orchestrator validation AND TEA approval)
3. If all stories in an epic are now done, update the epic status
4. Message the teammate: "Story {key} accepted. Good work."

### Any Step Fails

1. The task stays `in_progress` -- do NOT mark it completed
2. Message the teammate with ALL specific failures found (batch them, do not send one message per failure)
3. Wait for the teammate to report completion again
4. Re-run the full validation workflow from Step 1

## Multi-Teammate Validation

When multiple teammates report completion around the same time:
- Validate each teammate's work independently
- One teammate's failure does not affect another's validation
- Accept or reject each independently
- Run test suite once per validation (it covers all stories)

## Important Notes

- The orchestrator NEVER fixes issues found during validation -- always message the teammate to fix
- The orchestrator is the ONLY entity that marks tasks as `completed`
- The teammate's spawn profile states: "You do NOT mark your own tasks as completed"
- Sprint-status.yaml is updated ONLY by the orchestrator
- There are NO programmable hooks for TaskCompleted or TeammateIdle events in Claude Code Agent Teams. This quality validation workflow exists because the orchestrator must poll TaskList() and process SendMessage communications manually — there is no automatic callback mechanism.
