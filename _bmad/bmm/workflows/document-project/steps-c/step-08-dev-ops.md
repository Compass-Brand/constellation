---
name: 'step-08-dev-ops'
description: 'Generate development-guide.md with setup, build, test, and deployment information'
nextStepFile: './step-09-multi-part.md'
devGuideTemplate: '../templates/development-guide-template.md'
docStandards: '../data/doc-standards.md'
---

# Step 8: Generate development guide

## STEP GOAL:

To generate `development-guide.md` — a how-to format guide covering prerequisites, setup, build, test, and deployment commands following the Diataxis how-to pattern.

## MANDATORY EXECUTION RULES (READ FIRST):

### Universal rules:

- 📖 CRITICAL: Read the complete step file before taking any action
- ⚙️ TOOL/SUBPROCESS FALLBACK: If any instruction references a subprocess, subagent, or tool you do not have access to, you MUST still achieve the outcome in your main context thread
- ✅ YOU MUST ALWAYS SPEAK OUTPUT in your Agent communication style with the config `{communication_language}`

### Step-specific rules:

- 🎯 Generate development-guide.md in how-to format (Diataxis)
- 💾 WRITE to disk immediately after generation
- 🧹 PURGE detailed data from context after writing
- 📋 How-to structure: prerequisites, steps, verification, troubleshooting

## MANDATORY SEQUENCE

### 1. Extract development information

From manifests, config files, and project structure, extract:
- Prerequisites (language runtimes, tools, versions)
- Environment setup (env vars, configs needed)
- Install commands
- Development server commands
- Build commands
- Test commands (unit, integration, e2e)
- Lint and format commands
- CI/CD pipeline overview
- Common development workflow
- Debugging tips

For multi-part projects, extract per-part.

### 2. Fill development guide template

Load `{devGuideTemplate}` and `{docStandards}`. Generate in how-to format:
- Prerequisites with checkboxes
- Step-by-step setup with verification
- Common development tasks
- Project structure explanation
- Development workflow description
- Troubleshooting section for common issues

### 3. Write to disk

Write to `{output_folder}/development-guide.md` (or per-part: `development-guide-{part_id}.md`).

Update state file with completed step and document metadata.

### 4. Purge and proceed

**PURGE** detailed dev/ops data. Keep only summary.

→ Auto-proceed: Load, read entirely, then execute `{nextStepFile}`

---

## 🚨 SYSTEM SUCCESS/FAILURE METRICS

### ✅ SUCCESS: How-to format guide written to disk, state updated, context purged
### ❌ SYSTEM FAILURE: Not following how-to structure, not writing to disk

**Master Rule:** Skipping steps, optimizing sequences, or not following exact instructions is FORBIDDEN and constitutes SYSTEM FAILURE.
