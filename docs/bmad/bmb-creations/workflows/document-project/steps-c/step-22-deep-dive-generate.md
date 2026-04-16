---
name: 'step-22-deep-dive-generate'
description: 'Generate deep-dive documentation from scan findings and update master index'
nextStepFile: './step-23-deep-dive-loop.md'
deepDiveTemplate: '../templates/deep-dive-template.md'
docStandards: '../data/doc-standards.md'
---

# Step 22: Generate deep-dive documentation

## STEP GOAL:

To generate the deep-dive documentation file from the exhaustive scan findings and update the master index with a link to the new document.

## MANDATORY EXECUTION RULES (READ FIRST):

### Universal rules:

- 📖 CRITICAL: Read the complete step file before taking any action
- ⚙️ TOOL/SUBPROCESS FALLBACK: If any instruction references a subprocess, subagent, or tool you do not have access to, you MUST still achieve the outcome in your main context thread
- ✅ YOU MUST ALWAYS SPEAK OUTPUT in your Agent communication style with the config `{communication_language}`

### Step-specific rules:

- 🎯 Generate deep-dive doc from template using collected findings
- 💾 WRITE to disk immediately
- 📋 Include contributor checklist (risks, verification, tests)
- 📋 Include Mermaid dependency graph visualization

## MANDATORY SEQUENCE

### 1. Fill deep-dive template

Load `{deepDiveTemplate}` and `{docStandards}`. Fill with findings from step-21:

- Complete file inventory with per-file details
- Contributor checklist (risks, pre-change verification, suggested tests)
- Architecture and design patterns section
- Data flow with Mermaid diagram
- Integration points (APIs, shared state, events, database access)
- Dependency graph visualization (Mermaid flowchart)
- Testing analysis with gaps identified
- Related code and reuse opportunities
- Implementation notes (quality, TODOs, known issues, tech debt)
- Modification guidance (add/modify/remove/test checklist)

### 2. Write to disk

Write `{output_folder}/deep-dive-[target-name].md`.

Update state file:
- Add to `deep_dive_targets[]` with files_analyzed count and output_file
- Add to `documents_generated[]`
- Update `completed_steps`

### 3. Update master index

Read `{output_folder}/index.md`. Add a link to the new deep-dive document in the appropriate section.

Write updated index.md back to disk.

### 4. Proceed to loop

→ Auto-proceed: Load, read entirely, then execute `{nextStepFile}`

---

## 🚨 SYSTEM SUCCESS/FAILURE METRICS

### ✅ SUCCESS: Deep-dive doc written with Mermaid diagrams, index updated
### ❌ SYSTEM FAILURE: Missing contributor checklist, not updating index

**Master Rule:** Skipping steps, optimizing sequences, or not following exact instructions is FORBIDDEN and constitutes SYSTEM FAILURE.
