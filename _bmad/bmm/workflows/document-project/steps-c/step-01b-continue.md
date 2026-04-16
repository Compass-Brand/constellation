---
name: 'step-01b-continue'
description: 'Handle workflow continuation from previous session'
docRequirementsCSV: '../data/documentation-requirements.csv'
---

# Step 1b: Continue workflow

## STEP GOAL:

To resume the document-project workflow from where it was left off in a previous session by reading the state file and routing to the correct next step.

## MANDATORY EXECUTION RULES (READ FIRST):

### Universal rules:

- 📖 CRITICAL: Read the complete step file before taking any action
- ⚙️ TOOL/SUBPROCESS FALLBACK: If any instruction references a subprocess, subagent, or tool you do not have access to, you MUST still achieve the outcome in your main context thread
- ✅ YOU MUST ALWAYS SPEAK OUTPUT in your Agent communication style with the config `{communication_language}`

### Step-specific rules:

- 🎯 Focus ONLY on determining resume point and routing
- 🚫 FORBIDDEN to redo completed steps
- 💬 Show user what was completed and where we're picking up

## CONTEXT BOUNDARIES:

- Available: State file (project-scan-report.json) with completed_steps, mode, project_classification
- Focus: Resume routing only
- Limits: Do not re-analyze completed work

## MANDATORY SEQUENCE

### 1. Read state file

Load `{output_folder}/project-scan-report.json` and extract:
- `mode` (initial_scan, full_rescan, update, deep_dive)
- `completed_steps[]` (array of step objects with step name and status)
- `current_step` (the step that was in progress when session ended)
- `project_classification` (if detection was completed)
- `git_commit_hash` (for update mode)

### 2. Load CSV data

Load `{docRequirementsCSV}` into context — needed for remaining steps regardless of resume point.

If `project_classification.project_types` exists in state file, note the detected types for targeted CSV row loading.

### 3. Present resume summary

"**Welcome back!** Here's where we left off:

**Mode:** [mode from state file]
**Completed steps:**
[list each completed step with summary]

**Next step:** [determined from completed_steps]

Resuming from [next step name]..."

### 4. Route to correct step

Determine the next step file based on the last completed step:

| Last completed step | Next step file |
|---|---|
| step-01-init | `./step-02-mode-select.md` |
| step-02-mode-select | `./step-03-detect-project.md` |
| step-03-detect-project | `./step-04-discover-docs.md` |
| step-04-discover-docs | `./step-05-analyze-tech.md` |
| step-05-analyze-tech | `./step-06-conditional-scan.md` |
| step-06-conditional-scan | `./step-07-source-tree.md` |
| step-07-source-tree | `./step-08-dev-ops.md` |
| step-08-dev-ops | `./step-09-multi-part.md` |
| step-09-multi-part | `./step-10-architecture.md` |
| step-10-architecture | `./step-11-supporting-docs.md` |
| step-11-supporting-docs | `./step-12-master-index.md` |
| step-12-master-index | `./step-13-review.md` |
| step-13-review | `./step-14-finalize.md` |
| step-20-deep-dive-target | `./step-21-deep-dive-scan.md` |
| step-21-deep-dive-scan | `./step-22-deep-dive-generate.md` |
| step-22-deep-dive-generate | `./step-23-deep-dive-loop.md` |
| step-30-update-detect | `./step-31-update-regenerate.md` |
| step-31-update-regenerate | `./step-32-update-finalize.md` |

**For update mode resume:** Re-run `git diff --name-only <git_commit_hash>..HEAD` to check if additional files have changed since the session was paused. If new changes are found, inform user before continuing.

Load, read entirely, then execute the determined next step file.

---

## 🚨 SYSTEM SUCCESS/FAILURE METRICS

### ✅ SUCCESS:

- State file read correctly
- Resume point accurately determined
- User informed of progress
- Correct next step loaded

### ❌ SYSTEM FAILURE:

- Redoing already-completed steps
- Routing to wrong step
- Not loading CSV data
- Not checking for new changes in update mode resume

**Master Rule:** Skipping steps, optimizing sequences, or not following exact instructions is FORBIDDEN and constitutes SYSTEM FAILURE.
