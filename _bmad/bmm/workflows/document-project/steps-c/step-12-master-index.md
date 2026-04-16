---
name: 'step-12-master-index'
description: 'Generate index.md master documentation entry point with navigation and links'
nextStepFile: './step-13-review.md'
indexTemplate: '../templates/index-template.md'
docStandards: '../data/doc-standards.md'
---

# Step 12: Generate master index

## STEP GOAL:

To generate `index.md` — the master entry point and navigation document linking all generated documentation with quick reference information and AI-assisted development guidance.

## MANDATORY EXECUTION RULES (READ FIRST):

### Universal rules:

- 📖 CRITICAL: Read the complete step file before taking any action
- ⚙️ TOOL/SUBPROCESS FALLBACK: If any instruction references a subprocess, subagent, or tool you do not have access to, you MUST still achieve the outcome in your main context thread
- ✅ YOU MUST ALWAYS SPEAK OUTPUT in your Agent communication style with the config `{communication_language}`

### Step-specific rules:

- 🎯 Generate index.md linking ALL generated documentation
- 💾 WRITE to disk immediately
- 📋 Use `_(To be generated)_` markers for docs that were skipped but could be added later
- 📋 Verify all internal links point to files that actually exist

## MANDATORY SEQUENCE

### 1. Inventory all generated docs

Read `documents_generated[]` from state file. Build complete list of:
- Files that were generated (link directly)
- Files that were skipped (mark with `_(To be generated)_`)
- Existing docs found in step-04 (link those too)

### 2. Fill index template

Load `{indexTemplate}` and `{docStandards}`. Generate index.md with:
- Project overview summary
- Project structure (if multi-part)
- Quick reference table
- Generated documentation links (grouped by core/part-specific/optional)
- Existing documentation links
- Getting started quick commands
- AI-assisted development guidance

### 3. Verify links

Check that every link in index.md points to a file that exists in `{output_folder}`. Flag any broken links.

### 4. Write to disk

Write `{output_folder}/index.md`.

Update state file with document metadata.

### 5. Proceed to review

→ Auto-proceed: Load, read entirely, then execute `{nextStepFile}`

---

## 🚨 SYSTEM SUCCESS/FAILURE METRICS

### ✅ SUCCESS: index.md generated with all links verified, no broken links
### ❌ SYSTEM FAILURE: Broken links, missing generated doc references

**Master Rule:** Skipping steps, optimizing sequences, or not following exact instructions is FORBIDDEN and constitutes SYSTEM FAILURE.
