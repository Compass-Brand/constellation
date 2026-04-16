---
name: 'step-03-detect-project'
description: 'Detect project structure type and classify project type(s) using CSV patterns'
nextStepFile: './step-04-discover-docs.md'
---

# Step 3: Detect project structure

## STEP GOAL:

To classify the project as monolith/monorepo/multi-part, identify project type(s) from the CSV pattern matching, and confirm the classification with the user.

## MANDATORY EXECUTION RULES (READ FIRST):

### Universal rules:

- 📖 CRITICAL: Read the complete step file before taking any action
- ⚙️ TOOL/SUBPROCESS FALLBACK: If any instruction references a subprocess, subagent, or tool you do not have access to, you MUST still achieve the outcome in your main context thread
- ✅ YOU MUST ALWAYS SPEAK OUTPUT in your Agent communication style with the config `{communication_language}`

### Step-specific rules:

- 🎯 Focus on structure detection and type classification only
- 🚫 FORBIDDEN to begin content analysis or doc generation
- 💬 Present findings clearly and get user confirmation
- 📋 Use CSV data loaded in step-01 for pattern matching

## CONTEXT BOUNDARIES:

- Available: documentation-requirements.csv (loaded in step-01), project root path, config values
- Focus: Project structure and type classification
- Limits: Do not analyze file contents beyond what's needed for detection

## MANDATORY SEQUENCE

### 1. Detect repository structure

Scan the project root to determine structure type:

**Monorepo indicators:**
- Workspace config: `pnpm-workspace.yaml`, `lerna.json`, `nx.json`, `turbo.json`, `go.work`, `rush.json`
- Multiple package directories with their own manifests

**Multi-part indicators:**
- Distinct directories with separate tech stacks (e.g., `frontend/` + `backend/`, `src-tauri/` + `src/`)
- Different manifest files in different directories

**Monolith indicators:**
- Single manifest at root
- No workspace configuration
- Single tech stack throughout

### 2. Identify project type(s)

For each part (or the single project), match against the 12 CSV project types using:

1. **key_file_patterns**: Check which patterns match files at project root (or part root)
2. **critical_directories**: Check which critical directory patterns exist
3. **entry_point_patterns**: Verify entry points match

Score each project type by number of matching patterns. The highest-scoring type(s) are the classification.

### 3. Present classification for confirmation

"**Project classification:**

**Structure:** [monolith / monorepo / multi-part with N parts]
{{#if multi-part}}
**Parts detected:**
- **[part_name]** (`[path]`) — Type: [project_type], Stack: [key indicators]
- **[part_name]** (`[path]`) — Type: [project_type], Stack: [key indicators]
{{/if}}
**Project type(s):** [web, backend, desktop, etc.]
**Confidence:** [high/medium based on match score]

Does this look right? If not, what should be adjusted?"

### 4. Store classification in state file

After user confirms (or adjusts), update state file:
- `project_classification.structure_type`
- `project_classification.project_types[]`
- `project_classification.parts[]` (if multi-part)
- `project_classification.primary_language`
- `project_classification.architecture_type`

Update `completed_steps` with step-03 entry.

### 5. Present MENU OPTIONS

Display: "**Classification confirmed. Select:** [C] Continue to documentation discovery"

#### Menu handling logic:

- IF C: Update state file, then load, read entirely, then execute `{nextStepFile}`
- IF any other: Help user adjust classification, then redisplay menu

#### EXECUTION RULES:

- ALWAYS halt and wait for user input after presenting menu
- ONLY proceed to next step when user selects 'C'

---

## 🚨 SYSTEM SUCCESS/FAILURE METRICS

### ✅ SUCCESS:

- Structure type correctly detected
- Project type(s) identified via CSV pattern matching
- User confirmed classification
- State file updated with classification

### ❌ SYSTEM FAILURE:

- Guessing project type without CSV pattern matching
- Not confirming classification with user
- Proceeding without updating state file

**Master Rule:** Skipping steps, optimizing sequences, or not following exact instructions is FORBIDDEN and constitutes SYSTEM FAILURE.
