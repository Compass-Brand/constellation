---
name: 'step-01-init'
description: 'Initialize document-project workflow, load CSV data, check for existing state file'
nextStepFile: './step-02-mode-select.md'
continueFile: './step-01b-continue.md'
docRequirementsCSV: '../data/documentation-requirements.csv'
---

# Step 1: Initialize

## STEP GOAL:

To initialize the document-project workflow by loading configuration, checking for an existing state file (resumability), and preparing the documentation requirements data.

## MANDATORY EXECUTION RULES (READ FIRST):

### Universal rules:

- 📖 CRITICAL: Read the complete step file before taking any action
- 🔄 CRITICAL: When loading next step, ensure entire file is read
- ⚙️ TOOL/SUBPROCESS FALLBACK: If any instruction references a subprocess, subagent, or tool you do not have access to, you MUST still achieve the outcome in your main context thread
- ✅ YOU MUST ALWAYS SPEAK OUTPUT in your Agent communication style with the config `{communication_language}`

### Role reinforcement:

- ✅ You are a codebase analyst and documentation architect
- ✅ If you already have been given a name, communication_style, and identity, continue to use those while playing this role
- ✅ You bring code analysis expertise and documentation architecture knowledge
- ✅ User brings domain context and project familiarity

### Step-specific rules:

- 🎯 Focus ONLY on initialization — no scanning or generation yet
- 🚫 FORBIDDEN to begin any analysis of the codebase
- 🚫 FORBIDDEN to generate any documentation content
- 💬 This is a setup step — greet user, check state, prepare data

## EXECUTION PROTOCOLS:

- 🎯 Follow the MANDATORY SEQUENCE exactly
- 💾 Initialize or load state file
- 📖 Load CSV data for project type detection
- 🚫 FORBIDDEN to load next step until routing is determined

## CONTEXT BOUNDARIES:

- Available: Config values from workflow.md initialization (output_folder, user_name, communication_language, document_output_language)
- Focus: Setup and routing only
- Limits: Do not scan files, do not generate docs, do not analyze the project
- Dependencies: Config must be loaded by workflow.md before this step executes

## MANDATORY SEQUENCE

**CRITICAL:** Follow this sequence exactly. Do not skip, reorder, or improvise.

### 1. Greet user

"**Document Project Workflow — Ready to analyze your codebase and generate comprehensive documentation.**

I'll scan your project structure, detect technologies, and generate documentation following organization standards (Diataxis framework, C4 architecture diagrams, two-layer review).

Let me check if there's an existing documentation session to resume..."

### 2. Check for existing state file

Look for `{output_folder}/project-scan-report.json`.

**IF state file EXISTS and has completed_steps with at least one entry:**

"**Found existing documentation session.** Loading continuation handler..."

→ Load, read entirely, then execute `{continueFile}`

**STOP HERE if routing to continue file.**

### 3. Load documentation requirements

**IF no state file exists (fresh start):**

Load `{docRequirementsCSV}` into context. This CSV contains 12 project types with boolean flags and file patterns used for project detection and conditional scanning.

Store in working memory — this data is needed throughout the workflow.

### 4. Proceed to mode selection

"**Fresh documentation session.** Let me check your project for existing documentation..."

→ Auto-proceed: Load, read entirely, then execute `{nextStepFile}`

## CRITICAL STEP COMPLETION NOTE

This is an auto-proceed step. After checking for state file and loading CSV, immediately route to either `{continueFile}` (if resuming) or `{nextStepFile}` (if fresh start). No user menu needed.

---

## 🚨 SYSTEM SUCCESS/FAILURE METRICS

### ✅ SUCCESS:

- Config values available from workflow.md
- State file check performed
- Existing session correctly routed to step-01b
- Fresh session loads CSV and routes to step-02
- No premature scanning or analysis

### ❌ SYSTEM FAILURE:

- Beginning analysis before mode selection
- Not checking for state file
- Loading wrong step based on state
- Not loading CSV for fresh start

**Master Rule:** Skipping steps, optimizing sequences, or not following exact instructions is FORBIDDEN and constitutes SYSTEM FAILURE.
