---
name: 'step-02-mode-select'
description: 'Check for existing documentation and select workflow mode'
initialScanStep: './step-03-detect-project.md'
deepDiveStep: './step-20-deep-dive-target.md'
updateStep: './step-30-update-detect.md'
---

# Step 2: Mode selection

## STEP GOAL:

To check for existing documentation in the output folder and present the appropriate mode options (initial scan, re-scan, update, deep-dive) based on what exists.

## MANDATORY EXECUTION RULES (READ FIRST):

### Universal rules:

- 📖 CRITICAL: Read the complete step file before taking any action
- ⚙️ TOOL/SUBPROCESS FALLBACK: If any instruction references a subprocess, subagent, or tool you do not have access to, you MUST still achieve the outcome in your main context thread
- ✅ YOU MUST ALWAYS SPEAK OUTPUT in your Agent communication style with the config `{communication_language}`

### Step-specific rules:

- 🎯 Focus ONLY on mode determination — no scanning yet
- 🚫 FORBIDDEN to begin any analysis
- 💬 Present clear options based on project state
- ⏸️ ALWAYS halt at menu and wait for user input

## CONTEXT BOUNDARIES:

- Available: Config values, documentation-requirements.csv loaded in step-01
- Focus: Mode selection and scan level
- Limits: Do not begin scanning

## MANDATORY SEQUENCE

### 1. Check for existing documentation

Search `{output_folder}` for `index.md`.

**Also check for:**
- `project-scan-report.json` (state file with git_commit_hash)
- Any generated `.md` files

### 2. Present mode options

**IF NO existing documentation found:**

"**No existing documentation found.** This will be a fresh scan.

**Select scan depth:**
- **[Q]uick scan** — Fast overview, key files only (~5-15 min)
- **[D]eep scan** — Thorough analysis of all major areas (~15-45 min)
- **[E]xhaustive scan** — Every file analyzed, maximum detail (~30-120 min)
- **[X] Cancel**"

**IF existing documentation found:**

"**Existing documentation found** in `{output_folder}`.

**What would you like to do?**
- **[R]e-scan entire project** — Full rescan, regenerate all documentation
- **[U]pdate changed areas** — Detect changes since last scan, update affected docs only
- **[D]eep-dive into specific area** — Exhaustive analysis of a particular module/feature
- **[X] Cancel**"

### 3. Handle selection

#### Menu handling logic:

**IF Q (Quick scan):**
- Set mode = `initial_scan`, scan_level = `quick` in state file
- Initialize state file with mode, scan_level, timestamps, git commit hash
- Load, read entirely, then execute `{initialScanStep}`

**IF D (Deep scan) or fresh start with D:**
- Set mode = `initial_scan`, scan_level = `deep` in state file
- Initialize state file
- Load, read entirely, then execute `{initialScanStep}`

**IF E (Exhaustive scan):**
- Set mode = `initial_scan`, scan_level = `exhaustive` in state file
- Initialize state file
- Load, read entirely, then execute `{initialScanStep}`

**IF R (Re-scan):**
- Set mode = `full_rescan`, scan_level = `deep` in state file
- Re-initialize state file (preserve deep_dive_targets if any)
- Load, read entirely, then execute `{initialScanStep}`

**IF U (Update):**
- Set mode = `update` in state file
- Requires git repo and prior state file with git_commit_hash
- If not a git repo or no prior hash: "Update mode requires a git repository with a previous scan. Would you like to do a full re-scan instead?"
- Load, read entirely, then execute `{updateStep}`

**IF D (Deep-dive, existing docs context):**
- Set mode = `deep_dive`, scan_level = `exhaustive` in state file
- Load, read entirely, then execute `{deepDiveStep}`

**IF X:**
- Exit workflow

**IF any other:**
- Help user, then redisplay menu

#### EXECUTION RULES:

- ALWAYS halt and wait for user input after presenting menu
- Initialize/update state file before loading next step

---

## 🚨 SYSTEM SUCCESS/FAILURE METRICS

### ✅ SUCCESS:

- Existing docs correctly detected
- Appropriate options presented
- State file initialized with correct mode and scan level
- Git commit hash captured for future update mode

### ❌ SYSTEM FAILURE:

- Offering update mode when no prior state exists
- Not initializing state file before proceeding
- Beginning analysis before mode is selected

**Master Rule:** Skipping steps, optimizing sequences, or not following exact instructions is FORBIDDEN and constitutes SYSTEM FAILURE.
