# {{project_name}} — project overview

**Date:** {{date}}
**Type:** {{project_type}}
**Architecture:** {{architecture_type}}

## Executive summary

{{executive_summary}}

## Project classification

- **Repository type:** {{repository_type}}
- **Project type(s):** {{project_types_list}}
- **Primary language(s):** {{primary_languages}}
- **Architecture pattern:** {{architecture_pattern}}

{{#if is_multi_part}}

## Multi-part structure

This project consists of {{parts_count}} distinct parts:

{{#each project_parts}}

### {{part_name}}

- **Type:** {{project_type}}
- **Location:** `{{root_path}}`
- **Purpose:** {{purpose}}
- **Tech stack:** {{tech_stack}}
{{/each}}

### How parts integrate

{{integration_description}}
{{/if}}

## Technology stack summary

{{#if is_single_part}}
{{technology_table}}
{{else}}
{{#each project_parts}}

### {{part_name}} stack

{{technology_table}}
{{/each}}
{{/if}}

## Key features

{{key_features}}

## Architecture highlights

{{architecture_highlights}}

## Development overview

### Prerequisites

{{prerequisites}}

### Getting started

{{getting_started_summary}}

### Key commands

{{#if is_single_part}}

- **Install:** `{{install_command}}`
- **Dev:** `{{dev_command}}`
- **Build:** `{{build_command}}`
- **Test:** `{{test_command}}`
{{else}}
{{#each project_parts}}

#### {{part_name}}

- **Install:** `{{install_command}}`
- **Dev:** `{{dev_command}}`
{{/each}}
{{/if}}

## Repository structure

{{repository_structure_summary}}

## Documentation map

For detailed information, see:

- [index.md](./index.md) — master documentation index
- [architecture.md](./architecture{{#if is_multi_part}}-{{part_id}}{{/if}}.md) — detailed architecture
- [source-tree-analysis.md](./source-tree-analysis.md) — directory structure
- [development-guide.md](./development-guide{{#if is_multi_part}}-{{part_id}}{{/if}}.md) — development workflow

---

_Generated using BMAD Method `document-project` workflow_
