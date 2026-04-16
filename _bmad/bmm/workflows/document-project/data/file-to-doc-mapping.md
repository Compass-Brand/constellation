# File-to-doc mapping

Maps source file change patterns to affected documentation files. Used by the update mode to determine which docs need regeneration after code changes.

## Mapping table

| Source file pattern | Affected docs |
|---|---|
| `package.json`, `Cargo.toml`, `requirements.txt`, `go.mod`, `*.csproj`, `pom.xml` | `project-overview.md`, tech stack sections of `architecture.md` |
| New/deleted directories, significant file moves | `source-tree-analysis.md`, `index.md` |
| `**/routes/**`, `**/controllers/**`, `**/handlers/**`, `**/api/**` | `api-contracts.md` |
| `**/models/**`, `**/schemas/**`, `**/migrations/**`, `**/entities/**` | `data-models.md` |
| `**/components/**`, `**/views/**`, `**/pages/**`, `**/screens/**` | `component-inventory.md` |
| `Dockerfile*`, `docker-compose*`, `*.yml` (CI), `.github/workflows/**`, `deploy/**` | `deployment-guide.md` |
| Entry points (`main.*`, `index.*`, `app.*`, `server.*`), bootstrap files | `architecture.md` |
| `**/services/**`, `**/clients/**`, `**/integrations/**`, `**/graphql/**` | `integration-architecture.md` |
| `CONTRIBUTING*`, `CODE_OF_CONDUCT*` | `contribution-guide.md` |
| `README*` | `project-overview.md` |
| Files within a deep-dive scope path | Affected `deep-dive-*.md` |

## Usage

1. Get list of changed files from `git diff --name-only <last_commit>..HEAD`
2. For each changed file, match against source file patterns (glob matching)
3. Collect unique set of affected docs
4. Present to user for confirmation before regenerating
