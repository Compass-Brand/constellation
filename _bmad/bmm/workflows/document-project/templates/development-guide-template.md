# {{project_name}}{{#if part_name}} — {{part_name}}{{/if}} development guide

**Date:** {{date}}

## Prerequisites

Before starting, ensure you have:

{{#each prerequisites}}
- [ ] {{prerequisite_name}} ({{version_requirement}}) — {{install_hint}}
{{/each}}

## Overview

{{development_overview}}

## Getting started

### 1. Clone and install

```bash
{{clone_command}}
{{install_command}}
```

### 2. Configure environment

{{environment_setup}}

{{#if env_vars}}
**Required environment variables:**

| Variable | Description | Example |
|----------|------------|---------|
{{#each env_vars}}
| `{{name}}` | {{description}} | `{{example}}` |
{{/each}}
{{/if}}

### 3. Run locally

```bash
{{run_command}}
```

### Verify it worked

{{verification_steps}}

## Common development tasks

### Running tests

```bash
{{test_command}}
```

{{#if test_watch_command}}
**Watch mode:**

```bash
{{test_watch_command}}
```
{{/if}}

### Building for production

```bash
{{build_command}}
```

### Linting and formatting

```bash
{{lint_command}}
{{format_command}}
```

{{#if additional_commands}}
### Additional commands

{{#each additional_commands}}

#### {{command_name}}

```bash
{{command}}
```

{{command_description}}

{{/each}}
{{/if}}

## Project structure

```
{{project_structure}}
```

{{structure_explanation}}

## Development workflow

{{workflow_description}}

### Branch strategy

{{branch_strategy}}

### Commit conventions

{{commit_conventions}}

{{#if ci_cd_overview}}
### CI/CD pipeline

{{ci_cd_overview}}
{{/if}}

## Debugging

{{debugging_tips}}

{{#if common_issues}}
## Troubleshooting

{{#each common_issues}}

### {{issue_title}}

**Symptom:** {{symptom}}
**Cause:** {{cause}}
**Fix:** {{fix}}

{{/each}}
{{/if}}

## Related documentation

{{#each related_docs}}
- [{{title}}]({{path}}) — {{description}}
{{/each}}

---

_Generated using BMAD Method `document-project` workflow_
