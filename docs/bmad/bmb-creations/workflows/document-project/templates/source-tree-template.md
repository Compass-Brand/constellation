# {{project_name}} — source tree analysis

**Date:** {{date}}

## Overview

{{source_tree_overview}}

{{#if is_multi_part}}

## Multi-part structure

This project is organized into {{parts_count}} distinct parts:

{{#each project_parts}}
- **{{part_name}}** (`{{root_path}}`): {{purpose}}
{{/each}}
{{/if}}

## Complete directory structure

```
{{complete_source_tree}}
```

## Critical directories

{{#each critical_folders}}

### `{{folder_path}}`

{{description}}

**Purpose:** {{purpose}}
**Contains:** {{contents_summary}}
{{#if entry_points}}**Entry points:** {{entry_points}}{{/if}}
{{#if integration_note}}**Integration:** {{integration_note}}{{/if}}

{{/each}}

{{#if is_multi_part}}

## Part-specific trees

{{#each project_parts}}

### {{part_name}} structure

```
{{source_tree}}
```

**Key directories:**
{{#each critical_directories}}
- **`{{path}}`**: {{description}}
{{/each}}

{{/each}}

## Integration points

{{#each integration_points}}

### {{from_part}} to {{to_part}}

- **Location:** `{{integration_path}}`
- **Type:** {{integration_type}}
- **Details:** {{details}}
{{/each}}

{{/if}}

## Entry points

{{#if is_single_part}}
- **Main entry:** `{{main_entry_point}}`
{{#if additional_entry_points}}
- **Additional:**
{{#each additional_entry_points}}
  - `{{path}}`: {{description}}
{{/each}}
{{/if}}
{{else}}
{{#each project_parts}}

### {{part_name}}

- **Entry point:** `{{entry_point}}`
- **Bootstrap:** {{bootstrap_description}}
{{/each}}
{{/if}}

## File organization patterns

{{file_organization_patterns}}

## Key file types

{{#each file_type_patterns}}

### {{file_type}}

- **Pattern:** `{{pattern}}`
- **Purpose:** {{purpose}}
- **Examples:** {{examples}}
{{/each}}

## Asset locations

{{#if has_assets}}
{{#each asset_locations}}
- **{{asset_type}}**: `{{location}}` ({{file_count}} files, {{total_size}})
{{/each}}
{{else}}
No significant assets detected.
{{/if}}

## Configuration files

{{#each config_files}}
- **`{{path}}`**: {{description}}
{{/each}}

## Notes for development

{{development_notes}}

---

_Generated using BMAD Method `document-project` workflow_
