---
name: 'step-13-review'
description: 'Run two-layer review, detect incomplete docs, offer to generate missing items'
nextStepFile: './step-14-finalize.md'
docStandards: '../data/doc-standards.md'
---

# Step 13: Review and validate

## STEP GOAL:

To run a two-layer review (content quality + mechanical health) across all generated documentation, detect incomplete documents, and offer to generate missing items before finalization.

## MANDATORY EXECUTION RULES (READ FIRST):

### Universal rules:

- 📖 CRITICAL: Read the complete step file before taking any action
- ⚙️ TOOL/SUBPROCESS FALLBACK: If any instruction references a subprocess, subagent, or tool you do not have access to, you MUST still achieve the outcome in your main context thread
- ✅ YOU MUST ALWAYS SPEAK OUTPUT in your Agent communication style with the config `{communication_language}`

### Step-specific rules:

- 🎯 Two-layer review: content quality AND mechanical health
- 💬 Present findings clearly with severity levels
- 📋 Detect `_(To be generated)_` markers as incomplete items
- ⏸️ ALWAYS halt at menu — this is a quality gate

## MANDATORY SEQUENCE

### 1. Run Layer 1: Content quality review

For each generated document (read from `documents_generated[]` in state file):

- **Right sections for doc type?** (reference docs have exhaustive format, how-to has steps/verification)
- **Accurate against codebase?** (spot-check key claims against actual files)
- **Audience-appropriate?** (developer-facing, not end-user)
- **Code examples present?** (where applicable — configs, commands, API calls)
- **Diataxis format followed?** (correct quadrant for doc type)

### 2. Run Layer 2: Mechanical health review

Across all generated documents:

- **Broken links?** (check every internal `[text](path)` link resolves)
- **Stale content?** (references to files/dirs that don't exist)
- **Consistent terminology?** (same names used across docs)
- **Proper formatting?** (sentence case headings, labeled code fences, semantic heading hierarchy)
- **Orphaned references?** (docs mentioned in index but not generated)
- **Incomplete markers?** (detect `_(To be generated)_` placeholders)

### 3. Present review findings

"**Documentation Review Results:**

**Layer 1 — Content quality:**
- Critical issues: [count]
- Warnings: [count]
[List each issue with severity and location]

**Layer 2 — Mechanical health:**
- Broken links: [count]
- Formatting issues: [count]
- Incomplete markers: [count]
[List each issue]

**Incomplete documents available to generate:**
[List docs with `_(To be generated)_` markers]"

### 4. Present MENU OPTIONS

Display: "**Review complete.** Select:
[G] Generate a missing document
[F] Fix an issue
[V] Re-validate after changes
[C] Continue to finalization
[X] Exit (keep docs as-is)"

#### Menu handling logic:

- IF G: Ask which missing doc to generate. Generate it (following same write-as-you-go pattern), update index.md, then redisplay this menu
- IF F: Ask which issue to fix. Apply fix, then redisplay this menu
- IF V: Re-run Layer 1 and Layer 2 checks, then redisplay this menu
- IF C: Update state file, then load, read entirely, then execute `{nextStepFile}`
- IF X: Update state file with review status, exit workflow
- IF any other: Help user, then redisplay menu

#### EXECUTION RULES:

- ALWAYS halt and wait for user input after presenting menu
- This is the quality gate — user must explicitly choose to proceed
- Loop as many times as user wants (G/F/V cycle)

---

## 🚨 SYSTEM SUCCESS/FAILURE METRICS

### ✅ SUCCESS: Both review layers executed, findings presented, user made informed decision
### ❌ SYSTEM FAILURE: Skipping either review layer, auto-proceeding without user choice

**Master Rule:** Skipping steps, optimizing sequences, or not following exact instructions is FORBIDDEN and constitutes SYSTEM FAILURE.
