---
name: 'step-20-deep-dive-target'
description: 'Identify the target area for deep-dive exhaustive analysis'
nextStepFile: './step-21-deep-dive-scan.md'
---

# Step 20: Deep-dive target selection

## STEP GOAL:

To identify and confirm the target area for an exhaustive deep-dive analysis — a specific module, feature, or directory path.

## MANDATORY EXECUTION RULES (READ FIRST):

### Universal rules:

- 📖 CRITICAL: Read the complete step file before taking any action
- ⚙️ TOOL/SUBPROCESS FALLBACK: If any instruction references a subprocess, subagent, or tool you do not have access to, you MUST still achieve the outcome in your main context thread
- ✅ YOU MUST ALWAYS SPEAK OUTPUT in your Agent communication style with the config `{communication_language}`

### Step-specific rules:

- 🎯 Focus ONLY on target identification — no scanning yet
- 💬 Suggest areas based on project structure
- ⏸️ Wait for user to confirm or provide custom target

## MANDATORY SEQUENCE

### 1. Suggest deep-dive targets

Based on project structure and any existing documentation:

"**Deep-dive analysis — select a target area for exhaustive scanning.**

**Suggested areas based on your project:**
[List 3-5 key directories/modules with brief description]

**Already deep-dived:**
[List from state file deep_dive_targets[], or 'None' if first deep-dive]

Enter a directory path, module name, or select from suggestions:"

### 2. Validate target

Verify the selected path/module exists. If not found:
"I couldn't find that path. Did you mean [suggestions]?"

### 3. Confirm scope

"**Deep-dive target confirmed:**
- **Path:** `[target_path]`
- **Estimated files:** [count files in directory]
- **This will be an exhaustive scan** — every file read and analyzed in detail.

Ready to begin?"

### 4. Present MENU OPTIONS

Display: "Select: [C] Continue to exhaustive scan"

#### Menu handling logic:

- IF C: Store target in state file, then load, read entirely, then execute `{nextStepFile}`
- IF any other: Help user adjust target, then redisplay menu

#### EXECUTION RULES:

- ALWAYS halt and wait for user input

---

## 🚨 SYSTEM SUCCESS/FAILURE METRICS

### ✅ SUCCESS: Target confirmed, path validated, state updated
### ❌ SYSTEM FAILURE: Beginning scan before confirmation

**Master Rule:** Skipping steps, optimizing sequences, or not following exact instructions is FORBIDDEN and constitutes SYSTEM FAILURE.
