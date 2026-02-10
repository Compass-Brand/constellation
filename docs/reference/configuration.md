# Configuration Reference

**Last reviewed:** 2025-02-10

Constellation uses `constellation.toml` for workspace configuration. The file is optional — auto-discovery works without it. Use it to override defaults, exclude repos, or declare dependencies that can't be auto-detected.

## File Location

Constellation looks for `constellation.toml` in:

1. The current working directory
2. The root of the git repository (if inside one)
3. A path specified via `--config` CLI flag (Phase 2)

## Full Schema

```toml
[workspace]
name = "my-project"              # Workspace display name
github_org = "My-Org"            # GitHub organization to scan
default_branch = "main"          # Default branch for all repos (overridable per-repo)

[discovery]
scan_gitmodules = true           # Scan .gitmodules recursively for dependencies
scan_org_repos = true            # Discover repos from GitHub org membership
exclude = ["archived-*", "*.github.io"]  # Glob patterns to exclude from discovery

[repos.repo-name]               # Per-repo overrides (key = repo name)
path = "relative/path"           # Local path relative to workspace root
depends_on = ["other-repo"]      # Explicit dependency declarations
default_branch = "develop"       # Override workspace default branch
tags = ["core", "platform"]      # Tags for filtering and grouping in the UI

[cascade]
branch_prefix = "constellation/" # Prefix for auto-created cascade branches
pr_label = "constellation-cascade"  # Label applied to cascade PRs
auto_delete_branch = true        # Delete cascade branches after merge

[notifications]
on_drift = true                  # Notify when dependency drift is detected
drift_threshold_hours = 24       # Hours before drift triggers a notification
```

## Section Reference

### `[workspace]`

Top-level workspace settings.

| Key | Type | Default | Description |
|-----|------|---------|-------------|
| `name` | string | Directory name | Display name for the workspace in the UI |
| `github_org` | string | — | GitHub organization to scan for repos. Required for org-wide discovery. |
| `default_branch` | string | `"main"` | Default branch used for PR targets and drift detection |

### `[discovery]`

Controls how Constellation finds repos.

| Key | Type | Default | Description |
|-----|------|---------|-------------|
| `scan_gitmodules` | bool | `true` | Recursively scan `.gitmodules` files to discover submodule dependencies |
| `scan_org_repos` | bool | `true` | Query GitHub API for all repos in the configured org |
| `exclude` | array of strings | `[]` | Glob patterns for repo names to exclude from discovery |

**Exclude pattern examples:**
- `"archived-*"` — Skip repos prefixed with "archived-"
- `"*.github.io"` — Skip GitHub Pages repos
- `"temp-*"` — Skip temporary repos

### `[repos.<name>]`

Per-repo configuration. The `<name>` key must match the GitHub repo name.

| Key | Type | Default | Description |
|-----|------|---------|-------------|
| `path` | string | Auto-detected | Local filesystem path relative to workspace root |
| `depends_on` | array of strings | Auto-detected | Explicit dependency declarations (repo names) |
| `default_branch` | string | Workspace default | Branch override for this specific repo |
| `tags` | array of strings | `[]` | Tags for filtering and grouping in the graph UI |

**When to use `depends_on`:**
- Dependencies not expressed as git submodules (e.g., package registry dependencies)
- Repos that consume another repo's API but have no direct code dependency
- Custom dependency relationships specific to your workflow

### `[cascade]`

Controls PR cascade behavior.

| Key | Type | Default | Description |
|-----|------|---------|-------------|
| `branch_prefix` | string | `"constellation/"` | Prefix for branches created during cascade operations |
| `pr_label` | string | `"constellation-cascade"` | GitHub label applied to all cascade-created PRs |
| `auto_delete_branch` | bool | `true` | Automatically delete cascade branches after PR merge |

### `[notifications]`

Controls drift detection and notification behavior.

| Key | Type | Default | Description |
|-----|------|---------|-------------|
| `on_drift` | bool | `true` | Enable notifications when upstream dependencies move ahead |
| `drift_threshold_hours` | int | `24` | Hours a repo can be behind upstream before triggering a notification |

## Example: Compass Brand Workspace

```toml
[workspace]
name = "compass-brand"
github_org = "Compass-Brand"
default_branch = "main"

[discovery]
scan_gitmodules = true
scan_org_repos = true
exclude = ["*.github.io"]

[repos.compass-engine]
path = "compass-forge/compass-engine"
tags = ["core", "platform"]

[repos.compass-forge]
depends_on = ["compass-engine", "forge-rag", "forge-providers"]
tags = ["platform"]

[repos.compass-services]
depends_on = ["legacy-system-analyzer", "competitor-analysis-toolkit"]
tags = ["services"]

[repos.compass-brand-infrastructure]
tags = ["infrastructure"]

[repos.mcps]
tags = ["infrastructure"]

[cascade]
branch_prefix = "constellation/"
pr_label = "constellation-cascade"
auto_delete_branch = true

[notifications]
on_drift = true
drift_threshold_hours = 48
```

## Auto-Discovery Behavior

When no `constellation.toml` exists, Constellation:

1. Scans the current directory for `.gitmodules` (recursively)
2. Infers dependency relationships from submodule pointers
3. Uses `main` as the default branch for all repos
4. Applies default cascade settings

All auto-discovered values can be overridden by adding a `constellation.toml`.
