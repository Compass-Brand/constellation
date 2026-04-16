---
name: 'step-04-discover-docs'
description: 'Scan for existing documentation and gather user context about the project'
nextStepFile: './step-05-analyze-tech.md'
---

# Step 4: Discover existing documentation

## STEP GOAL:

To scan the project for existing documentation files (READMEs, architecture docs, guides) and gather brief user context about the project's purpose and key areas.

## MANDATORY EXECUTION RULES (READ FIRST):

### Universal rules:

- 📖 CRITICAL: Read the complete step file before taking any action
- ⚙️ TOOL/SUBPROCESS FALLBACK: If any instruction references a subprocess, subagent, or tool you do not have access to, you MUST still achieve the outcome in your main context thread
- ✅ YOU MUST ALWAYS SPEAK OUTPUT in your Agent communication style with the config `{communication_language}`

### Step-specific rules:

- 🎯 Focus on finding existing docs and gathering user context
- 🚫 FORBIDDEN to generate any new documentation
- 💬 Ask user for brief context about the project

## CONTEXT BOUNDARIES:

- Available: Project classification from step-03, config values
- Focus: Existing documentation inventory and user context
- Limits: Do not analyze file contents deeply — just identify what exists

## MANDATORY SEQUENCE

### 1. Scan for existing documentation

Search the project for:
- `README.md`, `README.*` at root and in major directories
- `docs/` or `documentation/` directories
- `CONTRIBUTING.md`, `CHANGELOG.md`, `CODE_OF_CONDUCT.md`, `LICENSE`
- `CLAUDE.md`, `AGENTS.md`, `.cursorrules`, `COPILOT.md` (AI companion files)
- `architecture.md`, `ADR-*.md`, `docs/architecture/decisions/`
- `.github/` documentation (ISSUE_TEMPLATE, PULL_REQUEST_TEMPLATE)
- Any `.md` files in the output folder from prior runs

### 2. Present findings

"**Existing documentation found:**

[List each found doc with path and brief note]

**AI companion files:** [list if found]
**Doc folder:** [exists/missing]"

### 3. Gather user context

"To generate the most useful documentation, I'd like a brief description of:
1. **What does this project do?** (1-2 sentences)
2. **Any areas you'd especially like documented?** (optional)
3. **Anything I should know that isn't obvious from the code?** (optional)"

Wait for user response. Store responses in state file findings.

### 4. Update state file and proceed

Update state file:
- `completed_steps` with step-04 entry
- `findings_summary.existing_docs` with inventory
- `findings_summary.user_context` with user responses

"**Documentation discovery complete.** Moving to technology stack analysis..."

→ Auto-proceed: Load, read entirely, then execute `{nextStepFile}`

---

## 🚨 SYSTEM SUCCESS/FAILURE METRICS

### ✅ SUCCESS:

- Existing docs inventoried
- User context gathered
- State file updated

### ❌ SYSTEM FAILURE:

- Not scanning for existing docs
- Proceeding without user context
- Beginning doc generation

**Master Rule:** Skipping steps, optimizing sequences, or not following exact instructions is FORBIDDEN and constitutes SYSTEM FAILURE.
