---
name: 'step-10-architecture'
description: 'Generate architecture documentation with C4 model diagrams in Mermaid'
nextStepFile: './step-11-supporting-docs.md'
architectureTemplate: '../templates/architecture-template.md'
docStandards: '../data/doc-standards.md'
---

# Step 10: Generate architecture documentation

## STEP GOAL:

To generate `architecture.md` (per-part if multi-part) with C4 model diagrams rendered in Mermaid, covering system context, containers, components, key design decisions, and data flow.

## MANDATORY EXECUTION RULES (READ FIRST):

### Universal rules:

- 📖 CRITICAL: Read the complete step file before taking any action
- ⚙️ TOOL/SUBPROCESS FALLBACK: If any instruction references a subprocess, subagent, or tool you do not have access to, you MUST still achieve the outcome in your main context thread
- ✅ YOU MUST ALWAYS SPEAK OUTPUT in your Agent communication style with the config `{communication_language}`

### Step-specific rules:

- 🎯 Generate architecture docs following C4 model with Mermaid diagrams
- 💾 WRITE to disk immediately
- 🧹 PURGE after writing
- 📋 Include at minimum: Context (C4 L1) and Container (C4 L2) diagrams
- 📋 For deep/exhaustive scans: also include Component (C4 L3) diagrams
- 📋 Use Mermaid C4 syntax (C4Context, C4Container, C4Component)

## MANDATORY SEQUENCE

### 1. Synthesize architecture from collected data

Using findings from steps 03-06 (project classification, tech stack, conditional scan results), build the architecture model:

**C4 Level 1 — System context:**
- The system and its users/external systems
- How users interact with the system
- External dependencies (APIs, databases, services)

**C4 Level 2 — Container:**
- Major containers (frontend, backend, database, etc.)
- Technology choices per container
- Communication between containers

**C4 Level 3 — Component (deep/exhaustive only):**
- Key components within each container
- Component responsibilities and interfaces
- Dependencies between components

### 2. Identify architectural decisions

If architectural decisions are discoverable from:
- Config files (framework choices, database selections)
- Directory structure (architecture patterns)
- Existing ADR docs found in step-04
- Comments or documentation in code

Document as informal ADRs with: context, decision, rationale, consequences.

### 3. Fill architecture template

Load `{architectureTemplate}` and `{docStandards}`.

Generate Mermaid diagrams for each C4 level. Example:

```mermaid
C4Context
    title System context diagram
    Person(user, "User", "Interacts with the system")
    System(system, "System Name", "System description")
    System_Ext(ext, "External System", "External dependency")
    Rel(user, system, "Uses")
    Rel(system, ext, "Calls API")
```

### 4. Write to disk

Write `{output_folder}/architecture.md` (or per-part: `architecture-{part_id}.md`).

Update state file with document metadata including source_paths covering the entire project structure.

### 5. Purge and proceed

**PURGE** detailed architecture analysis. Keep summary only.

→ Auto-proceed: Load, read entirely, then execute `{nextStepFile}`

---

## 🚨 SYSTEM SUCCESS/FAILURE METRICS

### ✅ SUCCESS: Architecture doc with C4 Mermaid diagrams written, state updated
### ❌ SYSTEM FAILURE: No Mermaid diagrams, not following C4 model levels

**Master Rule:** Skipping steps, optimizing sequences, or not following exact instructions is FORBIDDEN and constitutes SYSTEM FAILURE.
