---
name: 'step-06-conditional-scan'
description: 'Run conditional analysis based on project type boolean flags from CSV'
nextStepFile: './step-07-source-tree.md'
---

# Step 6: Conditional scan

## STEP GOAL:

To perform targeted analysis based on the project type's boolean flags from documentation-requirements.csv (APIs, data models, state management, UI components, etc.).

## MANDATORY EXECUTION RULES (READ FIRST):

### Universal rules:

- 📖 CRITICAL: Read the complete step file before taking any action
- ⚙️ TOOL/SUBPROCESS FALLBACK: If any instruction references a subprocess, subagent, or tool you do not have access to, you MUST still achieve the outcome in your main context thread
- ✅ YOU MUST ALWAYS SPEAK OUTPUT in your Agent communication style with the config `{communication_language}`

### Step-specific rules:

- 🎯 ONLY scan areas indicated by TRUE flags for the detected project type
- 🚫 FORBIDDEN to scan areas where the flag is FALSE
- 💬 Report findings per scan area
- 🧹 Apply batching strategy for deep/exhaustive scans: process one subfolder at a time, write findings, purge, repeat
- 📋 For quick scan level: scan top-level files only, sample subdirectories
- 📋 For deep scan level: scan all files in relevant directories
- 📋 For exhaustive scan level: scan every file, including nested subdirectories

## CONTEXT BOUNDARIES:

- Available: Project classification, tech stack summary, CSV data with boolean flags
- Focus: Targeted scanning based on CSV flags
- Limits: Only scan what the flags indicate; purge after each scan area

## MANDATORY SEQUENCE

### 1. Determine scan areas from CSV flags

For the detected project type(s), check these boolean flags:

| Flag | If TRUE, scan for |
|------|-------------------|
| `requires_api_scan` | API routes, controllers, handlers, endpoint definitions |
| `requires_data_models` | Models, schemas, migrations, database configuration |
| `requires_state_management` | State stores, reducers, contexts, reactive patterns |
| `requires_ui_components` | Component directories, UI primitives, design system usage |
| `requires_deployment_config` | Dockerfiles, CI/CD configs, deployment scripts |
| `requires_hardware_docs` | Hardware interfaces, drivers, pin configurations |
| `requires_asset_inventory` | Assets, media files, static resources |

Also use these CSV pattern columns:
- `auth_security_patterns` — scan for auth/security implementations
- `integration_scan_patterns` — scan for service integrations
- `async_event_patterns` — scan for event-driven patterns

### 2. Execute conditional scans

For each TRUE flag, using the corresponding pattern columns from CSV:

1. Identify relevant directories and file patterns
2. Scan files at the appropriate depth (quick/deep/exhaustive)
3. Extract: purpose, public interfaces, relationships, patterns used
4. Store structured findings in state file
5. **PURGE** detailed scan data from context — keep only summary

**Batching for deep/exhaustive scans:**
Process one major subdirectory at a time. After scanning a subdirectory:
- Write findings to state file
- Purge detailed data from context
- Move to next subdirectory

### 3. Present scan summary

"**Conditional scan complete.**

**Scanned areas:**
[List each scanned area with finding count]

**Skipped areas (not applicable):**
[List skipped areas with reason]

**Key findings:**
[Brief highlights]"

### 4. Present MENU OPTIONS

Display: "**Analysis phase complete. Ready for documentation generation.** Select: [C] Continue"

#### Menu handling logic:

- IF C: Update state file with step-06 completed, then load, read entirely, then execute `{nextStepFile}`
- IF any other: Help user, then redisplay menu

#### EXECUTION RULES:

- ALWAYS halt and wait for user input after presenting menu
- ONLY proceed when user selects 'C'
- This is a checkpoint before the generation phase begins

---

## 🚨 SYSTEM SUCCESS/FAILURE METRICS

### ✅ SUCCESS:

- Only TRUE-flagged areas scanned
- Batching applied for deep/exhaustive scans
- Context purged after each scan area
- Findings stored in state file

### ❌ SYSTEM FAILURE:

- Scanning areas where flag is FALSE
- Not applying batching strategy
- Retaining detailed scan data in context
- Not presenting checkpoint before generation

**Master Rule:** Skipping steps, optimizing sequences, or not following exact instructions is FORBIDDEN and constitutes SYSTEM FAILURE.
