# {{project_name}}{{#if part_name}} — {{part_name}}{{/if}} architecture

**Date:** {{date}}
**Architecture type:** {{architecture_type}}
**Primary language:** {{primary_language}}

## System context (C4 level 1)

{{system_context_description}}

```mermaid
C4Context
    title System context diagram for {{project_name}}
    {{system_context_diagram_content}}
```

## Container diagram (C4 level 2)

{{container_description}}

```mermaid
C4Container
    title Container diagram for {{project_name}}
    {{container_diagram_content}}
```

## Component diagram (C4 level 3)

{{component_description}}

```mermaid
C4Component
    title Component diagram{{#if part_name}} — {{part_name}}{{/if}}
    {{component_diagram_content}}
```

## Architecture overview

{{architecture_overview}}

### Key design decisions

{{#each design_decisions}}

#### {{decision_title}}

- **Context:** {{context}}
- **Decision:** {{decision}}
- **Rationale:** {{rationale}}
- **Consequences:** {{consequences}}
{{/each}}

## Technology stack

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
{{#each tech_stack_rows}}
| {{layer}} | {{technology}} | {{version}} | {{purpose}} |
{{/each}}

## Directory structure

```
{{directory_structure}}
```

## Key components

{{#each components}}

### {{component_name}}

**Responsibility:** {{responsibility}}
**Location:** `{{location}}`

**Public interface:**
{{#each public_api}}
- `{{signature}}` — {{description}}
{{/each}}

**Dependencies:**
{{#each dependencies}}
- `{{dependency}}` — {{reason}}
{{/each}}

**Data flow:**
{{data_flow_description}}

{{#if failure_modes}}
**Failure modes:**
{{#each failure_modes}}
- {{failure_description}} → {{mitigation}}
{{/each}}
{{/if}}

{{/each}}

## Data flow

```mermaid
flowchart TD
    {{data_flow_diagram_content}}
```

{{data_flow_narrative}}

## Security architecture

{{security_overview}}

{{#if auth_approach}}
### Authentication and authorization

{{auth_approach}}
{{/if}}

{{#if data_protection}}
### Data protection

{{data_protection}}
{{/if}}

## Performance considerations

{{performance_notes}}

## External integrations

{{#each external_integrations}}
- **{{integration_name}}**: {{integration_description}}
  - Protocol: {{protocol}}
  - Authentication: {{auth_method}}
{{/each}}

## Configuration

{{configuration_overview}}

{{#each config_files}}
- **`{{path}}`**: {{description}}
{{/each}}

## Deployment architecture

{{deployment_overview}}

---

_Generated using BMAD Method `document-project` workflow_
