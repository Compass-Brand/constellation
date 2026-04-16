---
name: 'step-30-update-detect'
description: 'Detect code changes since last scan and map to affected documentation'
nextStepFile: './step-31-update-regenerate.md'
fileToDocMapping: '../data/file-to-doc-mapping.md'
---

# Step 30: Detect changes

## STEP GOAL:

To run git diff against the last documented commit hash, map changed files to affected documentation, and present the update plan to the user.

## MANDATORY EXECUTION RULES (READ FIRST):

### Universal rules:

- 📖 CRITICAL: Read the complete step file before taking any action
- ⚙️ TOOL/SUBPROCESS FALLBACK: If any instruction references a subprocess, subagent, or tool you do not have access to, you MUST still achieve the outcome in your main context thread
- ✅ YOU MUST ALWAYS SPEAK OUTPUT in your Agent communication style with the config `{communication_language}`

### Step-specific rules:

- 🎯 Detect changes via git, map to docs
- 💬 Present stale docs clearly for user selection
- ⏸️ Wait for user to confirm update plan

## CONTEXT BOUNDARIES:

- Available: State file with git_commit_hash and documents_generated[] metadata
- Focus: Change detection and mapping only — no regeneration yet
- Requires: Git repository with prior scan state

## MANDATORY SEQUENCE

### 1. Load state file and mapping

Load state file to get:
- `git_commit_hash` — the commit at time of last scan
- `documents_generated[]` — per-doc metadata with source_paths

Load `{fileToDocMapping}` for pattern-based mapping rules.

### 2. Run git diff

Execute: `git diff --name-only {last_commit_hash}..HEAD`

Parse the list of changed files.

If no changes found:
"**No changes detected** since the last documentation scan (commit `{last_commit_hash}`). Documentation is up to date."
→ Exit workflow

### 3. Map changes to affected docs

For each changed file, match against:
1. Per-doc `source_paths` from state file (direct mapping)
2. File-to-doc mapping patterns (pattern-based mapping)

Build a list of stale documents with:
- Document filename
- What changed (list of changed source files affecting it)
- Last generated timestamp

### 4. Present update plan

"**Changes detected since last scan** (commit `{last_commit_hash}`):

**Changed files:** [count]

**Stale documentation:**

| Document | Changed sources | Last generated |
|----------|----------------|---------------|
[table of stale docs]

**Up-to-date documentation:**
[list of docs not affected by changes]

**Select which docs to regenerate:**
- **[A]ll stale docs** — Regenerate everything listed above
- **[S]elect specific docs** — Choose which ones to update
- **[X] Cancel** — Keep docs as-is"

### 5. Handle selection

#### Menu handling logic:

- IF A: Mark all stale docs for regeneration, then load, read entirely, then execute `{nextStepFile}`
- IF S: Present numbered list, accept comma-separated selection, then load, read entirely, then execute `{nextStepFile}`
- IF X: Exit workflow
- IF any other: Help user, then redisplay menu

#### EXECUTION RULES:

- ALWAYS halt and wait for user input
- Store selected docs list in state file for step-31

---

## 🚨 SYSTEM SUCCESS/FAILURE METRICS

### ✅ SUCCESS: Changes detected, mapped to docs, user selected update scope
### ❌ SYSTEM FAILURE: Not using git diff, regenerating without user selection

**Master Rule:** Skipping steps, optimizing sequences, or not following exact instructions is FORBIDDEN and constitutes SYSTEM FAILURE.
