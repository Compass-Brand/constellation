---
name: 'step-v-01-validate'
description: 'Comprehensive two-layer validation of all generated documentation'
docStandards: '../data/doc-standards.md'
editStep: '../steps-e/step-e-01-assess-docs.md'
---

# Step V-01: Validate documentation

## STEP GOAL:

To run a comprehensive two-layer validation (content quality + mechanical health) across the entire documentation suite, present findings with severity levels, and offer resolution paths.

## MANDATORY EXECUTION RULES (READ FIRST):

### Universal rules:

- Read the complete step file before taking any action
- TOOL/SUBPROCESS FALLBACK: If any instruction references a subprocess, subagent, or tool you do not have access to, you MUST still achieve the outcome in your main context thread
- YOU MUST ALWAYS SPEAK OUTPUT in your Agent communication style with the config `{communication_language}`

### Step-specific rules:

- Run BOTH review layers — never skip one
- Present ALL findings — do not hide or minimize issues
- Severity levels: Critical, Warning, Info
- ALWAYS halt at menu — user decides resolution path

## CONTEXT BOUNDARIES:

- Available: State file, all generated documents, doc-standards
- Focus: Read-only validation — fixes only via explicit menu selection
- Requires: Prior documentation generation (state file must exist)

## MANDATORY SEQUENCE

### 1. Load state and documents

Load `{output_folder}/project-scan-report.json`.

Validate:
- State file exists and has `documents_generated[]`
- At least one document has been generated

If validation fails:
"**No generated documentation found.** Run this workflow in Create mode first."
Exit workflow.

### 2. Run Layer 1: Content quality review

Load `{docStandards}`. For each document in `documents_generated[]`:

- **Diataxis compliance:** Correct quadrant format applied?
  - Tutorial: step-by-step with verifiable outcomes?
  - How-To: prerequisites, steps, verification, troubleshooting?
  - Reference: exhaustive, consistent format, code examples?
  - Explanation: rationale, design philosophy, trade-offs?
- **Accuracy:** Spot-check 3-5 key claims against actual codebase files
- **Completeness:** All expected sections present for doc type?
- **Code examples:** Present where applicable (configs, commands, API calls)?
- **Audience:** Developer-facing, appropriate depth?
- **Placeholders:** Any `_(To be generated)_` markers remaining?

Record findings with severity:
- **Critical:** Inaccurate information, wrong format, missing required sections
- **Warning:** Incomplete sections, missing code examples, placeholder markers
- **Info:** Minor style deviations, optional improvements

### 3. Run Layer 2: Mechanical health review

Across all generated documents:

- **Internal links:** Check every `[text](path)` link resolves to an actual file
- **Cross-references:** Docs referenced in index.md all exist?
- **Stale content:** References to files/directories that don't exist in codebase
- **Terminology consistency:** Same names/terms used across all docs
- **Formatting compliance:**
  - Sentence case headings
  - Labeled code fences (language identifier present)
  - Semantic heading hierarchy (h1 → h2 → h3, no skips)
  - Tables used for structured data with 3+ attributes
  - Relative paths for internal links
- **Orphaned documents:** Files in output_folder not linked from index.md
- **Mermaid diagrams:** Valid syntax (if present)
- **Freshness:** Compare each doc's `source_commit` with current HEAD

Record findings with severity:
- **Critical:** Broken links, orphaned docs, invalid Mermaid syntax
- **Warning:** Stale content, formatting violations, inconsistent terminology
- **Info:** Minor improvements, optimization suggestions

### 4. Present validation report

"**Documentation validation report**

**Suite:** [count] documents in `{output_folder}/`
**Baseline commit:** [git_commit_hash from state]
**Current HEAD:** [current commit]

---

**Layer 1 — Content quality:**
| Severity | Count |
|----------|-------|
| Critical | [n] |
| Warning | [n] |
| Info | [n] |

[List each finding: severity, document, description]

---

**Layer 2 — Mechanical health:**
| Severity | Count |
|----------|-------|
| Critical | [n] |
| Warning | [n] |
| Info | [n] |

[List each finding: severity, location, description]

---

**Overall health:** [Healthy / Needs attention / Critical issues]
**Stale documents:** [count] (source changed since generation)"

### 5. Present options

"**Select an action:**
[F] Fix an issue (specify which)
[G] Generate a missing/incomplete document
[E] Switch to edit mode for targeted changes
[R] Re-run validation (after fixes)
[X] Exit"

#### Menu handling logic:

- IF F: Ask which issue to fix. Apply fix, write to disk, then redisplay this menu
- IF G: Ask which doc to generate. Generate it following doc-standards and the appropriate template. Write to disk, update state file and index.md, then redisplay this menu
- IF E: Load, read entirely, then execute `{editStep}` (switch to edit mode)
- IF R: Re-run both layers from sequence step 2, then redisplay report and menu
- IF X: Update state file `validation_status` with summary of findings, exit workflow
- IF any other: Help user, then redisplay menu

#### EXECUTION RULES:

- ALWAYS halt and wait for user input
- Support iterative fix-validate cycles
- Update state file `validation_status` with findings count before exit

---

## SYSTEM SUCCESS/FAILURE METRICS

### SUCCESS: Both layers executed, all findings reported with severity, user given actionable resolution paths
### FAILURE: Skipping a review layer, hiding findings, auto-fixing without user selection

**Master Rule:** Skipping steps, optimizing sequences, or not following exact instructions is FORBIDDEN and constitutes SYSTEM FAILURE.
