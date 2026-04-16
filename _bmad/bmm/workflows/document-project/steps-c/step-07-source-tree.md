---
name: 'step-07-source-tree'
description: 'Generate source-tree-analysis.md documenting the annotated directory structure'
nextStepFile: './step-08-dev-ops.md'
sourceTreeTemplate: '../templates/source-tree-template.md'
docStandards: '../data/doc-standards.md'
---

# Step 7: Generate source tree

## STEP GOAL:

To generate `source-tree-analysis.md` — an annotated directory structure documenting critical directories, entry points, file organization patterns, and integration points.

## MANDATORY EXECUTION RULES (READ FIRST):

### Universal rules:

- 📖 CRITICAL: Read the complete step file before taking any action
- ⚙️ TOOL/SUBPROCESS FALLBACK: If any instruction references a subprocess, subagent, or tool you do not have access to, you MUST still achieve the outcome in your main context thread
- ✅ YOU MUST ALWAYS SPEAK OUTPUT in your Agent communication style with the config `{communication_language}`

### Step-specific rules:

- 🎯 Generate source-tree-analysis.md using template
- 💾 WRITE to disk immediately after generation
- 🧹 PURGE detailed directory data from context after writing
- 📋 Follow doc standards: sentence case headings, labeled code fences

## MANDATORY SEQUENCE

### 1. Generate directory tree

Scan the project to build the complete directory tree. Annotate:
- Critical directories (from CSV `critical_directories` column)
- Entry points (from CSV `entry_point_patterns` column)
- Config files
- Test directories
- Asset locations

### 2. Fill source tree template

Load `{sourceTreeTemplate}` and `{docStandards}`. Fill the template with:
- Complete annotated source tree
- Critical directory descriptions
- Part-specific trees (if multi-part)
- Integration points (if multi-part)
- Entry point documentation
- File organization patterns
- Configuration file inventory

### 3. Write to disk

Write `source-tree-analysis.md` to `{output_folder}/source-tree-analysis.md`.

Update state file:
- Add to `completed_steps`
- Add to `documents_generated[]` with source_commit, source_paths, generated_at

### 4. Purge and proceed

**PURGE** detailed directory scanning data from context. Keep only: "Source tree generated with [N] critical directories, [M] entry points documented."

→ Auto-proceed: Load, read entirely, then execute `{nextStepFile}`

---

## 🚨 SYSTEM SUCCESS/FAILURE METRICS

### ✅ SUCCESS: Doc written to disk, state file updated, context purged
### ❌ SYSTEM FAILURE: Not writing to disk, retaining detailed data in context

**Master Rule:** Skipping steps, optimizing sequences, or not following exact instructions is FORBIDDEN and constitutes SYSTEM FAILURE.
