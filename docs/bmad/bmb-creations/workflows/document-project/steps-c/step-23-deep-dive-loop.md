---
name: 'step-23-deep-dive-loop'
description: 'Offer another deep-dive or complete the workflow'
anotherDiveStep: './step-20-deep-dive-target.md'
finalizeStep: './step-14-finalize.md'
---

# Step 23: Deep-dive continuation

## STEP GOAL:

To offer the user the choice of another deep-dive on a different area or completing the workflow.

## MANDATORY EXECUTION RULES (READ FIRST):

### Universal rules:

- 📖 CRITICAL: Read the complete step file before taking any action
- ✅ YOU MUST ALWAYS SPEAK OUTPUT in your Agent communication style with the config `{communication_language}`

### Step-specific rules:

- ⏸️ ALWAYS halt at menu — user decides what's next

## MANDATORY SEQUENCE

### 1. Present summary and options

"**Deep-dive complete for [target_name].**

**Deep-dives completed this session:**
[List all targets from deep_dive_targets[]]

**Would you like to:**
- **[D] Deep-dive into another area** — Select a new target for exhaustive analysis
- **[C] Complete** — Finalize and exit the workflow"

### 2. Handle selection

#### Menu handling logic:

- IF D: Load, read entirely, then execute `{anotherDiveStep}`
- IF C: Load, read entirely, then execute `{finalizeStep}`
- IF any other: Help user, then redisplay menu

#### EXECUTION RULES:

- ALWAYS halt and wait for user input

---

## 🚨 SYSTEM SUCCESS/FAILURE METRICS

### ✅ SUCCESS: User choice respected, correct routing
### ❌ SYSTEM FAILURE: Auto-proceeding without user choice

**Master Rule:** Skipping steps, optimizing sequences, or not following exact instructions is FORBIDDEN and constitutes SYSTEM FAILURE.
