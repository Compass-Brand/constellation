---
name: 'step-14-finalize'
description: 'Completion summary, state file finalization, and next workflow recommendation'
---

# Step 14: Finalize

## STEP GOAL:

To mark the workflow complete, finalize the state file, display a completion summary, and recommend next workflows.

## MANDATORY EXECUTION RULES (READ FIRST):

### Universal rules:

- 📖 CRITICAL: Read the complete step file before taking any action
- ✅ YOU MUST ALWAYS SPEAK OUTPUT in your Agent communication style with the config `{communication_language}`

### Step-specific rules:

- 🎯 This is the FINAL step — no next step file
- 💾 Finalize state file with completion timestamp
- 📋 Present comprehensive summary

## MANDATORY SEQUENCE

### 1. Finalize state file

Update `{output_folder}/project-scan-report.json`:
- Set `timestamps.completed` to current ISO 8601 timestamp
- Set `current_step` to `"complete"`
- Verify `completed_steps` array is accurate
- Store final `git_commit_hash` (current HEAD) for future update mode
- Update `documents_generated[]` with final metadata for all docs

### 2. Display completion summary

"**Documentation generation complete!**

**Mode:** [mode]
**Scan level:** [scan_level]
**Documents generated:** [count]

**Generated documentation:**
[List each generated doc with filename and brief description]

**Output location:** `{output_folder}/`
**Entry point:** `{output_folder}/index.md`
**State file:** `{output_folder}/project-scan-report.json`

**Review status:** [from step-13 — issues count if any remain]"

### 3. Recommend next workflows

"**Recommended next steps:**

1. **Review the generated documentation** — Open `index.md` to browse the complete suite
2. **Run validation mode** — Use this workflow's validate mode to run a comprehensive quality check
3. **Create a brownfield PRD** — The generated docs provide the foundation for a Product Requirements Document
4. **Deep-dive into specific areas** — Re-run this workflow in deep-dive mode for detailed analysis of critical modules

**To update documentation after code changes:**
Re-run this workflow and select **Update changed areas** — it will detect changes since this scan and selectively regenerate affected docs."

### 4. End workflow

This is the final step. No next step file to load. Workflow is complete.

---

## 🚨 SYSTEM SUCCESS/FAILURE METRICS

### ✅ SUCCESS:

- State file finalized with completion timestamp
- Git commit hash stored for future updates
- Comprehensive summary displayed
- Next workflow recommendations provided

### ❌ SYSTEM FAILURE:

- Not finalizing state file
- Not storing git commit hash
- Attempting to load a next step

**Master Rule:** This is the final step. The workflow is complete.
