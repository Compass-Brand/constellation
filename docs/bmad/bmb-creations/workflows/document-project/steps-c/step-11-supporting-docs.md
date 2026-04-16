---
name: 'step-11-supporting-docs'
description: 'Generate remaining conditional supporting docs (overview, component inventory, API contracts, data models, deployment, contribution)'
nextStepFile: './step-12-master-index.md'
overviewTemplate: '../templates/project-overview-template.md'
apiTemplate: '../templates/api-contracts-template.md'
dataModelsTemplate: '../templates/data-models-template.md'
docStandards: '../data/doc-standards.md'
---

# Step 11: Generate supporting documentation

## STEP GOAL:

To generate the remaining supporting documentation files — project overview, component inventory, API contracts, data models, deployment guide, and contribution guide — based on what the project type requires.

## MANDATORY EXECUTION RULES (READ FIRST):

### Universal rules:

- 📖 CRITICAL: Read the complete step file before taking any action
- ⚙️ TOOL/SUBPROCESS FALLBACK: If any instruction references a subprocess, subagent, or tool you do not have access to, you MUST still achieve the outcome in your main context thread
- ✅ YOU MUST ALWAYS SPEAK OUTPUT in your Agent communication style with the config `{communication_language}`

### Step-specific rules:

- 🎯 Generate ONE doc at a time, write to disk, purge, then next
- 💾 WRITE each doc immediately after generation
- 🧹 PURGE after EACH doc — do not accumulate multiple docs in context
- 📋 Only generate docs that are applicable based on CSV flags and scan results
- 📋 Follow Diataxis doc type for each: reference format for API/data, how-to for guides

## MANDATORY SEQUENCE

### 1. Determine which docs to generate

Based on scan results from step-06 and project type flags:

| Document | Generate if |
|----------|-----------|
| `project-overview.md` | Always |
| `component-inventory.md` | `requires_ui_components` = true AND components found |
| `api-contracts.md` | `requires_api_scan` = true AND APIs found |
| `data-models.md` | `requires_data_models` = true AND models found |
| `deployment-guide.md` | `requires_deployment_config` = true AND deploy configs found |
| `contribution-guide.md` | Contributing patterns found (CONTRIBUTING.md, PR templates) |

### 2. Generate each applicable doc (one at a time)

For each applicable document:

1. Load the appropriate template (if one exists) and `{docStandards}`
2. Synthesize from scan findings stored in state file
3. Apply Diataxis format:
   - **API contracts** → Reference format (exhaustive, consistent, code examples)
   - **Data models** → Reference format with ER diagram (Mermaid)
   - **Component inventory** → Reference format (catalog style)
   - **Project overview** → Explanation format (understanding-oriented)
   - **Deployment guide** → How-to format (steps, verification)
   - **Contribution guide** → How-to format (steps for contributing)
4. **WRITE** to `{output_folder}/[filename].md`
5. Update state file `documents_generated[]`
6. **PURGE** detailed data for this doc from context

For multi-part projects, generate per-part where applicable (e.g., `component-inventory-{part_id}.md`).

### 3. Report generation summary

"**Supporting documentation generated:**

[List each generated doc with checkmark]

**Skipped (not applicable):**
[List skipped docs with reason]"

### 4. Update state file and proceed

Update `completed_steps` with step-11.

→ Auto-proceed: Load, read entirely, then execute `{nextStepFile}`

---

## 🚨 SYSTEM SUCCESS/FAILURE METRICS

### ✅ SUCCESS: Each applicable doc written to disk individually, context purged between docs
### ❌ SYSTEM FAILURE: Generating docs for FALSE-flagged areas, accumulating multiple docs in context

**Master Rule:** Skipping steps, optimizing sequences, or not following exact instructions is FORBIDDEN and constitutes SYSTEM FAILURE.
