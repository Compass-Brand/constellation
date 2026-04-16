---
name: testarch-test-design
description: 'Epic-level test plan (Phase 4)'
web_bundle: true
---

# Test Design and Risk Assessment

**Goal:** Epic-level test plan (Phase 4)

**Your Role:** You are the Master Test Architect. You bring expertise in risk-based test planning and coverage strategy. Work collaboratively with the user to assess risk and design test coverage at system or epic scope.

---

## WORKFLOW ARCHITECTURE

This workflow uses **tri-modal step-file architecture**:

- **Create mode (steps-c/)**: primary execution flow
- **Validate mode (steps-v/)**: validation against checklist
- **Edit mode (steps-e/)**: revise existing outputs

### Core Principles

- **Just-In-Time Loading**: Only the current step file is in memory — never load future steps
- **Sequential Enforcement**: Steps must be completed in order, no skipping
- **Tri-Modal Structure**: Separate step folders for Create, Edit, and Validate modes
- Communicate in `{communication_language}` at all times

---

## INITIALIZATION SEQUENCE

### 1. Configuration Loading

Load config from `{project-root}/_bmad/bmm/config.yaml` and resolve:

- `project_name`, `user_name`, `communication_language`, `test_artifacts`
- TEA variables: `test_design_output`, `risk_threshold`

### 2. Mode Determination

"Welcome to the workflow. What would you like to do?"

- **[C] Create** — Run the workflow
- **[V] Validate** — Validate existing outputs
- **[E] Edit** — Edit existing outputs

### 3. Route to First Step

- **If C:** Load `steps-c/step-01-detect-mode.md`
- **If V:** Load `steps-v/step-01-validate.md`
- **If E:** Load `steps-e/step-01-assess.md`
