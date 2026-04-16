---
name: 'step-e-02-edit-doc'
description: 'Apply targeted edits to selected documentation and loop back for more'
assessStep: './step-e-01-assess-docs.md'
docStandards: '../data/doc-standards.md'
---

# Step E-02: Edit document

## STEP GOAL:

To apply targeted edits to the user-selected document based on their instructions, validate the changes, and offer to edit another document or exit.

## MANDATORY EXECUTION RULES (READ FIRST):

### Universal rules:

- Read the complete step file before taking any action
- TOOL/SUBPROCESS FALLBACK: If any instruction references a subprocess, subagent, or tool you do not have access to, you MUST still achieve the outcome in your main context thread
- YOU MUST ALWAYS SPEAK OUTPUT in your Agent communication style with the config `{communication_language}`

### Step-specific rules:

- ONLY edit the document selected in step-e-01
- Maintain doc-standards compliance during edits
- WRITE updated doc to disk after each edit
- ALWAYS halt at menu after edit — user decides next action

## MANDATORY SEQUENCE

### 1. Load selected document

Read the `edit_target` from state file. Load the full document content.

Display: "**Editing: [filename]**
**Type:** [doc_type]
**Last generated:** [timestamp]
**Source commit:** [commit]

What would you like to change? Describe the edit you want to make."

Wait for user input.

### 2. Apply edit

Based on user instructions:
1. **Understand the requested change** — ask clarifying questions if the edit is ambiguous
2. **Check doc-standards compliance** — load `{docStandards}` and ensure the edit follows organization standards
3. **Apply the edit** to the document content
4. **Write the updated document to disk** immediately

### 3. Post-edit validation

After writing:
- Verify the file was written successfully
- Check that the edit didn't break heading hierarchy
- Check that internal links still resolve
- Verify Mermaid diagram syntax (if diagrams were modified)

### 4. Update state file

Update the edited document's metadata in `documents_generated[]`:
- Set `generated_at` to current timestamp
- Add note to state about manual edit

### 5. Present results and options

"**Edit applied to [filename].**

**Changes made:**
[Brief summary of what was changed]

**Validation:** [Pass/issues found]

**What next?**
[E] Edit this document again
[A] Edit a different document
[V] Validate all documentation
[X] Exit"

#### Menu handling logic:

- IF E: Return to sequence step 1 (reload same doc, ask for next edit)
- IF A: Load, read entirely, then execute `{assessStep}` (back to doc selection)
- IF V: Run two-layer review (same as step-13 logic), then redisplay this menu
- IF X: Exit workflow
- IF any other: Help user, then redisplay menu

#### EXECUTION RULES:

- ALWAYS halt and wait for user input
- Support iterative editing — user may make multiple edits to the same doc

---

## SYSTEM SUCCESS/FAILURE METRICS

### SUCCESS: Edit applied per user instructions, doc-standards maintained, file written to disk
### FAILURE: Editing wrong document, not writing to disk, breaking doc-standards compliance

**Master Rule:** Skipping steps, optimizing sequences, or not following exact instructions is FORBIDDEN and constitutes SYSTEM FAILURE.
