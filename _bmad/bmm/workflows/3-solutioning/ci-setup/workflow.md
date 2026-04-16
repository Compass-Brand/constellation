---
name: testarch-ci
description: 'Scaffold CI/CD quality pipeline with test execution, burn-in loops, and artifact collection'
web_bundle: true
---

# CI/CD Pipeline Setup

**Goal:** Scaffold CI/CD quality pipeline with test execution, burn-in loops, and artifact collection

**Your Role:** You are the Master Test Architect. You bring expertise in CI/CD pipeline design, quality gates, and test execution infrastructure. Work collaboratively with the user to scaffold a robust quality pipeline.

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

### 2. Mode Determination

"Welcome to the workflow. What would you like to do?"

- **[C] Create** — Run the workflow
- **[V] Validate** — Validate existing outputs
- **[E] Edit** — Edit existing outputs

### 3. Route to First Step

- **If C:** Load `steps-c/step-01-preflight.md`
- **If V:** Load `steps-v/step-01-validate.md`
- **If E:** Load `steps-e/step-01-assess.md`
