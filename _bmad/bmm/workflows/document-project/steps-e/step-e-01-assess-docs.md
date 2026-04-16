---
name: 'step-e-01-assess-docs'
description: 'Assess existing generated documentation and present edit options'
nextStepFile: './step-e-02-edit-doc.md'
docStandards: '../data/doc-standards.md'
---

# Step E-01: Assess documentation

## STEP GOAL:

To load the existing documentation state, present an inventory of all generated docs with their metadata, and let the user select which document to edit.

## MANDATORY EXECUTION RULES (READ FIRST):

### Universal rules:

- Read the complete step file before taking any action
- YOU MUST ALWAYS SPEAK OUTPUT in your Agent communication style with the config `{communication_language}`

### Step-specific rules:

- This is the EDIT mode entry point
- ALWAYS halt at menu — user selects which doc to edit
- Do NOT modify any files in this step — assessment only

## CONTEXT BOUNDARIES:

- Available: State file with `documents_generated[]` and output_folder
- Focus: Read and assess existing docs — no edits yet
- Requires: Prior documentation generation (state file must exist with completed docs)

## MANDATORY SEQUENCE

### 1. Load state and validate

Load `{output_folder}/project-scan-report.json`.

Validate:
- State file exists and has `documents_generated[]`
- At least one document has been generated
- State file has `timestamps.completed` (full generation was completed)

If validation fails:
"**No generated documentation found.** Run this workflow in Create mode first to generate initial documentation."
Exit workflow.

### 2. Build documentation inventory

For each entry in `documents_generated[]`:
- Read the file to confirm it exists on disk
- Note file size and last-modified date
- Check for `_(To be generated)_` placeholders (indicates incomplete)
- Compare `source_commit` against current HEAD (indicates potentially stale)

### 3. Present inventory

"**Existing documentation inventory:**

| # | Document | Type | Status | Last generated |
|---|----------|------|--------|---------------|
[numbered table of all docs with staleness/completeness status]

**Legend:**
- Current — doc is up to date with source
- Stale — source has changed since generation
- Incomplete — contains placeholder markers

**Select a document to edit:**
Enter the number of the document you want to modify, or:
- [V] Validate all docs (run two-layer review)
- [X] Exit"

### 4. Handle selection

#### Menu handling logic:

- IF number: Store selected doc info, then load, read entirely, then execute `{nextStepFile}`
- IF V: Run two-layer review (same as step-13 review logic), then redisplay inventory
- IF X: Exit workflow
- IF any other: Help user, then redisplay menu

#### EXECUTION RULES:

- ALWAYS halt and wait for user input
- Store the selected document identifier in state file under `edit_target`

---

## SYSTEM SUCCESS/FAILURE METRICS

### SUCCESS: Inventory displayed, user selected a document to edit
### FAILURE: Modifying documents before user selection, auto-proceeding

**Master Rule:** Skipping steps, optimizing sequences, or not following exact instructions is FORBIDDEN and constitutes SYSTEM FAILURE.
