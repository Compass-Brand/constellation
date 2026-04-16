---
name: 'step-31-update-regenerate'
description: 'Selectively regenerate stale documentation based on detected changes'
nextStepFile: './step-32-update-finalize.md'
docStandards: '../data/doc-standards.md'
---

# Step 31: Regenerate stale docs

## STEP GOAL:

To selectively regenerate only the documentation files affected by code changes, re-scanning only the relevant source areas.

## MANDATORY EXECUTION RULES (READ FIRST):

### Universal rules:

- 📖 CRITICAL: Read the complete step file before taking any action
- ⚙️ TOOL/SUBPROCESS FALLBACK: If any instruction references a subprocess, subagent, or tool you do not have access to, you MUST still achieve the outcome in your main context thread
- ✅ YOU MUST ALWAYS SPEAK OUTPUT in your Agent communication style with the config `{communication_language}`

### Step-specific rules:

- 🎯 ONLY regenerate the docs selected in step-30
- 💾 WRITE each doc to disk immediately after regeneration
- 🧹 PURGE after each doc
- 📋 Follow same quality standards as initial generation
- 📋 Update per-doc metadata (source_commit, generated_at) in state file

## MANDATORY SEQUENCE

### 1. Get regeneration list

Read from state file the docs selected for regeneration in step-30.

### 2. Regenerate each doc (one at a time)

For each selected document:

1. **Re-scan only relevant source areas** — use the doc's `source_paths` to scope the scan
2. **Load the appropriate template** and `{docStandards}`
3. **Regenerate the doc** following the same process as initial generation:
   - Source tree → step-07 pattern
   - Development guide → step-08 pattern
   - Architecture → step-10 pattern
   - API contracts, data models, etc. → step-11 pattern
   - Master index → step-12 pattern
4. **WRITE** the updated doc to disk (overwrite the existing file)
5. **Update state file** per-doc metadata:
   - `source_commit` → current HEAD
   - `generated_at` → current timestamp
6. **PURGE** detailed scan data from context

### 3. Update index.md timestamps

If index.md was not itself regenerated, update the "Last updated" date.

### 4. Report and proceed

"**Regeneration complete.**

**Updated docs:**
[List each updated doc]

**Unchanged docs:**
[List docs not in scope]"

→ Auto-proceed: Load, read entirely, then execute `{nextStepFile}`

---

## 🚨 SYSTEM SUCCESS/FAILURE METRICS

### ✅ SUCCESS: Only selected docs regenerated, per-doc metadata updated, context purged
### ❌ SYSTEM FAILURE: Regenerating docs not in the selection, not updating metadata

**Master Rule:** Skipping steps, optimizing sequences, or not following exact instructions is FORBIDDEN and constitutes SYSTEM FAILURE.
