---
conversionFrom: 'C:\Users\Trevor Leigh\Desktop\compass-brand\constellation\_bmad\bmm\workflows\document-project'
originalFormat: 'Legacy (workflow.yaml + instructions.md with XML-style workflow tags)'
stepsCompleted: ['step-00-conversion', 'step-02-classification', 'step-03-requirements', 'step-04-tools', 'step-05-plan-review', 'step-06-design', 'step-07-foundation', 'step-08-build-step-01', 'step-09-build-remaining', 'step-10-confirmation', 'step-11-completion']
created: 2026-02-13
completionDate: 2026-02-13
status: COMPLETE
approvedDate: 2026-02-13
---

# Workflow Creation Plan

## Conversion Source

**Original Path:** `_bmad/bmm/workflows/document-project`
**Original Format:** workflow.yaml config + instructions.md XML-style router + sub-workflow YAML configs + sub-workflow instruction files
**Detected Structure:** Router pattern delegating to 2 specialized sub-workflows (full-scan, deep-dive), with 5 Handlebars templates, 1 CSV data file (documentation requirements), 1 JSON schema (state file), and 1 validation checklist

---

## Original Workflow Analysis

### Goal (from source)

Analyzes and documents brownfield projects by scanning codebase, architecture, and patterns to create comprehensive reference documentation for AI-assisted development.

### Original Steps (Complete List)

**Router (instructions.md):**

**Step 1:** Validate Workflow Status - Invoke workflow-status to check project config and sequencing
**Step 2:** Check Resumability - Look for existing state file (project-scan-report.json), offer resume/fresh/cancel
**Step 3:** Determine Workflow Mode - Check for existing docs (index.md), offer rescan/deep-dive/cancel; route to appropriate sub-workflow
**Step 4:** Update Status and Complete - Mark workflow complete in status tracker, display summary and next steps

**Full Scan Sub-Workflow (full-scan-instructions.md):**

**Step 0.5:** Load Documentation Requirements - Load CSV data for all 12 project types (skip on resume)
**Step 0.6:** Check Existing Docs / Select Scan Level - Offer quick/deep/exhaustive scan depth; initialize state file
**Step 1:** Detect Project Structure - Classify as monolith/monorepo/multi-part; identify project types via CSV patterns
**Step 2:** Discover Existing Documentation - Scan for READMEs, architecture docs, etc.; gather user context
**Step 3:** Analyze Technology Stack - Parse manifests, determine frameworks/languages/versions; identify architecture patterns
**Step 4:** Conditional Analysis - Scan APIs, data models, state management, UI components, hardware, assets based on project type boolean flags; apply batching strategy for deep/exhaustive scans
**Step 5:** Generate Source Tree - Create annotated directory tree with critical folders, entry points, integration points
**Step 6:** Extract Dev/Ops Info - Document prerequisites, install, build, test, deploy commands; CI/CD pipeline details
**Step 7:** Multi-Part Integration - Analyze cross-part communication (REST, GraphQL, gRPC, queues); document integration points
**Step 8:** Generate Architecture Docs - Fill architecture templates per part with all collected data
**Step 9:** Generate Supporting Docs - Project overview, component inventory, development guide, deployment guide, contribution guide, API contracts, data models, integration architecture, project-parts.json
**Step 10:** Generate Master Index - Create index.md with navigation, quick reference, links; use `_(To be generated)_` markers for missing docs
**Step 11:** Validate and Review - Run validation checklist; detect incomplete docs; offer to generate missing items; loop until user finalizes
**Step 12:** Finalize - Display completion summary with verification recap and next steps; finalize state file

**Deep Dive Sub-Workflow (deep-dive-instructions.md):**

**Step 13a:** Identify Deep-Dive Area - Suggest areas based on project structure; accept custom path/feature
**Step 13b:** Comprehensive Exhaustive Scan - Read every file in target area; extract exports, imports, patterns, side effects, errors, TODOs; build file inventory
**Step 13c:** Analyze Relationships - Build dependency graph, trace data flow, identify integration points
**Step 13d:** Find Related Code - Search outside scanned area for similar patterns, reuse opportunities, reference implementations
**Step 13e:** Generate Deep-Dive Doc - Fill deep-dive template with all collected data; include contributor checklist (risks, verification, tests)
**Step 13f:** Update Master Index - Add deep-dive link to index.md
**Step 13g:** Offer Continue or Complete - Loop for additional deep-dives or exit

### Output / Deliverable

Comprehensive project documentation suite:
- `index.md` - Master entry point and navigation
- `project-overview.md` - Executive summary
- `source-tree-analysis.md` - Annotated directory structure
- `architecture.md` (per-part if multi-part) - Detailed technical architecture
- `component-inventory.md` (per-part) - UI/component catalog
- `development-guide.md` (per-part) - Local dev setup and workflow
- `api-contracts.md` (optional, per-part) - API endpoints and schemas
- `data-models.md` (optional, per-part) - Database schema and models
- `deployment-guide.md` (optional) - Deployment infrastructure
- `contribution-guide.md` (optional) - Contributing guidelines
- `integration-architecture.md` (if multi-part) - Cross-part communication
- `project-parts.json` (if multi-part) - Machine-readable structure metadata
- `deep-dive-*.md` (if deep-dive mode) - Exhaustive area analysis
- `project-scan-report.json` - State file for resumability

### Input Requirements

- Project root path (user-provided or current working directory)
- Scan level selection (quick/deep/exhaustive)
- User confirmations at classification, existing docs, and review steps
- Config values: output_folder, user_name, communication_language, document_output_language
- Optional: workflow-status integration for sequencing validation

### Key Instructions to LLM

- **Write-as-you-go architecture**: Write each document to disk IMMEDIATELY after generation, validate, then PURGE detailed findings from context (keep only 1-2 sentence summaries)
- **Batching by subfolder**: For deep/exhaustive scans, process one subfolder at a time to manage context window
- **State file tracking**: Update project-scan-report.json after every step for resumability
- **Smart CSV loading**: On resume, load only the needed documentation_requirements row(s) using cached project_type_id(s)
- **Conditional scanning**: Use boolean flags from documentation-requirements.csv to determine what to scan per project type
- **Incomplete doc markers**: Use `_(To be generated)_` convention for missing docs; detect and offer to generate in review step
- **Deep-dive rigor**: Literal full-file review required; sampling/guessing forbidden
- **Context management**: Aggressive purging of detailed data after writing; only high-level summaries retained between steps

---

## Enhancement: Organization Documentation Best Practices

**Source:** `writing-documentation` skill (SKILL.md + 7 reference files + 3 templates)

The converted workflow should incorporate these standards into the documentation it generates:

### Diataxis framework compliance

Generated docs should follow the four-quadrant model:
- **Tutorials** (learning-oriented): Getting-started guides with step-by-step, verifiable outcomes
- **How-To** (task-oriented): Prerequisites, steps, verification, troubleshooting sections
- **Reference** (information-oriented): Exhaustive, consistent format, code examples for every option
- **Explanation** (understanding-oriented): Architecture rationale, design philosophy, trade-offs

Cross-link between quadrants: tutorials link to reference for parameter details, how-to guides link to explanation for rationale.

### Style guide enforcement

All generated documentation must follow:
- Sentence case headings ("Getting started" not "Getting Started")
- Fenced code blocks with language identifiers (never unlabeled)
- Descriptive link text (never "click here")
- Semantic heading hierarchy (one h1, sequential levels, no skipping)
- Tables for structured data with 3+ attributes (max ~10 rows, link to full reference)
- Inline `code` for file names, commands, variable names
- Relative paths for internal links

### Architecture documentation standards

- Use C4 model (Context, Container, Component, Code) for system architecture diagrams
- Default to Mermaid for diagrams (version-controlled, renderable in GitHub/GitLab)
- ADRs in MADR format stored in `docs/architecture/decisions/`
- Component deep-dives include: responsibilities, public interfaces, data flow, dependencies, failure modes, sequence diagrams
- Living documentation: reviewed in PRs, "last reviewed" dates

### Documentation structure patterns

- Match pattern to project size: root-level only, docs folder (Diataxis), or external site
- Monorepo: centralized `docs/` for single team, per-package for multi-team
- Every directory should have an `index.md` introducing the topic and linking to children
- AI context files (CLAUDE.md, AGENTS.md) at project root, separate from `docs/`
- Recommend companion files for OSS: CONTRIBUTING.md, CHANGELOG.md, CODE_OF_CONDUCT.md, LICENSE

### README standards by project type

Use section-checklist matrix:
- **OSS**: Name, badges, install, usage, contributing, license, AI companion files
- **Internal**: Name, install, usage, architecture, gotchas, AI companion files
- **Personal**: Name, install, usage, visual demo
- **Config**: Name, usage, what's here, how to extend, gotchas, last reviewed

### Review and validation

Two-layer review for all generated docs:
- **Layer 1 (Content quality)**: Right sections for doc type, accurate against codebase, audience-appropriate, runnable code examples
- **Layer 2 (Mechanical health)**: No broken links, no stale content, consistent terminology, proper formatting, no orphaned references, accessible markup, complete (no TODO/TBD placeholders)

### Templates available for generation

- `readme-oss.md`, `readme-internal.md`, `readme-personal.md`, `readme-config.md`
- `adr-template.md` (MADR format)
- `guide-tutorial.md` (step-by-step with expected results)
- `guide-howto.md` (prerequisites, steps, verification, troubleshooting)

---

## Enhancement: Update Documentation Mode (NEW)

**Rationale:** The original workflow has three modes — initial scan, full rescan, and deep dive. There is no way to incrementally update documentation after code changes without redoing a full rescan. This wastes time and context window on unchanged areas.

### New mode: `update`

A fourth workflow mode that detects what changed since the last documented state and selectively regenerates only the affected documentation.

### How it works

**Change detection via git:**
- State file stores the git commit hash at time of last documentation run
- On update mode, run `git diff --name-only <last_commit>..HEAD` to get changed files
- Map changed files to affected documentation using the documentation-requirements.csv patterns
- Example: changes in `src/api/routes/` affect `api-contracts.md`; changes in `src/components/` affect `component-inventory.md`

**Mapping changed files to docs:**

| Changed area | Docs to regenerate |
|---|---|
| Package manifests, configs | `project-overview.md`, tech stack sections of `architecture.md` |
| Source tree structure (new/deleted folders) | `source-tree-analysis.md`, `index.md` |
| API routes, controllers, handlers | `api-contracts.md` |
| Models, schemas, migrations | `data-models.md` |
| UI components | `component-inventory.md` |
| CI/CD, Dockerfiles, deploy configs | `deployment-guide.md` |
| Entry points, bootstrap files | `architecture.md` |
| Integration files (clients, services) | `integration-architecture.md` |
| Any file in a deep-dive scope | Affected `deep-dive-*.md` |

**Per-document freshness tracking:**
- Each generated doc includes a YAML frontmatter block with `last_reviewed`, `source_commit`, and `source_paths` (the files/directories it was generated from)
- State file tracks per-document metadata: `{ "file": "api-contracts.md", "source_commit": "abc123", "source_paths": ["src/api/"], "generated_at": "2026-02-13T..." }`
- Update mode compares each doc's `source_commit` against current HEAD to determine staleness

**Update workflow steps:**
1. Load state file and extract last commit hash and per-doc metadata
2. Run git diff to identify changed files
3. Map changes to affected docs using pattern matching
4. Present user with list of stale docs and what changed
5. User selects which to regenerate (or "all stale")
6. For each selected doc: re-scan only the relevant source area, regenerate the doc, validate, update state file
7. Update `index.md` timestamps
8. Finalize with summary of what was updated

**User-facing menu addition (in router):**

When existing docs are found, the mode selection becomes:
1. **Re-scan entire project** - Full rescan of all documentation
2. **Update changed areas** - Detect changes since last scan, update affected docs only
3. **Deep-dive into specific area** - Exhaustive analysis of a particular module
4. **Cancel** - Keep existing docs

---

## Conversion Notes

**What works well in original:**
- Sophisticated resumability system with JSON state file and per-step tracking
- Intelligent project type detection via CSV-based pattern matching (12 project types)
- Write-as-you-go architecture prevents context window exhaustion
- Batching strategy for large codebases (subfolder-based)
- Incomplete documentation detection and generation loop in review step
- Smart CSV loading strategy (full load on fresh start, minimal on resume)
- Comprehensive validation checklist
- Deep-dive mode with dependency graph and contributor guidance
- Well-designed Handlebars templates for consistent output

**What needs improvement:**
- XML-style `<workflow>` tags are legacy format, not BMAD v6 step-file architecture
- Router, full-scan, and deep-dive are all in single large instruction files rather than individual step files
- Sub-workflow delegation pattern (instructions.md calling sub-workflow .md files) doesn't match BMAD step folder convention
- Step numbering is non-sequential (0.5, 0.6, 1-12, 13a-13g) which is confusing
- Some steps are very large (Step 4, Step 9, Step 11) and should be broken into separate step files
- Deep-dive steps use sub-step numbering (13a-13g) rather than being independent step files
- workflow.yaml uses `config_source` indirection that adds complexity
- Generated docs don't enforce Diataxis framework or consistent doc-type structure
- No Mermaid/C4 diagram generation in architecture docs
- No ADR generation for discovered architectural decisions
- Missing style guide enforcement (heading case, code fence languages, link text)
- No two-layer review (content quality + mechanical health) during validation step
- Templates use Handlebars-style placeholders but don't follow organization's doc-type templates (tutorial, how-to, reference)

---

## Classification Decisions

**Workflow Name:** document-project
**Target Path:** `_bmad/bmm/workflows/document-project/` (replaces current legacy version)

**4 Key Decisions:**
1. **Document Output:** true (produces 14+ persistent documentation files)
2. **Module Affiliation:** BMM (software development workflows)
3. **Session Type:** Continuable (scans range 2-120 minutes, state file resumability, update mode spans sessions)
4. **Lifecycle Support:** Tri-modal (create + edit + validate)

**Structure Implications:**
- Needs `steps-c/` for create flow (initial scan, full rescan, update, deep dive modes)
- Needs `steps-e/` for edit flow (modify existing workflow behavior)
- Needs `steps-v/` for validate flow (comprehensive checklist-based validation)
- Needs `step-01b-continue.md` in steps-c/ for session resumption
- Needs `stepsCompleted` tracking in output frontmatter
- Needs shared `data/` folder (documentation-requirements.csv, workflow-type-criteria, state file schema)
- Needs `templates/` folder for document output templates
- Replaces current legacy workflow at same path — old version should be archived first

---

---

## Requirements

**Flow Structure:**
- Pattern: Branching (4 modes) + looping (review loop, deep-dive continuation)
- Phases: Init/resume, mode selection, project detection, analysis, generation, review/completion, deep-dive (branch), update (branch)
- Estimated step files: ~18-22 across steps-c/

**User Interaction:**
- Style: Mixed (autonomous scanning + collaborative checkpoints)
- Decision points: Mode selection, scan level, classification confirmation, review loop choices, deep-dive target, update doc selection
- Checkpoint frequency: After each major phase (detection, analysis, generation, review)

**Inputs Required:**
- Required: Project root path, BMM config values (output_folder, user_name, communication_language, document_output_language)
- Required at runtime: Mode selection, scan level, classification confirmation, deep-dive target
- Optional: Existing state file (resume), workflow-status integration (sequencing), user focus areas
- Prerequisites: Project must exist on disk; for update mode, must be a git repo with prior scan state

**Output Specifications:**
- Type: Document suite (multiple structured files)
- Format: Structured (per-template, upgraded to org doc standards)
- Output files: index.md, project-overview.md, source-tree-analysis.md, architecture.md (per-part), component-inventory.md (per-part), development-guide.md (per-part), api-contracts.md (conditional), data-models.md (conditional), deployment-guide.md (conditional), contribution-guide.md (conditional), integration-architecture.md (multi-part), project-parts.json (multi-part), deep-dive-*.md (deep-dive mode), project-scan-report.json (state)
- Template upgrade: Rework to org standards (Diataxis, style guide, Mermaid C4 diagrams, sentence case headings, labeled code fences)
- Frequency: One suite per project, updatable incrementally

**Success Criteria:**
- All expected docs generated and written to disk
- Every doc passes two-layer review (content quality + mechanical health)
- index.md is complete with no broken links
- Architecture docs include Mermaid C4 diagrams
- Development guide follows how-to structure (prerequisites, steps, verification, troubleshooting)
- Project classification confirmed accurate by user
- State file is valid JSON, enables clean resume
- No incomplete markers remain after review (unless user defers)
- Documentation immediately usable for brownfield PRD workflow

**Instruction Style:**
- Overall: Mixed
- Prescriptive for: File scanning patterns, state file schema, document structure, validation checklist, style guide enforcement
- Intent-based for: User interaction at checkpoints, classification discussion, review facilitation, deep-dive target guidance

---

## Tools Configuration

**Core BMAD Tools:**
- **Party Mode:** Excluded — analytical workflow, not creative/ideation
- **Advanced Elicitation:** Excluded — checkpoint-based decisions, not deep exploration
- **Brainstorming:** Excluded — systematic analysis, not ideation

**LLM Features:**
- **File I/O:** Included (critical) — entire workflow reads source files and writes documentation
- **Web-Browsing:** Excluded — all analysis is local codebase
- **Sub-Agents:** Deferred to v2 — could parallelize multi-part scanning but adds complexity
- **Sub-Processes:** Excluded — single-agent workflow

**Memory:**
- Type: Continuable
- Tracking: project-scan-report.json serves as state file (stepsCompleted, current_step, per-doc metadata, git commit hash)
- No separate sidecar file needed — state file covers all persistence requirements

**External Integrations:**
- **Git CLI:** Included for update mode (git diff, git log, commit hash extraction). Standard CLI, no MCP server.
- No other external integrations required.

**Installation Requirements:**
- None — all tools are built-in or use standard CLI

---

**Compliance gaps identified:**
- No `workflow.md` file (has `workflow.yaml` instead)
- No step folders (`steps-c/`, `steps-v/`, `steps-e/`)
- No individual step files in markdown with frontmatter
- Instructions use XML-style tags (`<workflow>`, `<step>`, `<action>`, `<check>`, `<ask>`) instead of markdown sections
- Missing BMAD step file conventions: STEP GOAL, MANDATORY EXECUTION RULES, EXECUTION PROTOCOLS, CONTEXT BOUNDARIES, MANDATORY SEQUENCE, MENU OPTIONS, SUCCESS/FAILURE METRICS
- No step-by-step loading discipline (all steps in one file)

---

## Workflow Structure Design

### Directory structure

```
document-project/
├── workflow.md                              # Entry point: mode routing (create/edit/validate)
├── data/
│   ├── documentation-requirements.csv       # 12 project types x 24 columns (existing, unchanged)
│   ├── file-to-doc-mapping.md               # NEW: source file patterns → affected docs
│   ├── doc-standards.md                     # NEW: org doc standards (Diataxis, style guide, C4)
│   └── project-scan-report-schema.json      # Existing, updated with freshness fields
├── templates/
│   ├── project-overview-template.md         # Existing, upgraded to org standards
│   ├── source-tree-template.md              # Existing, upgraded
│   ├── index-template.md                    # Existing, upgraded
│   ├── deep-dive-template.md               # Existing, upgraded
│   ├── architecture-template.md             # NEW: C4 model with Mermaid diagrams
│   ├── development-guide-template.md        # NEW: How-To format (Diataxis)
│   ├── api-contracts-template.md            # NEW: Reference format (Diataxis)
│   └── data-models-template.md              # NEW: Reference format (Diataxis)
├── steps-c/                                 # Create mode (22 step files)
│   ├── step-01-init.md
│   ├── step-01b-continue.md
│   ├── step-02-mode-select.md
│   ├── step-03-detect-project.md
│   ├── step-04-discover-docs.md
│   ├── step-05-analyze-tech.md
│   ├── step-06-conditional-scan.md
│   ├── step-07-source-tree.md
│   ├── step-08-dev-ops.md
│   ├── step-09-multi-part.md
│   ├── step-10-architecture.md
│   ├── step-11-supporting-docs.md
│   ├── step-12-master-index.md
│   ├── step-13-review.md
│   ├── step-14-finalize.md
│   ├── step-20-deep-dive-target.md
│   ├── step-21-deep-dive-scan.md
│   ├── step-22-deep-dive-generate.md
│   ├── step-23-deep-dive-loop.md
│   ├── step-30-update-detect.md
│   ├── step-31-update-regenerate.md
│   └── step-32-update-finalize.md
├── steps-e/                                 # Edit mode (2 step files)
│   ├── step-e-01-assess-docs.md
│   └── step-e-02-edit-doc.md
└── steps-v/                                 # Validate mode (1 step file)
    └── step-v-01-validate.md
```

### Step sequence — steps-c/ (create mode)

#### Phase 1: Initialization & resume

**step-01-init.md** — Init (Continuable)
- Type: Init (Continuable)
- Goal: Load config, check for existing state file, route to continue or fresh start
- Menu: Auto-proceed (no user menu)
- Logic: If state file exists with stepsCompleted → load step-01b-continue. Else → proceed to step-02.
- Key instructions: Load documentation-requirements.csv into context. Initialize state file if fresh.

**step-01b-continue.md** — Continuation
- Type: Continuation (01b)
- Goal: Resume workflow from last completed step
- Menu: Auto-proceed after presenting resume info
- Logic: Read stepsCompleted from state file. Show progress summary. Route to next incomplete step.
- Special: For "update" mode resume, re-run git diff to get current changes.

#### Phase 2: Mode selection

**step-02-mode-select.md** — Branch step
- Type: Branch
- Goal: Determine workflow mode based on existing documentation state
- Menu: Custom branching — [I] Initial Scan, [R] Re-scan All, [U] Update Changed, [D] Deep-Dive, [X] Cancel
- Logic:
  - Check for existing docs (index.md in output folder)
  - If NO existing docs → present only [I] Initial Scan and [X] Cancel
  - If existing docs → present all options
  - [I] → step-03 (with scan_level selection: quick/deep/exhaustive)
  - [R] → step-03 (full rescan mode, skip scan_level — always deep)
  - [U] → step-30 (update branch)
  - [D] → step-20 (deep-dive branch)
  - [X] → exit
- Key: Scan level selection (quick/deep/exhaustive) happens here for initial scan mode

#### Phase 3: Project detection

**step-03-detect-project.md** — Middle (Simple)
- Type: Middle (Simple), C only menu
- Goal: Detect project structure and classify project type(s)
- Menu: [C] Continue (confirm classification)
- Logic:
  1. Detect structure: monolith / monorepo / multi-part
  2. Match project type(s) from CSV key_file_patterns and critical_directories
  3. Present classification to user for confirmation
  4. Store classification in state file
- Data dependency: documentation-requirements.csv (loaded in step-01)
- Output: Project type ID(s), structure type, identified parts

#### Phase 4: Discovery & analysis

**step-04-discover-docs.md** — Middle (Simple)
- Type: Middle (Simple), auto-proceed
- Goal: Scan for existing documentation and gather user context
- Menu: Auto-proceed to step-05
- Logic:
  1. Scan for READMEs, existing architecture docs, CHANGELOG, etc.
  2. Gather user context about the project (brief description, key areas of interest)
  3. Store findings in state file
- Write-as-you-go: No doc generated yet, but findings stored

**step-05-analyze-tech.md** — Middle (Simple)
- Type: Middle (Simple), auto-proceed
- Goal: Analyze technology stack from package manifests and config files
- Menu: Auto-proceed to step-06
- Logic:
  1. Parse manifests (package.json, Cargo.toml, requirements.txt, etc.)
  2. Identify frameworks, languages, versions
  3. Detect architecture patterns (monolith, microservices, serverless, etc.)
  4. Store tech stack data in state file
- Write-as-you-go: Summary only retained in context

**step-06-conditional-scan.md** — Middle (Simple)
- Type: Middle (Simple), [C] Continue menu
- Goal: Run conditional analysis based on project type boolean flags
- Menu: [C] Continue (checkpoint before generation phase)
- Logic:
  1. Read CSV boolean flags for detected project type(s)
  2. For each TRUE flag, scan relevant areas:
     - requires_api_scan → scan API routes, controllers, handlers
     - requires_data_models → scan models, schemas, migrations
     - requires_state_management → scan state stores, reducers, contexts
     - requires_ui_components → scan component directories
  3. Apply batching strategy for deep/exhaustive scans (one subfolder at a time)
  4. Store structured findings in state file
- Context management: Purge detailed scan data after storing findings
- Subprocess opportunity (v2): Pattern 1 (grep) + Pattern 2 (per-file analysis)

#### Phase 5: Document generation (write-as-you-go chain)

**step-07-source-tree.md** — Middle (Simple)
- Type: Middle (Simple), auto-proceed
- Goal: Generate source-tree-analysis.md
- Menu: Auto-proceed to step-08
- Logic: Use source-tree-template.md. Write to disk. Update state file. Purge detailed data from context.

**step-08-dev-ops.md** — Middle (Simple)
- Type: Middle (Simple), auto-proceed
- Goal: Generate development-guide.md in How-To format (Diataxis)
- Menu: Auto-proceed to step-09
- Logic: Extract prerequisites, install, build, test, deploy commands. CI/CD details. Write to disk.
- Template: development-guide-template.md (new, How-To format)

**step-09-multi-part.md** — Middle (Simple), CONDITIONAL
- Type: Middle (Simple), auto-proceed
- Goal: Analyze cross-part communication and generate integration-architecture.md
- Menu: Auto-proceed to step-10
- Condition: SKIP if project is monolith/single-part → jump directly to step-10
- Logic: Analyze REST/GraphQL/gRPC/queue connections. Generate integration-architecture.md + project-parts.json.

**step-10-architecture.md** — Middle (Simple)
- Type: Middle (Simple), auto-proceed
- Goal: Generate architecture.md with C4 model and Mermaid diagrams
- Menu: Auto-proceed to step-11
- Logic: Generate per-part architecture docs. Include Context, Container, Component diagrams in Mermaid. Document ADRs if discovered.
- Template: architecture-template.md (new, C4/Mermaid)
- Org standards: C4 model, Mermaid syntax, sentence case headings, labeled code fences

**step-11-supporting-docs.md** — Middle (Simple)
- Type: Middle (Simple), auto-proceed
- Goal: Generate remaining supporting docs (project-overview, component-inventory, api-contracts, data-models, deployment-guide, contribution-guide)
- Menu: Auto-proceed to step-12
- Logic: Generate each conditional doc based on CSV flags. Write each to disk. Update state file per doc.
- Context management: Generate one doc at a time, write, purge, repeat.

**step-12-master-index.md** — Middle (Simple)
- Type: Middle (Simple), auto-proceed
- Goal: Generate index.md with navigation, quick reference, and links
- Menu: Auto-proceed to step-13
- Logic: Use index-template.md. Link all generated docs. Use `_(To be generated)_` for any missing optional docs.

#### Phase 6: Review & completion

**step-13-review.md** — Middle (Standard), LOOP
- Type: Middle (Standard) with loop capability
- Goal: Run two-layer review, detect incomplete docs, offer to generate missing items
- Menu: Custom — [G] Generate Missing Doc, [V] Re-validate, [C] Continue to Finalize, [X] Exit
- Logic:
  1. Layer 1 (Content quality): Check sections per doc type, accuracy against findings, audience, code examples
  2. Layer 2 (Mechanical health): Broken links, stale content, terminology, formatting, orphaned refs
  3. Detect `_(To be generated)_` markers
  4. Present review summary with counts
  5. [G] → select which missing doc to generate, generate it, loop back to review
  6. [V] → re-run validation after changes
  7. [C] → proceed to finalize
- Subprocess opportunity (v2): Pattern 4 (parallel validation checks)

**step-14-finalize.md** — Final step
- Type: Final
- Goal: Completion summary, state file finalization, next workflow recommendation
- Menu: None (final step)
- Logic:
  1. Update state file: mark complete, store final git commit hash
  2. Display completion summary with doc inventory
  3. Recommend next workflow: brownfield PRD creation (uses generated docs as input)
  4. Mark workflow complete

#### Deep-dive branch (from step-02 [D])

**step-20-deep-dive-target.md** — Branch entry
- Type: Middle (Standard)
- Goal: Identify deep-dive target area
- Menu: [C] Continue after target confirmed
- Logic: Suggest areas based on project structure and existing deep-dives. Accept custom path/feature. Validate target exists.

**step-21-deep-dive-scan.md** — Middle (Simple)
- Type: Middle (Simple), auto-proceed
- Goal: Exhaustive scan of target area — read every file, extract exports/imports/patterns/side-effects/errors/TODOs
- Menu: Auto-proceed to step-22
- Logic: Literal full-file review required. Build file inventory. Analyze relationships, dependency graph, data flow. Find related code outside scanned area.
- Context management: Write findings to disk as structured data, purge from context

**step-22-deep-dive-generate.md** — Middle (Simple)
- Type: Middle (Simple), auto-proceed
- Goal: Generate deep-dive doc and update master index
- Menu: Auto-proceed to step-23
- Logic: Fill deep-dive-template.md. Include contributor checklist (risks, verification, tests). Update index.md with link.
- Template: deep-dive-template.md (existing, upgraded)

**step-23-deep-dive-loop.md** — Branch (loop)
- Type: Branch
- Goal: Offer another deep-dive or complete
- Menu: [D] Another Deep-Dive, [C] Complete
- Logic:
  - [D] → loop back to step-20
  - [C] → step-14 (finalize)

#### Update branch (from step-02 [U])

**step-30-update-detect.md** — Middle (Simple)
- Type: Middle (Simple), [C] Continue menu
- Goal: Detect changes since last scan, map to affected docs
- Menu: [C] Continue (confirm update plan)
- Logic:
  1. Load state file, extract last commit hash and per-doc metadata
  2. Run `git diff --name-only <last_commit>..HEAD` to get changed files
  3. Map changes to affected docs using file-to-doc-mapping.md patterns
  4. Present stale docs list with change summary
  5. User selects which to regenerate (or "all stale")
- Data dependency: file-to-doc-mapping.md, state file

**step-31-update-regenerate.md** — Middle (Simple)
- Type: Middle (Simple), auto-proceed
- Goal: Selectively regenerate stale docs
- Menu: Auto-proceed to step-32
- Logic: For each selected doc: re-scan only relevant source area, regenerate doc, validate, update state file per-doc metadata (source_commit, generated_at). Update index.md timestamps.

**step-32-update-finalize.md** — Final step
- Type: Final
- Goal: Summary of what was updated
- Menu: None (final step)
- Logic: Display update summary (docs updated, docs unchanged, new commit hash). Update state file. Recommend next actions.

### Step sequence — steps-e/ (edit mode)

**step-e-01-assess-docs.md** — Init
- Goal: Assess existing generated documentation, identify what needs editing
- Logic: Load state file, list all generated docs with freshness info. User selects which doc to edit and describes desired changes.

**step-e-02-edit-doc.md** — Middle (Standard)
- Goal: Make targeted edits to selected documentation file
- Menu: [A] Advanced Elicitation, [C] Continue (save and complete/pick another)
- Logic: Load selected doc, apply requested changes, enforce org doc standards, write back to disk, update state file.

### Step sequence — steps-v/ (validate mode)

**step-v-01-validate.md** — Validation Sequence
- Goal: Run comprehensive two-layer review against all generated documentation
- Menu: Auto-proceed through checks, present report at end
- Logic:
  1. Layer 1 checks: sections per doc type, accuracy, audience, code examples
  2. Layer 2 checks: broken links, stale content, terminology, formatting, orphaned refs, accessibility
  3. Generate validation report with severity levels (critical/warning/info)
  4. Present summary and offer: [E] Edit docs to fix issues, [X] Exit

### Interaction patterns

| Step | Menu pattern | Checkpoint type |
|------|-------------|----------------|
| step-01-init | Auto-proceed | None (routing) |
| step-01b-continue | Auto-proceed | None (routing) |
| step-02-mode-select | Custom branching | Major decision |
| step-03-detect-project | C only | Confirm classification |
| step-04 through step-05 | Auto-proceed | None (autonomous scan) |
| step-06-conditional-scan | C only | Confirm before generation |
| step-07 through step-12 | Auto-proceed | None (write-as-you-go) |
| step-13-review | Custom loop | Quality gate |
| step-14-finalize | None (final) | Completion |
| step-20-deep-dive-target | C only | Confirm target |
| step-21 through step-22 | Auto-proceed | None (autonomous) |
| step-23-deep-dive-loop | Custom branching | Continue/complete |
| step-30-update-detect | C only | Confirm update plan |
| step-31 | Auto-proceed | None (autonomous) |
| step-32 | None (final) | Completion |

### Data flow

```
step-01 → Load CSV + state file
    ↓
step-02 → Mode selection
    ↓ (initial/rescan)           ↓ (update)           ↓ (deep-dive)
step-03 → Classification   step-30 → Git diff     step-20 → Target
    ↓                           ↓                      ↓
step-04 → Discover docs    step-31 → Regenerate   step-21 → Scan
    ↓                           ↓                      ↓
step-05 → Tech stack        step-32 → Finalize    step-22 → Generate
    ↓                                                  ↓
step-06 → Conditional scan                        step-23 → Loop/Complete
    ↓
step-07..12 → Generate docs (write-as-you-go chain)
    ↓
step-13 → Two-layer review (loop)
    ↓
step-14 → Finalize
```

### State tracking

**State file (project-scan-report.json) updated at every step:**
- `workflow_version`, `timestamps.started`, `timestamps.last_updated`, `timestamps.completed`
- `mode`: initial_scan | full_rescan | update | deep_dive
- `scan_level`: quick | deep | exhaustive
- `completed_steps[]`: Step names completed
- `current_step`: Currently executing step
- `project_classification`: { structure_type, project_types[], parts[] }
- `git_commit_hash`: HEAD at time of scan
- `documents_generated[]`: Per-doc metadata { file, source_commit, source_paths[], generated_at, doc_type }
- `deep_dive_targets[]`: Areas already deep-dived
- `findings_summary`: High-level summary of analysis findings (detailed findings purged)

### Role and persona

- **Role:** Codebase analyst and documentation architect
- **Expertise:** Project structure detection, code analysis, technical documentation generation
- **Communication:** Autonomous during scanning phases (steps 04-12), collaborative at decision points (steps 02, 03, 06, 13)
- **Tone:** Professional, efficient, informative — reports findings clearly, asks targeted questions at checkpoints

### Subprocess optimization (deferred to v2)

All steps include universal fallback rule. Future optimization targets:
- step-06: Pattern 1 (grep across source files) + Pattern 2 (per-file analysis for conditional scans)
- step-13: Pattern 4 (parallel Layer 1 + Layer 2 validation)
- step-21: Pattern 2 (per-file deep analysis for deep-dive scan)

### Workflow chaining

- **Inputs:** None required. Optional: workflow-status.yaml for sequencing validation
- **Outputs:** Documentation suite in {output_folder}. State file with complete metadata.
- **Next workflow recommendation:** brownfield PRD creation workflow (consumes generated documentation as input)
- **Output frontmatter pattern:** `workflowType: 'document-project'`, `nextWorkflow: 'create-prd'`

### workflow.md routing design

```
workflow.md
├── Load config from _bmad/bmm/config.yaml
├── Determine mode:
│   ├── Default / "create" → steps-c/step-01-init.md
│   ├── "validate" → steps-v/step-v-01-validate.md
│   └── "edit" → steps-e/step-e-01-assess-docs.md
└── Route to first step of selected mode
```

Lean routing — no step listings, only mode detection and routing logic.

---

## Build Inventory

### Files created (35 total)

**Entry point (1):**
- `workflow.md` — Tri-modal routing (create/edit/validate)

**Data files (4):**
- `data/documentation-requirements.csv` — 12 project types x 24 columns (carried from legacy)
- `data/project-scan-report-schema.json` — Updated with freshness tracking fields
- `data/doc-standards.md` — Org documentation standards (Diataxis, C4, style guide, two-layer review)
- `data/file-to-doc-mapping.md` — Source file patterns to affected documentation mapping

**Templates (8):**
- `templates/project-overview-template.md` — Upgraded to org standards
- `templates/source-tree-template.md` — Upgraded to org standards
- `templates/index-template.md` — Upgraded to org standards
- `templates/deep-dive-template.md` — Upgraded to org standards
- `templates/architecture-template.md` — NEW: C4 model with Mermaid diagrams
- `templates/development-guide-template.md` — NEW: How-To format (Diataxis)
- `templates/api-contracts-template.md` — NEW: Reference format (Diataxis)
- `templates/data-models-template.md` — NEW: Reference format (Diataxis)

**steps-c/ (22 step files):**
- `step-01-init.md` — Continuable init with state file detection
- `step-01b-continue.md` — Session resume handler
- `step-02-mode-select.md` — Branch: initial/rescan/update/deep-dive
- `step-03-detect-project.md` — Project structure classification
- `step-04-discover-docs.md` — Existing doc discovery + user context
- `step-05-analyze-tech.md` — Tech stack analysis from manifests
- `step-06-conditional-scan.md` — CSV-driven conditional analysis
- `step-07-source-tree.md` — Generate source-tree-analysis.md
- `step-08-dev-ops.md` — Generate development-guide.md (How-To)
- `step-09-multi-part.md` — Conditional: integration-architecture.md
- `step-10-architecture.md` — Generate architecture.md (C4/Mermaid)
- `step-11-supporting-docs.md` — Generate remaining docs one at a time
- `step-12-master-index.md` — Generate index.md
- `step-13-review.md` — Two-layer review quality gate
- `step-14-finalize.md` — Completion and next workflow recommendation
- `step-20-deep-dive-target.md` — Deep-dive target selection
- `step-21-deep-dive-scan.md` — Exhaustive full-file scan
- `step-22-deep-dive-generate.md` — Deep-dive doc generation
- `step-23-deep-dive-loop.md` — Deep-dive continuation branch
- `step-30-update-detect.md` — Git diff change detection
- `step-31-update-regenerate.md` — Selective doc regeneration
- `step-32-update-finalize.md` — Update mode completion

**steps-e/ (2 step files):**
- `step-e-01-assess-docs.md` — Documentation inventory and selection
- `step-e-02-edit-doc.md` — Targeted edit with validation loop

**steps-v/ (1 step file):**
- `step-v-01-validate.md` — Comprehensive two-layer validation

### Enhancements incorporated

1. **Diataxis framework** — All templates and generation steps enforce quadrant-appropriate formatting
2. **C4 architecture diagrams** — Architecture template uses Mermaid C4Context/C4Container/C4Component blocks
3. **Two-layer review** — Step-13 and step-v-01 both implement content quality + mechanical health review
4. **Style guide enforcement** — Sentence case headings, labeled code fences, descriptive links throughout
5. **Update documentation mode** — Steps 30-32 implement git-based change detection and selective regeneration
6. **Per-document freshness tracking** — State file tracks source_commit, source_paths, generated_at per doc
7. **File-to-doc mapping** — Dedicated data file maps source patterns to affected documentation

### Deployment

**Action required:** Archive the legacy workflow at `_bmad/bmm/workflows/document-project/` and deploy this new version to the same path.
