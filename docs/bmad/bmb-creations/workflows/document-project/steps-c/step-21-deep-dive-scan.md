---
name: 'step-21-deep-dive-scan'
description: 'Exhaustive scan of target area — read every file, extract exports/imports/patterns/side-effects'
nextStepFile: './step-22-deep-dive-generate.md'
---

# Step 21: Deep-dive exhaustive scan

## STEP GOAL:

To perform a literal exhaustive scan of every file in the target area — extracting exports, imports, patterns, side effects, errors, TODOs, dependencies, and building a complete file inventory.

## MANDATORY EXECUTION RULES (READ FIRST):

### Universal rules:

- 📖 CRITICAL: Read the complete step file before taking any action
- ⚙️ TOOL/SUBPROCESS FALLBACK: If any instruction references a subprocess, subagent, or tool you do not have access to, you MUST still achieve the outcome in your main context thread
- ✅ YOU MUST ALWAYS SPEAK OUTPUT in your Agent communication style with the config `{communication_language}`

### Step-specific rules:

- 🎯 LITERAL full-file review required — sampling/guessing FORBIDDEN
- 🧹 Apply batching: process files in groups, write findings, purge, continue
- 📋 For each file: exports, imports, dependents, key code snippets, patterns, state, side effects, error handling, testing info, TODOs

## MANDATORY SEQUENCE

### 1. List all files in target

Enumerate every file in the target path. Sort by dependency order if possible.

### 2. Process files in batches

For each batch of files (5-10 files depending on size):

1. **Read each file completely** — no sampling
2. Extract per-file:
   - Purpose and responsibility
   - Exports (functions, types, constants) with signatures
   - Imports and why each is needed
   - Files that depend on this file (dependents)
   - Key code snippets showing important logic
   - Design patterns used
   - State management approach
   - Side effects (API calls, file I/O, event emission)
   - Error handling approach
   - Testing info (test file location, coverage, approach)
   - TODOs and comments of note
3. **Write batch findings** to a temporary structured format
4. **PURGE** file contents from context — keep only structured findings

### 3. Analyze relationships

After all files processed, from the stored findings:
- Build dependency graph (imports/exports relationships)
- Trace data flow through the module
- Identify integration points with code outside the target area
- Find circular dependencies
- Identify entry points (not imported by others) and leaf nodes (don't import others)

### 4. Search for related code

Search OUTSIDE the target area for:
- Similar patterns and implementations
- Reusable utilities that could benefit this module
- Reference implementations to follow

### 5. Store findings and proceed

Store all findings in state file under `deep_dive_targets[]`.

→ Auto-proceed: Load, read entirely, then execute `{nextStepFile}`

---

## 🚨 SYSTEM SUCCESS/FAILURE METRICS

### ✅ SUCCESS: Every file read (not sampled), findings structured, relationships mapped
### ❌ SYSTEM FAILURE: Sampling files instead of reading completely, not batching

**Master Rule:** Deep-dive requires LITERAL exhaustive review. Sampling or guessing is FORBIDDEN.
