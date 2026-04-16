---
name: 'step-09-multi-part'
description: 'Analyze cross-part communication and generate integration docs (conditional — skip for monoliths)'
nextStepFile: './step-10-architecture.md'
---

# Step 9: Multi-part integration (conditional)

## STEP GOAL:

To analyze cross-part communication patterns and generate integration documentation. **SKIP this step entirely if the project is a monolith/single-part.**

## MANDATORY EXECUTION RULES (READ FIRST):

### Universal rules:

- 📖 CRITICAL: Read the complete step file before taking any action
- ⚙️ TOOL/SUBPROCESS FALLBACK: If any instruction references a subprocess, subagent, or tool you do not have access to, you MUST still achieve the outcome in your main context thread
- ✅ YOU MUST ALWAYS SPEAK OUTPUT in your Agent communication style with the config `{communication_language}`

### Step-specific rules:

- 🎯 CONDITIONAL: Skip if project is monolith/single-part
- 💾 WRITE integration docs to disk immediately
- 🧹 PURGE after writing

## MANDATORY SEQUENCE

### 1. Check if applicable

Read `project_classification.structure_type` from state file.

**IF monolith or single-part:**
"**Skipping multi-part integration analysis** — single-part project."
→ Auto-proceed: Load, read entirely, then execute `{nextStepFile}`

**IF monorepo or multi-part:**
Continue to step 2.

### 2. Analyze cross-part communication

For each pair of connected parts, identify:
- Communication protocol (REST, GraphQL, gRPC, IPC, message queues, shared filesystem)
- Shared types/interfaces
- Integration entry points
- Data contracts between parts
- Event-driven connections

Use `integration_scan_patterns` from CSV.

### 3. Generate integration documentation

Write `{output_folder}/integration-architecture.md`:
- Communication patterns between parts
- Shared data contracts
- Integration points with sequence diagrams (Mermaid)
- Deployment dependencies between parts

Write `{output_folder}/project-parts.json`:
- Machine-readable structure metadata for each part

### 4. Update state file and proceed

Update state file. Purge detailed integration data.

→ Auto-proceed: Load, read entirely, then execute `{nextStepFile}`

---

## 🚨 SYSTEM SUCCESS/FAILURE METRICS

### ✅ SUCCESS: Correctly skipped for monolith OR integration docs generated for multi-part
### ❌ SYSTEM FAILURE: Generating integration docs for single-part project

**Master Rule:** Skipping steps, optimizing sequences, or not following exact instructions is FORBIDDEN and constitutes SYSTEM FAILURE.
