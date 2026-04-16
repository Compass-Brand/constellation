# {{target_name}} — deep dive documentation

**Generated:** {{date}}
**Scope:** {{target_path}}
**Files analyzed:** {{file_count}}
**Lines of code:** {{total_loc}}
**Workflow mode:** exhaustive deep-dive

## Overview

{{target_description}}

**Purpose:** {{target_purpose}}
**Key responsibilities:** {{responsibilities}}
**Integration points:** {{integration_summary}}

## Complete file inventory

{{#each files_in_inventory}}

### {{file_path}}

**Purpose:** {{purpose}}
**Lines of code:** {{loc}}
**File type:** {{file_type}}

**What future contributors must know:** {{contributor_note}}

**Exports:**
{{#each exports}}
- `{{signature}}` — {{description}}
{{/each}}

**Dependencies:**
{{#each imports}}
- `{{import_path}}` — {{reason}}
{{/each}}

**Used by:**
{{#each dependents}}
- `{{dependent_path}}`
{{/each}}

**Key implementation details:**

```{{language}}
{{key_code_snippet}}
```

{{implementation_notes}}

**Patterns used:**
{{#each patterns}}
- {{pattern_name}}: {{pattern_description}}
{{/each}}

**State management:** {{state_approach}}

**Side effects:**
{{#each side_effects}}
- {{effect_type}}: {{effect_description}}
{{/each}}

**Error handling:** {{error_handling_approach}}

**Testing:**
- Test file: {{test_file_path}}
- Coverage: {{coverage_percentage}}%
- Test approach: {{test_approach}}

**Comments/TODOs:**
{{#each todos}}
- Line {{line_number}}: {{todo_text}}
{{/each}}

---

{{/each}}

## Contributor checklist

- **Risks and gotchas:** {{risks_notes}}
- **Pre-change verification steps:** {{verification_steps}}
- **Suggested tests before PR:** {{suggested_tests}}

## Architecture and design patterns

### Code organization

{{organization_approach}}

### Design patterns

{{#each design_patterns}}
- **{{pattern_name}}**: {{usage_description}}
{{/each}}

### State management strategy

{{state_management_details}}

### Error handling philosophy

{{error_handling_philosophy}}

### Testing strategy

{{testing_strategy}}

## Data flow

{{data_flow_diagram}}

### Data entry points

{{#each entry_points}}
- **{{entry_name}}**: {{entry_description}}
{{/each}}

### Data transformations

{{#each transformations}}
- **{{transformation_name}}**: {{transformation_description}}
{{/each}}

### Data exit points

{{#each exit_points}}
- **{{exit_name}}**: {{exit_description}}
{{/each}}

## Integration points

### APIs consumed

{{#each apis_consumed}}
- **{{api_endpoint}}**: {{api_description}}
  - Method: {{method}}
  - Authentication: {{auth_requirement}}
  - Response: {{response_schema}}
{{/each}}

### APIs exposed

{{#each apis_exposed}}
- **{{api_endpoint}}**: {{api_description}}
  - Method: {{method}}
  - Request: {{request_schema}}
  - Response: {{response_schema}}
{{/each}}

### Shared state

{{#each shared_state}}
- **{{state_name}}**: {{state_description}}
  - Type: {{state_type}}
  - Accessed by: {{accessors}}
{{/each}}

### Events

{{#each events}}
- **{{event_name}}**: {{event_description}}
  - Type: {{publish_or_subscribe}}
  - Payload: {{payload_schema}}
{{/each}}

### Database access

{{#each database_operations}}
- **{{table_name}}**: {{operation_type}}
  - Queries: {{query_patterns}}
  - Indexes used: {{indexes}}
{{/each}}

## Dependency graph

{{dependency_graph_visualization}}

### Entry points (not imported by others in scope)

{{#each entry_point_files}}
- {{file_path}}
{{/each}}

### Leaf nodes (don't import others in scope)

{{#each leaf_files}}
- {{file_path}}
{{/each}}

### Circular dependencies

{{#if has_circular_dependencies}}
Circular dependencies detected:
{{#each circular_deps}}
- {{cycle_description}}
{{/each}}
{{else}}
No circular dependencies detected.
{{/if}}

## Testing analysis

### Test coverage summary

- **Statements:** {{statements_coverage}}%
- **Branches:** {{branches_coverage}}%
- **Functions:** {{functions_coverage}}%
- **Lines:** {{lines_coverage}}%

### Test files

{{#each test_files}}
- **{{test_file_path}}**
  - Tests: {{test_count}}
  - Approach: {{test_approach}}
  - Mocking strategy: {{mocking_strategy}}
{{/each}}

### Test utilities available

{{#each test_utilities}}
- `{{utility_name}}`: {{utility_description}}
{{/each}}

### Testing gaps

{{#each testing_gaps}}
- {{gap_description}}
{{/each}}

## Related code and reuse opportunities

### Similar features elsewhere

{{#each similar_features}}
- **{{feature_name}}** (`{{feature_path}}`)
  - Similarity: {{similarity_description}}
  - Can reference for: {{reference_use_case}}
{{/each}}

### Reusable utilities available

{{#each reusable_utilities}}
- **{{utility_name}}** (`{{utility_path}}`)
  - Purpose: {{utility_purpose}}
  - How to use: {{usage_example}}
{{/each}}

### Patterns to follow

{{#each patterns_to_follow}}
- **{{pattern_name}}**: Reference `{{reference_file}}` for implementation
{{/each}}

## Implementation notes

### Code quality observations

{{#each quality_observations}}
- {{observation}}
{{/each}}

### TODOs and future work

{{#each all_todos}}
- **{{file_path}}:{{line_number}}**: {{todo_text}}
{{/each}}

### Known issues

{{#each known_issues}}
- {{issue_description}}
{{/each}}

### Optimization opportunities

{{#each optimizations}}
- {{optimization_suggestion}}
{{/each}}

### Technical debt

{{#each tech_debt_items}}
- {{debt_description}}
{{/each}}

## Modification guidance

### To add new functionality

{{modification_guidance_add}}

### To modify existing functionality

{{modification_guidance_modify}}

### To remove/deprecate

{{modification_guidance_remove}}

### Testing checklist for changes

{{#each testing_checklist_items}}
- [ ] {{checklist_item}}
{{/each}}

---

_Generated by `document-project` workflow (deep-dive mode)_
_Base documentation: docs/index.md_
_Scan date: {{date}}_
_Analysis mode: exhaustive_
