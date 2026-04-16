# {{project_name}}{{#if part_name}} — {{part_name}}{{/if}} API contracts

**Date:** {{date}}
**API style:** {{api_style}}
**Base URL:** {{base_url}}

## Overview

{{api_overview}}

{{#if auth_scheme}}
## Authentication

{{auth_scheme_description}}

| Method | Header | Format |
|--------|--------|--------|
| {{auth_method}} | `{{auth_header}}` | `{{auth_format}}` |
{{/if}}

## Endpoints

{{#each endpoint_groups}}

### {{group_name}}

{{group_description}}

{{#each endpoints}}

#### `{{method}} {{path}}`

{{description}}

{{#if request_body}}
**Request body:**

```json
{{request_body_example}}
```

| Field | Type | Required | Description |
|-------|------|----------|-------------|
{{#each request_fields}}
| `{{name}}` | `{{type}}` | {{required}} | {{description}} |
{{/each}}
{{/if}}

{{#if query_params}}
**Query parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
{{#each query_params}}
| `{{name}}` | `{{type}}` | {{required}} | {{description}} |
{{/each}}
{{/if}}

**Response:** `{{response_status}}`

```json
{{response_example}}
```

{{#if error_responses}}
**Error responses:**

| Status | Description |
|--------|-------------|
{{#each error_responses}}
| `{{status}}` | {{description}} |
{{/each}}
{{/if}}

{{/each}}

{{/each}}

{{#if websocket_endpoints}}
## WebSocket endpoints

{{#each websocket_endpoints}}

### `{{path}}`

{{description}}

**Events:**
{{#each events}}
- `{{event_name}}` — {{event_description}}
{{/each}}

{{/each}}
{{/if}}

{{#if graphql_schema}}
## GraphQL schema

{{graphql_overview}}

### Queries

{{#each queries}}
- `{{query_name}}({{params}})`: {{return_type}} — {{description}}
{{/each}}

### Mutations

{{#each mutations}}
- `{{mutation_name}}({{params}})`: {{return_type}} — {{description}}
{{/each}}

{{#if subscriptions}}
### Subscriptions

{{#each subscriptions}}
- `{{subscription_name}}({{params}})`: {{return_type}} — {{description}}
{{/each}}
{{/if}}
{{/if}}

## Data types

{{#each data_types}}

### {{type_name}}

{{type_description}}

| Field | Type | Description |
|-------|------|-------------|
{{#each fields}}
| `{{name}}` | `{{type}}` | {{description}} |
{{/each}}

{{/each}}

## Rate limiting

{{rate_limiting_description}}

## Error format

{{error_format_description}}

```json
{{error_format_example}}
```

---

_Generated using BMAD Method `document-project` workflow_
