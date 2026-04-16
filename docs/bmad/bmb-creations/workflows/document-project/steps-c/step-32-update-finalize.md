---
name: 'step-32-update-finalize'
description: 'Finalize the update with summary and updated state file'
---

# Step 32: Update finalization

## STEP GOAL:

To finalize the update mode by summarizing what was changed, updating the state file with the new git commit hash, and displaying the results.

## MANDATORY EXECUTION RULES (READ FIRST):

### Universal rules:

- 📖 CRITICAL: Read the complete step file before taking any action
- ✅ YOU MUST ALWAYS SPEAK OUTPUT in your Agent communication style with the config `{communication_language}`

### Step-specific rules:

- 🎯 This is the FINAL step for update mode — no next step
- 💾 Update state file with new commit hash

## MANDATORY SEQUENCE

### 1. Finalize state file

Update `{output_folder}/project-scan-report.json`:
- Set `git_commit_hash` to current HEAD (the new baseline for future updates)
- Set `timestamps.last_updated` to current timestamp
- Update `completed_steps` with step-32 entry
- Set `current_step` to `"update_complete"`
- Set `mode` to reflect the update was performed

### 2. Display update summary

"**Documentation update complete!**

**Previous baseline:** commit `{old_commit_hash}`
**New baseline:** commit `{new_commit_hash}`

**Documents updated:** [count]
[List each updated doc]

**Documents unchanged:** [count]
[List unchanged docs]

**Total documentation files:** [count]
**Entry point:** `{output_folder}/index.md`

**To update again after more code changes:**
Re-run this workflow and select **Update changed areas**."

### 3. End workflow

This is the final step for update mode. No next step file to load.

---

## 🚨 SYSTEM SUCCESS/FAILURE METRICS

### ✅ SUCCESS: State file updated with new commit hash, summary displayed
### ❌ SYSTEM FAILURE: Not updating git commit hash (would break future updates)

**Master Rule:** This is the final step for update mode. The workflow is complete.
