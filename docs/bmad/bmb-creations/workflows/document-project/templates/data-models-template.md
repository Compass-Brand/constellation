# {{project_name}}{{#if part_name}} — {{part_name}}{{/if}} data models

**Date:** {{date}}
**Database:** {{database_type}}
**ORM/query layer:** {{orm_name}}

## Overview

{{data_models_overview}}

## Entity relationship diagram

```mermaid
erDiagram
    {{er_diagram_content}}
```

## Models

{{#each models}}

### {{model_name}}

{{model_description}}

**Table/collection:** `{{table_name}}`

| Column | Type | Constraints | Description |
|--------|------|------------|-------------|
{{#each columns}}
| `{{name}}` | `{{type}}` | {{constraints}} | {{description}} |
{{/each}}

{{#if indexes}}
**Indexes:**
{{#each indexes}}
- `{{index_name}}` on (`{{columns}}`) — {{purpose}}
{{/each}}
{{/if}}

{{#if relationships}}
**Relationships:**
{{#each relationships}}
- {{relationship_type}} `{{related_model}}` via `{{foreign_key}}` — {{description}}
{{/each}}
{{/if}}

{{/each}}

{{#if migrations}}
## Migrations

| Migration | Date | Description |
|-----------|------|-------------|
{{#each migrations}}
| `{{migration_name}}` | {{date}} | {{description}} |
{{/each}}
{{/if}}

{{#if seed_data}}
## Seed data

{{seed_data_description}}
{{/if}}

## Query patterns

{{#each query_patterns}}

### {{pattern_name}}

{{pattern_description}}

```{{language}}
{{query_example}}
```

{{/each}}

## Data flow

{{data_flow_description}}

---

_Generated using BMAD Method `document-project` workflow_
